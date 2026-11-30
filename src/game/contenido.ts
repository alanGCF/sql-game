import { ORDEN_DE_TURNOS } from "../engine/calendario";
import type { GuionLlamadas } from "../engine/llamadas";
import type { TurnoCompilado } from "../engine/mision/compilar";
import type { Personajes } from "../engine/mision/curriculo";
import type { MundoBase } from "../engine/mundo-base";

// Generado por `npm run build:content` y ya validado con Zod en build: el cliente no vuelve a validar.
interface Comun {
  /** Huella de todo el contenido (build-content). */
  version: string;
  personajes: Personajes;
  mundo: MundoBase;
  /** Guiones de llamadas por contacto (content/llamadas, F4-02). */
  llamadas: Record<string, GuionLlamadas>;
  /** Páginas de comandos de la libreta y qué página abre cada concepto (F4-05). */
  libreta: { paginas: Record<string, string>; conceptos: Record<string, string> };
}
const comun = import.meta.glob<Comun>("../../.generated/contenido/comun.json", {
  eager: true,
  import: "default",
});

const DIR = "../../.generated/contenido";
// T0 y T1 viajan en el bundle inicial (toda partida empieza ahí); los demás turnos son chunks aparte que se
// cargan al necesitarlos (05-arquitectura.md §Carga): cada uno pesa ~5 KB gzip y el JS inicial tiene tope.
const iniciales = import.meta.glob<TurnoCompilado>(
  ["../../.generated/contenido/turno-00.json", "../../.generated/contenido/turno-01.json"],
  { eager: true, import: "default" },
);
const diferidos = import.meta.glob<TurnoCompilado>(
  [
    "../../.generated/contenido/turno-*.json",
    "!../../.generated/contenido/turno-00.json",
    "!../../.generated/contenido/turno-01.json",
  ],
  { import: "default" },
);
const cargados = new Map<string, TurnoCompilado>(Object.entries(iniciales));

const FALTA = "corre npm run build:content";

export function contenidoComun(): Comun {
  const c = comun[`${DIR}/comun.json`];
  if (!c) throw new Error(`falta .generated/contenido/comun.json: ${FALTA}`);
  return c;
}

const llave = (turno: TurnoCompilado["turno"]) =>
  `${DIR}/turno-${turno === "TE" ? "te" : String(turno).padStart(2, "0")}.json`;

/**
 * El contenido de un turno (0 = bienvenida, F4-14; "TE" = tiempo extra) si ya está cargado; null si no existe
 * o todavía no se carga (ver `prepararTurnos`).
 */
export function contenidoDeTurno(turno: TurnoCompilado["turno"]): TurnoCompilado | null {
  return cargados.get(llave(turno)) ?? null;
}

/** ¿Hay contenido para ese turno (cargado o por cargar)? */
export function existeTurno(turno: TurnoCompilado["turno"]): boolean {
  return cargados.has(llave(turno)) || llave(turno) in diferidos;
}

/** El Turno 1, el primero con misiones de Linux. */
export function turnoInicial(): TurnoCompilado {
  const t = contenidoDeTurno(1);
  if (!t) throw new Error(`falta .generated/contenido/turno-01.json: ${FALTA}`);
  return t;
}

const ORDEN = ORDEN_DE_TURNOS;

/** El turno que va después de `turno` en el calendario, si tiene contenido (el tiempo extra es opcional). */
function despuesDe(turno: TurnoCompilado["turno"]): TurnoCompilado["turno"] | null {
  const i = ORDEN.indexOf(turno);
  const siguiente = ORDEN[i + 1];
  if (i < 0 || siguiente === undefined) return null;
  // shortcut: el tiempo extra es opcional (F7); hoy, si existe su contenido, se juega como un turno más.
  if (siguiente === "TE" && !existeTurno("TE")) return existeTurno(9) ? 9 : null;
  return existeTurno(siguiente) ? siguiente : null;
}

/** El turno que sigue a `turno`, ya cargado (después de "Checar salida", F4-14); null si no hay o no ha cargado. */
export function siguienteTurno(turno: TurnoCompilado["turno"]): TurnoCompilado | null {
  const t = despuesDe(turno);
  return t === null ? null : contenidoDeTurno(t);
}

/** Los turnos anteriores a `turno` ya cargados, en orden: la jornada los recuerda (mundo, libreta, calendario). */
export function turnosAntesDe(turno: TurnoCompilado["turno"]): TurnoCompilado[] {
  return ORDEN.slice(0, Math.max(0, ORDEN.indexOf(turno)))
    .map(contenidoDeTurno)
    .filter((t): t is TurnoCompilado => t !== null);
}

async function cargar(turno: TurnoCompilado["turno"]): Promise<void> {
  const k = llave(turno);
  const importar = diferidos[k];
  if (cargados.has(k) || !importar) return;
  cargados.set(k, await importar());
}

/**
 * Carga los turnos hasta `turno` (los anteriores los necesita la jornada) y el que le sigue (para "Checar
 * salida"). Si un chunk no llega (sin conexión), la promesa falla.
 */
export async function prepararTurnos(turno: TurnoCompilado["turno"]): Promise<void> {
  const hasta = ORDEN.indexOf(turno);
  await Promise.all(ORDEN.slice(0, hasta + 1).map(cargar));
  const siguiente = despuesDe(turno);
  if (siguiente !== null) await cargar(siguiente);
}

/** Huella del contenido: se guarda en la partida para saber con qué versión se jugó. */
export function versionContenido(): string {
  return contenidoComun().version;
}
