import { describe, expect, it } from "vitest";
import { archivosYaml, cargarMundo, leerYaml } from "../../scripts/lib/contenido";
import { LIMITE_CUERPO_BYTES } from "../../shared/limites";
import { ORDEN_DE_TURNOS } from "../../src/engine/calendario";
import { compilarContenido, llaveTurno, type TurnoCompilado } from "../../src/engine/mision/compilar";
import type { Mision } from "../../src/engine/mision/esquema";
import { respuestaEsperada, usuarioDePrueba } from "../../src/engine/mision/harness";
import { plantilla } from "../../src/engine/vars";
import { Jornada } from "../../src/game/jornada";

/**
 * La partida completa (F5-01): todos los turnos con contenido, en el orden del calendario, se juegan con la
 * solución de cada misión y cada favor sobre un solo mundo, checando salida de uno a otro y guardando y
 * cargando en cada cambio de turno. Así una misión que depende de lo que hiciste en un turno anterior (el
 * respaldo de .r/ del T2 en el T3) se prueba igual que en el juego, con muchas semillas.
 */

const mundo = cargarMundo();
const { turnos: compilados, errores } = compilarContenido(
  archivosYaml("content/misiones").map((ruta) => {
    const y = leerYaml(ruta);
    if (!y.ok) throw new Error(y.error);
    return { ruta, datos: y.datos };
  }),
);
if (errores.length) throw new Error(errores.join("\n"));
const turnos = ORDEN_DE_TURNOS.map((t) => compilados.get(llaveTurno(t))).filter(
  (t): t is TurnoCompilado => t !== undefined,
);

async function resolver(j: Jornada, m: Mision): Promise<void> {
  const mc = j.misionDe(m.id);
  if (!mc) throw new Error(`${m.id} no está activa`);
  for (const p of m.solucion) {
    if (typeof p === "string") await j.ejecutar(plantilla(p, mc.vars));
    else if ("responder" in p) {
      const { objetivo, valor } = p.responder;
      const v = valor.includes("{{respuesta.")
        ? await respuestaEsperada(mc, objetivo)
        : plantilla(valor, mc.vars);
      await j.responder(m.id, objetivo, v);
    } else if ("accion" in p) await j.decidir(p.accion);
  }
  if (!j.completadas()[m.id]) throw new Error(`la solución de ${m.id} no la completa en la partida`);
}

/** Guarda y carga (JSON de ida y vuelta, como en el servidor): la partida debe seguir igual y caber. */
function guardarYCargar(j: Jornada, semilla: number, jugador: string, anteriores: TurnoCompilado[]): Jornada {
  const g = JSON.stringify(j.guardar());
  expect(new TextEncoder().encode(g).length).toBeLessThan(LIMITE_CUERPO_BYTES / 2);
  return Jornada.restaurar(j.turno, mundo, semilla, JSON.parse(g), { anteriores, jugador });
}

describe("partida completa con las soluciones (F5-01)", () => {
  it("hay al menos el T0 y el T1, en el orden del calendario", () => {
    expect(turnos.slice(0, 2).map((t) => t.turno)).toEqual([0, 1]);
  });

  it("con 25 semillas se juegan todos los turnos encadenados, con sus favores", async () => {
    for (let semilla = 0; semilla < 25; semilla++) {
      const jugador = usuarioDePrueba(semilla);
      let j = Jornada.iniciar(turnos[0] as TurnoCompilado, mundo, semilla, { jugador });
      for (const [i, turno] of turnos.entries()) {
        const anteriores = turnos.slice(0, i);
        for (const m of turno.misiones) {
          expect(j.actual()?.mision.id, `semilla ${semilla}`).toBe(m.id);
          await resolver(j, m);
          for (const f of [...j.favoresActivos()]) await resolver(j, f.mision);
          // A media jornada también se puede cerrar el juego y volver.
          j = guardarYCargar(j, semilla, jugador, anteriores);
        }
        expect(j.turnoCompletado()).toBe(true);
        const siguiente = turnos[i + 1];
        if (siguiente) j = j.checarSalida(siguiente);
      }
      const todas = turnos.flatMap((t) => [...t.misiones, ...t.favores].map((m) => m.id));
      expect(Object.keys(j.completadas()).sort()).toEqual(todas.sort());
      expect(j.favoresActivos()).toEqual([]);
    }
  });
});
