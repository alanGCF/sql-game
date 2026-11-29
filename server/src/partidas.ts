import { createHmac } from "node:crypto";
import pg from "pg";
import type { Partida } from "../../shared/partida.js";

/**
 * Almacén de partidas (05-arquitectura.md §Servidor, 08-seguridad.md). Solo se guarda HMAC-SHA256(código)
 * con una clave del servidor (PARTIDAS_PEPPER, fuera de la base): con una fuga de la base no se pueden
 * recuperar códigos por fuerza bruta. El código en claro nunca llega a la base ni a los logs de la app. `revision` crece en cada guardado y evita que un
 * checkpoint viejo pise uno nuevo.
 */
export interface Guardada {
  datos: unknown;
  revision: number;
}

export type ResultadoGuardar =
  | { tipo: "ok"; revision: number }
  | { tipo: "no_existe" }
  | { tipo: "conflicto"; revision: number };

export interface RepositorioPartidas {
  /** false si el hash ya existía (colisión de código: se genera otro). */
  crear(hash: Buffer, datos: Partida): Promise<boolean>;
  leer(hash: Buffer): Promise<Guardada | null>;
  /** Guarda si `revision` es la vigente; la nueva es `revision + 1`. */
  guardar(hash: Buffer, datos: Partida, revision: number): Promise<ResultadoGuardar>;
  /** Borra las partidas sin actividad en `dias` días (D-18); devuelve cuántas. */
  borrarInactivas(dias: number): Promise<number>;
  /** Espacio que ocupan las partidas (tope de almacenamiento). */
  tamanoBytes(): Promise<number>;
  /**
   * Cuenta la respuesta de una encuesta (F4-21) si esa partida no había contestado esa pregunta; true si contó.
   * Los totales no se borran con la retención.
   */
  contarEncuesta(hash: Buffer, pregunta: string, respuesta: string): Promise<boolean>;
  /** Totales por pregunta y respuesta (para pruebas y para la consulta documentada en docs/despliegue.md). */
  totalesEncuesta(): Promise<Record<string, Record<string, number>>>;
  cerrar(): Promise<void>;
}

export const hashCodigo = (codigo: string, pepper: Buffer): Buffer =>
  createHmac("sha256", pepper).update(codigo).digest();

/** Solo el código de error (SQLSTATE o errno, p. ej. 53300, ECONNREFUSED): nunca mensajes ni direcciones. */
export function codigoDeError(e: unknown): string {
  const code = (e as { code?: unknown } | null)?.code;
  return typeof code === "string" && /^[A-Z0-9_]{1,24}$/.test(code) ? code : "desconocido";
}

const DIA_MS = 86_400_000;

/** Para desarrollo local y pruebas: se pierde al reiniciar. */
export function repositorioEnMemoria(ahora: () => number = Date.now): RepositorioPartidas {
  const filas = new Map<string, { datos: string; revision: number; actualizada: number }>();
  const contestadas = new Set<string>();
  const totales: Record<string, Record<string, number>> = {};
  return {
    async contarEncuesta(hash, pregunta, respuesta) {
      const k = `${hash.toString("hex")}|${pregunta}`;
      if (contestadas.has(k)) return false;
      contestadas.add(k);
      const t = totales[pregunta] ?? {};
      totales[pregunta] = t;
      t[respuesta] = (t[respuesta] ?? 0) + 1;
      return true;
    },
    async totalesEncuesta() {
      return structuredClone(totales);
    },
    async crear(hash, datos) {
      const k = hash.toString("hex");
      if (filas.has(k)) return false;
      filas.set(k, { datos: JSON.stringify(datos), revision: 1, actualizada: ahora() });
      return true;
    },
    async leer(hash) {
      const f = filas.get(hash.toString("hex"));
      return f ? { datos: JSON.parse(f.datos), revision: f.revision } : null;
    },
    async guardar(hash, datos, revision) {
      const f = filas.get(hash.toString("hex"));
      if (!f) return { tipo: "no_existe" };
      if (f.revision !== revision) return { tipo: "conflicto", revision: f.revision };
      f.datos = JSON.stringify(datos);
      f.revision++;
      f.actualizada = ahora();
      return { tipo: "ok", revision: f.revision };
    },
    async borrarInactivas(dias) {
      const limite = ahora() - dias * DIA_MS;
      let n = 0;
      for (const [k, f] of filas)
        if (f.actualizada < limite) {
          filas.delete(k);
          n++;
        }
      // Como en Postgres: quién contestó la encuesta se olvida con su partida; los totales se quedan.
      for (const c of contestadas) if (!filas.has(c.slice(0, c.indexOf("|")))) contestadas.delete(c);
      return n;
    },
    async tamanoBytes() {
      let total = 0;
      for (const f of filas.values()) total += f.datos.length;
      return total;
    },
    async cerrar() {},
  };
}

const MIGRACION = `
CREATE TABLE IF NOT EXISTS partidas (
  codigo_hash bytea PRIMARY KEY CHECK (octet_length(codigo_hash) = 32),
  datos jsonb NOT NULL,
  revision integer NOT NULL CHECK (revision > 0),
  creada timestamptz NOT NULL DEFAULT now(),
  actualizada timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS partidas_actualizada ON partidas (actualizada);
`;

/** Tablas de la encuesta (F4-21), aparte: si no se pueden crear, las partidas siguen funcionando. */
const MIGRACION_ENCUESTA = `
CREATE TABLE IF NOT EXISTS encuesta_partidas (
  codigo_hash bytea NOT NULL CHECK (octet_length(codigo_hash) = 32),
  pregunta text NOT NULL CHECK (char_length(pregunta) BETWEEN 1 AND 40),
  PRIMARY KEY (codigo_hash, pregunta)
);
CREATE TABLE IF NOT EXISTS encuesta_totales (
  pregunta text NOT NULL CHECK (char_length(pregunta) BETWEEN 1 AND 40),
  respuesta text NOT NULL CHECK (char_length(respuesta) BETWEEN 1 AND 40),
  total bigint NOT NULL DEFAULT 0 CHECK (total >= 0),
  PRIMARY KEY (pregunta, respuesta)
);
`;

const LOTE_RETENCION = 1000;

/**
 * Postgres con consultas siempre parametrizadas. Si la tabla no existe, se crea en la primera operación
 * (con el usuario dueño); con un usuario de permisos mínimos la tabla ya existe y solo se usa DML. Si la
 * base no responde, la operación falla (la API contesta 503) y la siguiente vuelve a intentar.
 */
export function repositorioPostgres(
  url: string,
  /** `donde`: "pool" (una conexión inactiva se perdió) o "encuesta" (la limpieza de la encuesta, F4-21). */
  alFallar: (codigo: string, donde: "pool" | "encuesta") => void = () => {},
): RepositorioPartidas {
  const pool = new pg.Pool({
    connectionString: url,
    max: 5,
    connectionTimeoutMillis: 5_000,
    idleTimeoutMillis: 30_000,
    statement_timeout: 5_000,
    // Del lado del cliente: una conexión medio abierta no cuelga la consulta ni agota el pool.
    query_timeout: 6_000,
    keepAlive: true,
    application_name: "rastro-en-el-log",
  });
  // Un cliente inactivo que pierde la conexión emite "error"; sin este manejador tumbaría el proceso.
  pool.on("error", (e) => alFallar(codigoDeError(e), "pool"));
  let tabla: Promise<void> | null = null;
  const lista = () => {
    tabla ??= pool
      .query<{ t: string | null }>("SELECT to_regclass('public.partidas') AS t")
      .then((r) => (r.rows[0]?.t ? undefined : pool.query(MIGRACION)))
      .then(
        () => undefined,
        (e: unknown) => {
          tabla = null;
          throw e;
        },
      );
    return tabla;
  };
  // La encuesta (F4-21) se prepara por su lado. Si falla (p. ej. un usuario sin permiso de crear tablas y
  // todavía sin ellas), solo falla contar; no se vuelve a intentar el DDL sino hasta 10 minutos después.
  let encuesta: Promise<void> | null = null;
  let encuestaFallo = 0;
  const listaEncuesta = () => {
    if (!encuesta && Date.now() - encuestaFallo < 600_000)
      return Promise.reject(Object.assign(new Error("encuesta pendiente"), { code: "ENCUESTA_PENDIENTE" }));
    encuesta ??= pool
      .query<{ e: string | null; t: string | null }>(
        "SELECT to_regclass('public.encuesta_partidas') AS e, to_regclass('public.encuesta_totales') AS t",
      )
      .then((r) => (r.rows[0]?.e && r.rows[0]?.t ? undefined : pool.query(MIGRACION_ENCUESTA)))
      .then(
        () => undefined,
        (e: unknown) => {
          encuesta = null;
          encuestaFallo = Date.now();
          throw e;
        },
      );
    return encuesta;
  };
  return {
    async crear(hash, datos) {
      await lista();
      const r = await pool.query(
        "INSERT INTO partidas (codigo_hash, datos, revision) VALUES ($1, $2, 1) ON CONFLICT DO NOTHING",
        [hash, JSON.stringify(datos)],
      );
      return r.rowCount === 1;
    },
    async leer(hash) {
      await lista();
      const r = await pool.query<{ datos: unknown; revision: number }>(
        "SELECT datos, revision FROM partidas WHERE codigo_hash = $1",
        [hash],
      );
      return r.rows[0] ?? null;
    },
    async guardar(hash, datos, revision) {
      await lista();
      const r = await pool.query<{ revision: number }>(
        `UPDATE partidas SET datos = $2, revision = revision + 1, actualizada = now()
         WHERE codigo_hash = $1 AND revision = $3 RETURNING revision`,
        [hash, JSON.stringify(datos), revision],
      );
      const nueva = r.rows[0];
      if (nueva) return { tipo: "ok", revision: nueva.revision };
      const actual = await pool.query<{ revision: number }>(
        "SELECT revision FROM partidas WHERE codigo_hash = $1",
        [hash],
      );
      const fila = actual.rows[0];
      return fila ? { tipo: "conflicto", revision: fila.revision } : { tipo: "no_existe" };
    },
    async borrarInactivas(dias) {
      await lista();
      // Por lotes: cada DELETE cabe en el statement_timeout aunque se hayan acumulado muchas.
      let total = 0;
      for (let i = 0; i < 1000; i++) {
        const r = await pool.query(
          `DELETE FROM partidas WHERE codigo_hash IN (
             SELECT codigo_hash FROM partidas WHERE actualizada < now() - make_interval(days => $1) LIMIT $2)`,
          [dias, LOTE_RETENCION],
        );
        total += r.rowCount ?? 0;
        if ((r.rowCount ?? 0) < LOTE_RETENCION) break;
      }
      // Quién contestó la encuesta se olvida con su partida; los totales se quedan (F4-21). Siempre se
      // intenta (también si un día anterior falló) y su error no tapa lo que sí se borró.
      try {
        await listaEncuesta();
        for (let i = 0; i < 1000; i++) {
          const r = await pool.query(
            `DELETE FROM encuesta_partidas WHERE (codigo_hash, pregunta) IN (
               SELECT e.codigo_hash, e.pregunta FROM encuesta_partidas e
               WHERE NOT EXISTS (SELECT 1 FROM partidas p WHERE p.codigo_hash = e.codigo_hash) LIMIT $1)`,
            [LOTE_RETENCION],
          );
          if ((r.rowCount ?? 0) < LOTE_RETENCION) break;
        }
      } catch (e) {
        alFallar(codigoDeError(e), "encuesta");
      }
      return total;
    },
    async tamanoBytes() {
      await lista();
      const r = await pool.query<{ b: string }>("SELECT pg_total_relation_size('partidas') AS b");
      return Number(r.rows[0]?.b ?? 0);
    },
    async contarEncuesta(hash, pregunta, respuesta) {
      await listaEncuesta();
      // En una sola sentencia: marcar la partida como contestada y, solo si es la primera vez, sumar.
      const r = await pool.query(
        `WITH nueva AS (
           INSERT INTO encuesta_partidas (codigo_hash, pregunta) VALUES ($1, $2)
           ON CONFLICT DO NOTHING RETURNING 1
         )
         INSERT INTO encuesta_totales (pregunta, respuesta, total)
         SELECT $2, $3, 1 FROM nueva
         ON CONFLICT (pregunta, respuesta) DO UPDATE SET total = encuesta_totales.total + 1`,
        [hash, pregunta, respuesta],
      );
      return (r.rowCount ?? 0) === 1;
    },
    async totalesEncuesta() {
      await listaEncuesta();
      const r = await pool.query<{ pregunta: string; respuesta: string; total: string }>(
        "SELECT pregunta, respuesta, total FROM encuesta_totales",
      );
      const t: Record<string, Record<string, number>> = {};
      for (const f of r.rows) {
        const p = t[f.pregunta] ?? {};
        p[f.respuesta] = Number(f.total);
        t[f.pregunta] = p;
      }
      return t;
    },
    async cerrar() {
      await pool.end();
    },
  };
}

/**
 * Borrado diario de partidas inactivas (D-18): una vez al minuto de arrancar y luego cada día. Un solo
 * proceso en Railway; si algún día hay réplicas, el DELETE es idempotente.
 */
export function programarRetencion(
  repo: RepositorioPartidas,
  dias: number,
  avisar: (borradas: number) => void,
  fallar: (e: unknown) => void,
  cadaMs = DIA_MS,
): () => void {
  const correr = () =>
    repo.borrarInactivas(dias).then((n) => {
      if (n > 0) avisar(n);
    }, fallar);
  const primero = setTimeout(correr, 60_000);
  const diario = setInterval(correr, cadaMs);
  primero.unref();
  diario.unref();
  return () => {
    clearTimeout(primero);
    clearInterval(diario);
  };
}
