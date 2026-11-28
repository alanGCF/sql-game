/**
 * Encuestas del juego (F4-21): preguntas cuya respuesta queda como bandera en la partida y el servidor cuenta
 * una vez por partida, sin datos personales. Hoy solo "¿has usado Linux antes?" del Turno 0.
 */
export const ENCUESTAS = {
  linux_antes: ["linux_nunca", "linux_poco"],
} as const satisfies Record<string, readonly string[]>;

export type Pregunta = keyof typeof ENCUESTAS;

/** Las respuestas que trae una partida: solo si marcó exactamente una opción de la pregunta. */
export function respuestasDeEncuesta(flags: readonly string[]): { pregunta: Pregunta; respuesta: string }[] {
  const salida: { pregunta: Pregunta; respuesta: string }[] = [];
  for (const [pregunta, opciones] of Object.entries(ENCUESTAS) as [Pregunta, readonly string[]][]) {
    const marcadas = opciones.filter((o) => flags.includes(o));
    if (marcadas.length === 1 && marcadas[0]) salida.push({ pregunta, respuesta: marcadas[0] });
  }
  return salida;
}
