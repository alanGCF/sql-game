import { describe, expect, it } from "vitest";
import { archivosYaml, cargarMundo, leerYaml } from "../../scripts/lib/contenido";
import { compilarContenido, type TurnoCompilado } from "../../src/engine/mision/compilar";
import { type Mision, validarMision } from "../../src/engine/mision/esquema";
import { respuestaEsperada } from "../../src/engine/mision/harness";
import { plantilla } from "../../src/engine/vars";
import { vfsDesde } from "../../src/engine/vfs";
import { diferencias } from "../../src/engine/vfs-diff";
import { esBanderaDelTurno, Jornada } from "../../src/game/jornada";

/** Paso de un turno al siguiente (F5-01): el mundo, lo terminado y los favores pendientes llegan contigo. */

const mundo = cargarMundo();
const { turnos, errores } = compilarContenido(
  archivosYaml("content/misiones").map((ruta) => {
    const y = leerYaml(ruta);
    if (!y.ok) throw new Error(y.error);
    return { ruta, datos: y.datos };
  }),
);
if (errores.length) throw new Error(errores.join("\n"));
const t0 = turnos.get("00") as TurnoCompilado;
const t1 = turnos.get("01") as TurnoCompilado;

function mision(datos: Record<string, unknown>): Mision {
  const v = validarMision({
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
    ...datos,
  });
  if (!v.ok) throw new Error(v.errores.join("\n"));
  return v.mision;
}

/** Un log largo (40 KB): con el mundo como diferencias contra el mundo base no cabría en la partida. */
const LOG = Array.from(
  { length: 500 },
  (_, i) => `2026-10-28T23:${String(i % 60).padStart(2, "0")} línea ${i}`,
)
  .join("\n")
  .padEnd(40_000, "x");

const t2: TurnoCompilado = {
  turno: 2,
  misiones: [
    mision({
      id: "t2-m01-prueba",
      orden: 1,
      objetivos: [
        {
          id: "leer-log",
          pendiente: "Leer el log",
          cuando: { archivo_leido: { host: "srv-sistemas", ruta: "/var/log/prueba.log" } },
          pistas: ["Uno.", "Dos.", "Teclea `cat /var/log/prueba.log`."],
        },
      ],
      solucion: ["cat /var/log/prueba.log"],
      soluciones_alternativas: [["cat /var/log/prueba.log"]],
      contraejemplos: [{ objetivo: "leer-log", pasos: ["ls"] }],
      mundo: {
        parches: [
          { tipo: "archivo", host: "srv-sistemas", ruta: "/var/log/prueba.log", contenido: LOG },
          // Donde el jugador pudo dejar un archivo con el nombre de la carpeta.
          {
            tipo: "archivo",
            host: "srv-sistemas",
            ruta: "/home/{{usuario}}/correo/aviso.txt",
            contenido: "hola\n",
          },
        ],
      },
      libreta: [{ pestana: "historia", texto: "Leí el log de prueba." }],
    }),
    mision({
      id: "t2-m02-prueba",
      orden: 2,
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
    }),
  ],
  favores: [],
};

/** Juega la solución de referencia de una misión a través de la jornada. */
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
    }
  }
}

/** El mundo y el guardado sin depender del orden en que se crearon las entradas. */
const ordenado = <T extends { ruta: string }>(xs: T[]) =>
  [...xs].sort((a, b) => a.ruta.localeCompare(b.ruta));
const todo = (j: Jornada) => ordenado(diferencias(vfsDesde([], 0), j.shell.mundo.vfs).cambiados);
const guardado = (j: Jornada) => {
  const g = j.guardar();
  return { ...g, mundo: { cambiados: ordenado(g.mundo.cambiados), borrados: [...g.mundo.borrados].sort() } };
};

const salida = (r: Awaited<ReturnType<Jornada["ejecutar"]>>) =>
  r.resultado.fragmentos.map((f) => f.texto).join("");

/** T1 completo (sin el favor de Don Chuy), con algo tuyo en tu carpeta y banderas de interfaz. */
async function t1Terminado(semilla: number): Promise<Jornada> {
  const j = Jornada.iniciar(t1, mundo, semilla, { anteriores: [t0] });
  await j.ejecutar("mkdir ~/mis-cosas");
  await j.ejecutar("touch ~/correo");
  for (const b of ["llamo_companero", "uso_taza", "inicio_sesion"]) await j.decidir(b);
  for (const m of t1.misiones) await resolver(j, m);
  expect(j.turnoCompletado()).toBe(true);
  return j;
}

describe("turnos encadenados (F5-01)", () => {
  it("al checar salida el T2 llega con tu mundo del T1", async () => {
    const j2 = (await t1Terminado(3)).checarSalida(t2);
    expect(j2.turno.turno).toBe(2);
    expect(j2.actual()?.mision.id).toBe("t2-m01-prueba");
    expect(salida(await j2.ejecutar("ls ~"))).toContain("mis-cosas");
  });

  it("checar salida con el turno a medias es un error claro", () => {
    expect(() => Jornada.iniciar(t1, mundo, 1).checarSalida(t2)).toThrow(/no ha terminado/);
  });

  it("las estrellas y los apuntes del T1 siguen en el T2", async () => {
    const j2 = (await t1Terminado(4)).checarSalida(t2);
    for (const m of t1.misiones) expect(j2.completadas()[m.id]).toBe(3);
    expect(j2.turnos().map((t) => t.turno)).toEqual([0, 1, 2]);
    await resolver(j2, t2.misiones[0] as Mision);
    const historia = j2.libreta().filter((a) => a.pestana === "historia");
    expect(historia[0]?.mision).toBe(t1.misiones[0]?.id);
    expect(historia.at(-1)).toMatchObject({ mision: "t2-m01-prueba", texto: "Leí el log de prueba." });
  });

  it("el favor que no hiciste en el T1 sigue pendiente en el T2 (no caduca) y se puede terminar", async () => {
    const favor = t1.favores[0] as Mision;
    const j2 = (await t1Terminado(5)).checarSalida(t2);
    expect(j2.favoresActivos().map((f) => f.mision.id)).toEqual([favor.id]);
    await resolver(j2, favor);
    expect(j2.favoresActivos()).toEqual([]);
    expect(j2.completadas()[favor.id]).toBe(3);
  });

  it("las banderas de la interfaz son del turno; las de la historia siguen", async () => {
    const j1 = await t1Terminado(6);
    expect(j1.flags.has("llamo_companero")).toBe(true);
    const j2 = j1.checarSalida(t2);
    expect([...j2.flags].filter(esBanderaDelTurno)).toEqual([]);
    expect(j2.flags.has("vio_carpeta_r")).toBe(true);
  });

  it("un parche de la historia gana a un archivo tuyo que estorba", async () => {
    const j2 = (await t1Terminado(7)).checarSalida(t2);
    expect(salida(await j2.ejecutar("cat ~/correo/aviso.txt"))).toBe("hola\n");
  });

  it("lo que trae la historia no va en el guardado y vuelve igual al cargar", async () => {
    const j2 = (await t1Terminado(8)).checarSalida(t2);
    await j2.ejecutar("mkdir ~/bitacora");
    const g = j2.guardar();
    expect(g.mundo.cambiados.some((e) => e.ruta === "/var/log/prueba.log")).toBe(false);
    expect(JSON.stringify(g).length).toBeLessThan(16 * 1024);

    const r = Jornada.restaurar(t2, mundo, 8, JSON.parse(JSON.stringify(g)), { anteriores: [t0, t1] });
    expect(todo(r)).toEqual(todo(j2));
    expect(guardado(r)).toEqual(guardado(j2));
    expect(r.favoresActivos().map((f) => f.mision.id)).toEqual([t1.favores[0]?.id]);
    expect(salida(await r.ejecutar("ls ~"))).toMatch(/bitacora[\s\S]*mis-cosas/);
  });

  it("los archivos de la historia tienen la hora fija de su misión, no la del reloj", async () => {
    const j2 = (await t1Terminado(9)).checarSalida(t2);
    for (let i = 0; i < 30; i++) await j2.ejecutar("pwd"); // el reloj avanza, la referencia no
    await resolver(j2, t2.misiones[0] as Mision);
    const g = j2.guardar();
    const r = Jornada.restaurar(t2, mundo, 9, JSON.parse(JSON.stringify(g)), { anteriores: [t0, t1] });
    expect(r.actual()?.mision.id).toBe("t2-m02-prueba");
    expect(guardado(r)).toEqual(guardado(j2));
    expect(salida(await r.ejecutar("ls -l /var/log/prueba.log"))).toContain("Oct 29 15:30");
  });
});
