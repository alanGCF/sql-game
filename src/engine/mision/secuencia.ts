import { inicioTurno } from "../calendario";
import type { TurnoCompilado } from "./compilar";
import type { Mision } from "./esquema";

/**
 * En qué momento llega cada misión y qué parches ya están en el mundo (ADR-022). La jornada lo usa para el
 * mundo de referencia del guardado; el harness y `npm run play` para empezar una misión con el mundo como
 * llega en el juego (sin lo que haya hecho el jugador).
 */

/** Minuto del día en que entra el turno vespertino (15:30). */
export const ENTRADA = 15 * 60 + 30;
/** Cerrar todas las misiones principales lleva el reloj hasta las 23:30 (deja aire para el cierre). */
const MINUTOS_DE_MISIONES = 8 * 60;
/** El Turno 0 (tutorial) termina a las 17:00. */
const MINUTOS_DE_TUTORIAL = 90;

/** Minuto del día al que empieza, como pronto, la misión k del turno (el reloj se adelanta hasta ahí). */
export function minutoDeMision(t: TurnoCompilado, k: number): number {
  // La bienvenida (tutorial, T0) es de tarde: llega a las 17:00 como mucho (F4-14).
  const tutorial = t.misiones.every((m) => m.tipo === "tutorial");
  const minutos = tutorial ? MINUTOS_DE_TUTORIAL : MINUTOS_DE_MISIONES;
  return ENTRADA + (k / t.misiones.length) * minutos;
}

/**
 * Hora (ms) de lo que crean los parches de la misión k: fija por misión y no la hora real del reloj, para que
 * el mundo de referencia se reconstruya idéntico al cargar la partida.
 */
export function horaDeParches(t: TurnoCompilado, k: number): number {
  return Date.parse(inicioTurno(t.turno)) + Math.round((minutoDeMision(t, k) - ENTRADA) * 60) * 1000;
}

/** Favores de `turnos` que llegan al iniciar la misión `id`, en orden. */
export function favoresQueLlegan(turnos: readonly TurnoCompilado[], id: string): Mision[] {
  return turnos.flatMap((t) => t.favores.filter((f) => f.disponible_desde === id));
}

export interface Parcheo {
  mision: Mision;
  /** Hora (ms) de sus parches. */
  hora: number;
}

/**
 * Lo que llega antes de la misión o el favor `id` (en el orden en que la jornada aplica sus parches) y la
 * hora de `id`; null si `id` no está en `turnos` (que van en el orden del calendario).
 */
export function llegadaDe(
  turnos: readonly TurnoCompilado[],
  id: string,
): { previos: Parcheo[]; hora: number } | null {
  const turnoDe = (x: string) =>
    turnos.findIndex((t) => [...t.misiones, ...t.favores].some((m) => m.id === x));
  const favor = turnos.flatMap((t) => t.favores).find((f) => f.id === id);
  // El turno en el que se juega: el de la misión o, para un favor, el más tardío entre el suyo y el de la
  // misión con la que llega (la jornada solo conoce el contenido hasta el turno en curso).
  const enCurso = Math.max(turnoDe(id), favor?.disponible_desde ? turnoDe(favor.disponible_desde) : -1);
  if (enCurso < 0) return null;
  const conocidos = turnos.slice(0, enCurso + 1);
  const previos: Parcheo[] = [];
  for (const t of conocidos)
    for (const [k, m] of t.misiones.entries()) {
      const hora = horaDeParches(t, k);
      if (m.id === id) return { previos, hora };
      previos.push({ mision: m, hora });
      for (const f of favoresQueLlegan(conocidos, m.id)) {
        if (f.id === id) return { previos, hora };
        previos.push({ mision: f, hora });
      }
    }
  // Un favor que llega al empezar su turno (su misión era de un turno anterior): después de todo lo anterior.
  return favor ? { previos, hora: horaDeParches(conocidos[enCurso] as TurnoCompilado, 0) } : null;
}
