import type { GuionLlamadas } from "../engine/llamadas";
import type { TurnoCompilado } from "../engine/mision/compilar";
import type { Personajes } from "../engine/mision/curriculo";
import type { MundoBase } from "../engine/mundo-base";

// Generado por `npm run build:content` y ya validado con Zod en build: el cliente no vuelve a validar.
interface Comun {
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
// shortcut: T0 y T1 viajan en el bundle inicial (≈7 KB gzip; toda partida empieza ahí). Los turnos siguientes
// se cargarán bajo demanda con un glob no eager cuando exista su contenido (F5).
const turnos = import.meta.glob<TurnoCompilado>(
  ["../../.generated/contenido/turno-00.json", "../../.generated/contenido/turno-01.json"],
  { eager: true, import: "default" },
);

const FALTA = "corre npm run build:content";

export function contenidoComun(): Comun {
  const c = comun["../../.generated/contenido/comun.json"];
  if (!c) throw new Error(`falta .generated/contenido/comun.json: ${FALTA}`);
  return c;
}

/** El contenido de un turno (0 = bienvenida, F4-14); null si todavía no existe. */
export function contenidoDeTurno(turno: number): TurnoCompilado | null {
  return turnos[`../../.generated/contenido/turno-${String(turno).padStart(2, "0")}.json`] ?? null;
}

/** El Turno 1, el primero con misiones de Linux. */
export function turnoInicial(): TurnoCompilado {
  const t = contenidoDeTurno(1);
  if (!t) throw new Error(`falta .generated/contenido/turno-01.json: ${FALTA}`);
  return t;
}

/** El turno que sigue a `turno` si ya existe su contenido (después de "Checar salida", F4-14). */
export function siguienteTurno(turno: TurnoCompilado["turno"]): TurnoCompilado | null {
  return typeof turno === "number" ? contenidoDeTurno(turno + 1) : null;
}

/** Huella corta del contenido (FNV-1a de 32 bits): se guarda en la partida para saber con qué versión se jugó. */
export function versionContenido(): string {
  const texto = JSON.stringify([contenidoDeTurno(0), turnoInicial(), contenidoComun().mundo]);
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}
