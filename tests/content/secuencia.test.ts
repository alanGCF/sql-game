import { describe, expect, it } from "vitest";
import { cargarMundo } from "../../scripts/lib/contenido";
import type { TurnoCompilado } from "../../src/engine/mision/compilar";
import { type Mision, validarMision } from "../../src/engine/mision/esquema";
import { revisarMision } from "../../src/engine/mision/harness";
import { horaDeParches, llegadaDe } from "../../src/engine/mision/secuencia";

/** Cada misión empieza con lo que llega antes en el juego (F5-01): el harness y play lo respetan. */

const mundo = cargarMundo();

const base = {
  turno: 2,
  tipo: "ticket",
  titulo: "Prueba",
  duracion_estimada_min: 4,
  ensena: ["linux.nav.ls_largo"],
  requiere: [],
  entrega: "llamada",
  host_inicial: "srv-sistemas",
  usuario_inicial: "{{usuario}}",
  cwd_inicial: "/home/{{usuario}}",
  briefing: [
    { quien: "companero", texto: "Uno." },
    { quien: "companero", texto: "Dos." },
  ],
  recompensas: { xp: 10, logros: [] },
};

function mision(datos: Record<string, unknown>): Mision {
  const v = validarMision({ ...base, ...datos });
  if (!v.ok) throw new Error(v.errores.join("\n"));
  return v.mision;
}

// La M1 deja el log de la impresora; la M2 lo lee. Sola, la M2 no tendría el log.
const m1 = mision({
  id: "t2-m01-deja-log",
  orden: 1,
  objetivos: [
    {
      id: "pwd",
      pendiente: "pwd",
      cuando: { comando_ejecutado: { comando: "pwd" } },
      pistas: ["Uno.", "Dos.", "Teclea `pwd`."],
    },
  ],
  solucion: ["pwd"],
  soluciones_alternativas: [["pwd"]],
  contraejemplos: [{ objetivo: "pwd", pasos: ["ls"] }],
  mundo: {
    parches: [
      { tipo: "archivo", host: "srv-sistemas", ruta: "/var/log/impresora.log", contenido: "atasco\n" },
    ],
  },
});
const datosM2 = {
  ...base,
  id: "t2-m02-lee-log",
  orden: 2,
  objetivos: [
    {
      id: "leer",
      pendiente: "Leer el log",
      cuando: { archivo_leido: { host: "srv-sistemas", ruta: "/var/log/impresora.log" } },
      pistas: ["Uno.", "Dos.", "Teclea `cat /var/log/impresora.log`."],
    },
  ],
  solucion: ["cat /var/log/impresora.log"],
  soluciones_alternativas: [["tail /var/log/impresora.log"]],
  contraejemplos: [{ objetivo: "leer", pasos: ["ls"] }],
};
const turnos: TurnoCompilado[] = [{ turno: 2, misiones: [m1, mision(datosM2)], favores: [] }];

describe("llegada de cada misión (F5-01)", () => {
  it("antes de la M2 llegan los parches de la M1, a la hora fija de cada una", () => {
    const l = llegadaDe(turnos, "t2-m02-lee-log");
    expect(l?.previos.map((p) => p.mision.id)).toEqual(["t2-m01-deja-log"]);
    expect(l?.previos[0]?.hora).toBe(horaDeParches(turnos[0] as TurnoCompilado, 0));
    expect(new Date(l?.hora ?? 0).toISOString()).toBe("2026-10-29T19:30:00.000Z");
    expect(llegadaDe(turnos, "t9-m01-no-existe")).toBeNull();
  });

  it("el harness prueba la M2 con el log que dejó la M1; sin el contenido, no lo encuentra", async () => {
    const sola = await revisarMision(datosM2, { semillas: 2, mundo });
    expect(sola.some((h) => h.regla === "C2")).toBe(true);
    const enSuLugar = await revisarMision(datosM2, { semillas: 2, mundo, turnos });
    expect(enSuLugar.filter((h) => h.severidad === "error")).toEqual([]);
  });
});
