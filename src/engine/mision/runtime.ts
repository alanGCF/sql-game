import { inicioTurno } from "../calendario";
import type { ResultadoLinea, Shell } from "../index";
import { crearShellBase, type MundoBase } from "../mundo-base";
import { crearRng, subSemilla } from "../rng";
import { conUsuario } from "../usuario";
import { plantilla, resolverVariables, type Variables } from "../vars";
import { agregarEntradas, type Entrada, normalizar, type Vfs } from "../vfs";
import { aplicarDiferencias, type DiffVfs, diferencias } from "../vfs-diff";
import type { Mision } from "./esquema";
import { GENERADORES } from "./generadores";
import { evaluar, NoImplementado, normalizarRespuesta } from "./predicados";

export type Efecto = NonNullable<Mision["eventos"]>[string][number];

export interface Avance {
  /** Objetivos que se cumplieron con esta acción. */
  cumplidos: string[];
  completada: boolean;
  efectos: Efecto[];
}

export interface Pista {
  nivel: 1 | 2 | 3;
  texto: string;
}

export interface GuardadoMision {
  id: string;
  cumplidos: string[];
  respuestas: Record<string, string>;
  pistas: Record<string, number>;
  diff: DiffVfs;
  historial: string[];
  cwd: string;
  /** Archivos leídos en la misión (predicado archivo_leido); los últimos 500. */
  leidos: string[];
}

/** El avance de la misión sin el mundo (la jornada guarda el mundo completo aparte). */
export type AvanceMision = Omit<GuardadoMision, "diff">;

/** La misión con tu usuario en lugar de `{{usuario}}` (F4-17). */
function misionDelJugador(mision: Mision, varsPartida: Variables): Mision {
  return varsPartida.usuario ? conUsuario(mision, varsPartida.usuario) : mision;
}

/** Variables de la partida más las propias de la misión, resueltas con la semilla. */
function variablesDeMision(mision: Mision, semilla: number, varsPartida: Variables): Variables {
  return { ...varsPartida, ...resolverVariables(semilla, mision.variables ?? {}) };
}

/**
 * Aplica los parches de una misión (ya con tu usuario) a un mundo. `ahora` es la hora de lo que se crea sin
 * fecha propia. Los parches siempre ganan: si el jugador dejó un archivo donde un parche necesita una carpeta,
 * el archivo se reemplaza (el contenido de la historia tiene que existir para que la misión se pueda resolver).
 */
function aplicarParches(vfs: Vfs, mision: Mision, semilla: number, vars: Variables, ahora: number): void {
  const texto = (t: string) => plantilla(t, vars);
  for (const p of mision.mundo?.parches ?? []) {
    if (p.tipo === "archivo" || p.tipo === "carpeta") {
      const e: Entrada = { ruta: p.tipo === "carpeta" ? `${p.ruta.replace(/\/$/, "")}/` : p.ruta };
      if (p.tipo === "archivo" && p.contenido !== undefined) e.contenido = texto(p.contenido);
      if (p.propietario) e.dueno = p.propietario;
      if (p.tipo === "archivo" && p.grupo) e.grupo = p.grupo;
      if (p.modo) e.modo = p.modo.replace(/^0(?=\d{3}$)/, "");
      if (p.tipo === "archivo" && p.modificado) e.mtime = `${p.modificado.replace(/Z?$/, "")}Z`;
      agregarEntradas(vfs, [e], ahora, { forzar: true });
    } else if (p.tipo === "borrar") {
      if (vfs.exists(p.ruta)) vfs.remove(p.ruta, { name: "root", groups: ["root"], home: "/root" }, true);
    } else if (p.tipo === "generador") {
      const gen = GENERADORES[p.generador];
      if (!gen) throw new NoImplementado(`generador desconocido: ${p.generador}`);
      const cantidad = Number(texto(String(p.cantidad)));
      const rng = crearRng(subSemilla(semilla, `${mision.id}:${p.generador}`));
      agregarEntradas(vfs, gen(rng, p.destino, cantidad, mision.usuario_inicial, vars), ahora, {
        forzar: true,
      });
    } else {
      throw new NoImplementado("parches SQL llegan con el motor SQL (F5)");
    }
  }
}

/**
 * Los parches de una misión sobre otro mundo (el de referencia de la jornada), exactamente como los aplica
 * `MisionEnCurso` al iniciarla con la misma semilla, variables y hora.
 */
export function aplicarParchesDeMision(
  vfs: Vfs,
  mision: Mision,
  semilla: number,
  varsPartida: Variables,
  ahora: number,
): void {
  aplicarParches(
    vfs,
    misionDelJugador(mision, varsPartida),
    semilla,
    variablesDeMision(mision, semilla, varsPartida),
    ahora,
  );
}

/**
 * Una misión en curso sobre el mundo de la partida: aplica parches, evalúa objetivos por resultado
 * después de cada acción, dispara eventos, da pistas por nivel, califica y se puede restaurar o guardar.
 */
export class MisionEnCurso {
  /**
   * Misión sobre el mundo base, con la sesión inicial y el reloj al inicio de su turno. Con `llegada`
   * (`llegadaDe` de secuencia.ts), el mundo trae antes los parches de lo que llega primero en el juego y el
   * reloj empieza a la hora de la misión.
   */
  static sobreMundo(
    mision: Mision,
    mundo: MundoBase,
    semilla: number,
    flags = new Set<string>(),
    jugador?: string,
    llegada?: { previos: readonly { mision: Mision; hora: number }[]; hora: number } | null,
  ): MisionEnCurso {
    const { shell, vars } = crearShellBase(mundo, semilla, {
      host: mision.host_inicial,
      usuario: mision.usuario_inicial,
      ahora: llegada ? new Date(llegada.hora).toISOString() : inicioTurno(mision.turno),
      ...(jugador ? { jugador } : {}),
    });
    for (const p of llegada?.previos ?? [])
      aplicarParchesDeMision(shell.mundo.vfs, p.mision, semilla, vars, p.hora);
    return new MisionEnCurso(mision, shell, semilla, vars, flags, llegada ? { parchesEn: llegada.hora } : {});
  }

  readonly cumplidos = new Set<string>();
  readonly respuestas = new Map<string, string>();
  readonly pistasUsadas = new Map<string, number>();
  readonly vars: Variables;
  /** La misión con tu usuario en lugar de `{{usuario}}` (F4-17). */
  readonly mision: Mision;
  private readonly base: Vfs;
  private completada = false;

  constructor(
    mision: Mision,
    readonly shell: Shell,
    semilla: number,
    varsPartida: Variables,
    readonly flags: Set<string>,
    /**
     * `colocarSesion: false` para un favor que empieza a mitad de otra misión (no mueve al jugador).
     * `restaurando: true` al cargar una partida: el mundo guardado ya trae los parches y la sesión.
     */
    /**
     * `parchesEn`: hora (ms) que llevan los archivos que crean sus parches sin fecha propia. La jornada la fija
     * por misión para que el mundo de referencia del guardado sea el mismo al guardar y al cargar.
     */
    opciones: { colocarSesion?: boolean; restaurando?: boolean; parchesEn?: number } = {},
  ) {
    this.mision = misionDelJugador(mision, varsPartida);
    this.vars = variablesDeMision(mision, semilla, varsPartida);
    if (!opciones.restaurando)
      aplicarParches(
        shell.mundo.vfs,
        this.mision,
        semilla,
        this.vars,
        opciones.parchesEn ?? shell.mundo.reloj.now(),
      );
    // shortcut: restaurando, el "inicio de la misión" (restaurar()) es el momento de cargar la partida.
    this.base = shell.mundo.vfs.clone();
    if (opciones.colocarSesion !== false && !opciones.restaurando) this.colocarSesion();
  }

  private texto(t: string): string {
    return plantilla(t, this.vars);
  }

  private colocarSesion(): void {
    const s = this.shell.sesion;
    s.cwd = this.mision.cwd_inicial;
    s.env.set("PWD", s.cwd);
  }

  /** Diálogo inicial con las variables ya sustituidas. */
  briefing(): { quien: string; texto: string }[] {
    return this.mision.briefing.map((b) => ({ quien: b.quien, texto: this.texto(b.texto) }));
  }

  pendientes(): { id: string; pendiente: string; cumplido: boolean }[] {
    return this.mision.objetivos.map((o) => ({
      id: o.id,
      pendiente: this.texto(o.pendiente),
      cumplido: this.cumplidos.has(o.id),
    }));
  }

  /** Lo que pasa al empezar la misión (la conversación de bienvenida del T0, F4-14), con las variables puestas. */
  efectosAlIniciar(): Efecto[] {
    return (this.mision.eventos?.al_iniciar ?? []).map((e) => this.efectoConTexto(e));
  }

  /** Evalúa los objetivos contra el estado actual (después de un comando ejecutado por fuera). */
  async revisar(): Promise<Avance> {
    const nuevos: string[] = [];
    const efectos: Efecto[] = [];
    const estado = { shell: this.shell, respuestas: this.respuestas, flags: this.flags, vars: this.vars };
    for (const o of this.mision.objetivos) {
      if (this.cumplidos.has(o.id)) continue;
      if (await evaluar(o.cuando, estado, o.id)) {
        this.cumplidos.add(o.id);
        nuevos.push(o.id);
        efectos.push(...(this.mision.eventos?.[`al_cumplir:${o.id}`] ?? []));
      }
    }
    const ahoraCompleta = this.cumplidos.size === this.mision.objetivos.length;
    if (ahoraCompleta && !this.completada) {
      this.completada = true;
      efectos.push(...(this.mision.eventos?.al_completar ?? []));
    }
    for (const e of efectos) if (e.tipo === "flag") this.flags.add(e.nombre);
    return {
      cumplidos: nuevos,
      completada: this.completada,
      efectos: efectos.map((e) => this.efectoConTexto(e)),
    };
  }

  private efectoConTexto(e: Efecto): Efecto {
    if (e.tipo === "conversacion")
      return { ...e, lineas: e.lineas.map((l) => ({ ...l, texto: this.texto(l.texto) })) };
    if (!("texto" in e)) return e;
    const t = e.texto;
    return { ...e, texto: typeof t === "string" ? this.texto(t) : t.map((x) => this.texto(x)) } as Efecto;
  }

  async ejecutar(linea: string): Promise<ResultadoLinea & Avance> {
    const r = await this.shell.ejecutar(linea);
    if (!r.ejecutada) return { ...r, cumplidos: [], completada: this.completada, efectos: [] };
    return { ...r, ...(await this.revisar()) };
  }

  async responder(
    objetivo: string,
    valor: string,
  ): Promise<Avance & { correcta: boolean; comentario?: string }> {
    if (!this.mision.objetivos.some((o) => o.id === objetivo))
      throw new Error(`objetivo inexistente: ${objetivo}`);
    this.respuestas.set(objetivo, valor.slice(0, 200));
    const avance = await this.revisar();
    const correcta = this.cumplidos.has(objetivo);
    const comentario = correcta ? undefined : this.comentarioPara(objetivo, valor);
    return { ...avance, correcta, ...(comentario ? { comentario } : {}) };
  }

  private comentarioPara(objetivo: string, valor: string): string | undefined {
    const o = this.mision.objetivos.find((x) => x.id === objetivo);
    if (!o || !("respuesta" in o.cuando)) return undefined;
    const dado = normalizarRespuesta(valor);
    const c = o.cuando.respuesta.comentarios?.find((x) =>
      x.si.some((s) => normalizarRespuesta(this.texto(s)) === dado),
    );
    return c ? this.texto(c.texto) : undefined;
  }

  /** Siguiente nivel de pista del objetivo (Eduardo por teléfono); null si ya dio las tres. */
  pista(objetivo: string): Pista | null {
    const o = this.mision.objetivos.find((x) => x.id === objetivo);
    if (!o) throw new Error(`objetivo inexistente: ${objetivo}`);
    const usado = this.pistasUsadas.get(objetivo) ?? 0;
    if (usado >= 3) return null;
    const nivel = (usado + 1) as 1 | 2 | 3;
    this.pistasUsadas.set(objetivo, nivel);
    return { nivel, texto: this.texto(o.pistas[nivel - 1] ?? "") };
  }

  /** Texto de una pista ya dada: Eduardo la repite si se la vuelves a pedir (no cambia las estrellas). */
  textoPista(objetivo: string, nivel: 1 | 2 | 3): string {
    const o = this.mision.objetivos.find((x) => x.id === objetivo);
    if (!o) throw new Error(`objetivo inexistente: ${objetivo}`);
    return this.texto(o.pistas[nivel - 1] ?? "");
  }

  /** ★★★ sin pistas · ★★ con pistas de nivel 1–2 · ★ si usó alguna de nivel 3 (D-09). */
  estrellas(): 1 | 2 | 3 {
    const max = Math.max(0, ...this.pistasUsadas.values());
    return max === 0 ? 3 : max >= 3 ? 1 : 2;
  }

  /** Regresa el mundo y el avance al inicio de la misión. Las pistas usadas se conservan. */
  restaurar(): void {
    const vfs = this.shell.mundo.vfs;
    const copia = this.base.clone();
    vfs.root.children = copia.root.children;
    Object.assign(vfs.root, { mode: copia.root.mode, owner: copia.root.owner, mtime: copia.root.mtime });
    this.shell.registro.leidos.clear();
    this.shell.registro.cambiados.clear();
    this.cumplidos.clear();
    this.respuestas.clear();
    this.completada = false;
    this.colocarSesion();
  }

  guardar(): GuardadoMision {
    return { ...this.avance(), diff: diferencias(this.base, this.shell.mundo.vfs) };
  }

  avance(): AvanceMision {
    return {
      id: this.mision.id,
      cumplidos: [...this.cumplidos],
      respuestas: Object.fromEntries(this.respuestas),
      pistas: Object.fromEntries(this.pistasUsadas),
      historial: [...this.shell.sesion.historial],
      cwd: this.shell.sesion.cwd,
      leidos: [...this.shell.registro.leidos].slice(-500),
    };
  }

  /** Aplica un guardado sobre una misión recién iniciada con la misma semilla. */
  cargar(g: GuardadoMision): void {
    if (g.id !== this.mision.id) throw new Error(`el guardado es de otra misión: ${g.id}`);
    const reconstruido = aplicarDiferencias(this.base, g.diff);
    this.shell.mundo.vfs.root.children = reconstruido.root.children;
    this.cargarAvance(g);
  }

  /** Aplica el avance (sin mundo) sobre una misión creada con `restaurando`. */
  cargarAvance(g: AvanceMision): void {
    if (g.id !== this.mision.id) throw new Error(`el guardado es de otra misión: ${g.id}`);
    for (const c of g.cumplidos) this.cumplidos.add(c);
    for (const [k, v] of Object.entries(g.respuestas)) this.respuestas.set(k, v);
    for (const [k, v] of Object.entries(g.pistas)) this.pistasUsadas.set(k, v);
    for (const r of g.leidos) this.shell.registro.leidos.add(r);
    this.completada = this.cumplidos.size === this.mision.objetivos.length;
    this.shell.sesion.historial.splice(0, Infinity, ...g.historial);
    this.shell.sesion.cwd = normalizar("/", g.cwd);
    this.shell.sesion.env.set("PWD", this.shell.sesion.cwd);
  }
}
