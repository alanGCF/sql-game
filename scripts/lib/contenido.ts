// Lectura de content/ compartida por build-content, validate-content y play.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { ORDEN_DE_TURNOS } from "../../src/engine/calendario";
import { flagsDeLlamadas, type GuionLlamadas, GuionLlamadasEsquema } from "../../src/engine/llamadas";
import { compilarContenido, llaveTurno, type TurnoCompilado } from "../../src/engine/mision/compilar";
import { CurriculoEsquema, PersonajesEsquema } from "../../src/engine/mision/curriculo";
import { type Mision, validarMision } from "../../src/engine/mision/esquema";
import { type MundoBase, MundoEsquema } from "../../src/engine/mundo-esquema";

/** Archivos .yaml/.yml bajo `dir`, recursivo y ordenado; [] si no existe. */
export function archivosYaml(dir: string): string[] {
  let nombres: string[];
  try {
    nombres = readdirSync(dir).sort();
  } catch {
    return [];
  }
  return nombres.flatMap((n) => {
    const r = join(dir, n);
    return statSync(r).isDirectory() ? archivosYaml(r) : /\.ya?ml$/.test(n) ? [r] : [];
  });
}

/** Lee un YAML; los errores de sintaxis salen como texto con la ruta. */
export function leerYaml(ruta: string): { ok: true; datos: unknown } | { ok: false; error: string } {
  try {
    return { ok: true, datos: parse(readFileSync(ruta, "utf8")) };
  } catch (e) {
    return { ok: false, error: `${ruta}: YAML inválido: ${e instanceof Error ? e.message : String(e)}` };
  }
}

export const cargarCurriculo = () =>
  CurriculoEsquema.parse(parse(readFileSync("content/curriculo.yaml", "utf8")));
export const cargarPersonajes = () =>
  PersonajesEsquema.parse(parse(readFileSync("content/personajes.yaml", "utf8")));

/** content/llamadas/: un guion por contacto, nombrado como su id en personajes.yaml (F4-02). */
export function cargarLlamadas(dir = "content/llamadas"): Record<string, GuionLlamadas> {
  const guiones: Record<string, GuionLlamadas> = {};
  for (const ruta of archivosYaml(dir)) {
    const y = leerYaml(ruta);
    if (!y.ok) throw new Error(y.error);
    const r = GuionLlamadasEsquema.safeParse(y.datos);
    if (!r.success)
      throw new Error(
        r.error.issues.map((i) => `${ruta}: ${i.path.join(".") || "(raíz)"}: ${i.message}`).join("\n"),
      );
    guiones[ruta.replace(/^.*\//, "").replace(/\.ya?ml$/, "")] = r.data;
  }
  return guiones;
}

/** Banderas que ponen las misiones (efecto flag) y las opciones de llamada: las que `requiere` puede pedir. */
export function flagsConocidas(
  misiones: readonly Mision[],
  llamadas: Record<string, GuionLlamadas>,
): Set<string> {
  const deMisiones = misiones.flatMap((m) =>
    Object.values(m.eventos ?? {}).flatMap((efectos) =>
      (efectos ?? []).flatMap((e) => (e.tipo === "flag" ? [e.nombre] : [])),
    ),
  );
  // Llamar a alguien que contesta deja la bandera llamo_<contacto> (Jornada.llamar).
  const llamo = Object.keys(llamadas).map((id) => `llamo_${id}`);
  return new Set([...deMisiones, ...flagsDeLlamadas(llamadas), ...llamo]);
}

/** content/mundo/: variables de partida + un archivo por host en hosts/ (el nombre debe ser el host). */
export function cargarMundo(dir = "content/mundo"): MundoBase {
  const hosts = archivosYaml(join(dir, "hosts")).map((ruta) => {
    const y = leerYaml(ruta);
    if (!y.ok) throw new Error(y.error);
    const nombre = ruta.replace(/^.*\//, "").replace(/\.ya?ml$/, "");
    const host = (y.datos as { host?: unknown } | null)?.host;
    if (host !== nombre)
      throw new Error(`${ruta}: el campo host (${String(host)}) debe llamarse como el archivo`);
    return y.datos;
  });
  const variables = leerYaml(join(dir, "variables.yaml"));
  if (!variables.ok) throw new Error(variables.error);
  const r = MundoEsquema.safeParse({ variables: variables.datos ?? {}, hosts });
  if (!r.success)
    throw new Error(
      r.error.issues.map((i) => `${dir}: ${i.path.join(".") || "(raíz)"}: ${i.message}`).join("\n"),
    );
  return r.data;
}

/** Busca una misión o favor por id en content/misiones/ y en el ejemplo canónico; la valida. */
export function buscarMision(id: string): Mision {
  for (const ruta of [...archivosYaml("content/misiones"), "docs/ejemplos/mision-ejemplo.yaml"]) {
    const y = leerYaml(ruta);
    if (!y.ok || (y.datos as { id?: unknown } | null)?.id !== id) continue;
    const v = validarMision(y.datos);
    if (!v.ok) throw new Error(`${ruta} no es válida:\n${v.errores.join("\n")}`);
    return v.mision;
  }
  throw new Error(`no existe la misión ${id}`);
}

/**
 * Todo content/misiones/ compilado, en el orden del calendario (el harness y play empiezan cada misión con
 * lo que llega antes en el juego). Lo que no compila se omite: eso lo reporta la revisión de cada archivo.
 */
export function cargarTurnos(dir = "content/misiones"): TurnoCompilado[] {
  const archivos = archivosYaml(dir).flatMap((ruta) => {
    const y = leerYaml(ruta);
    return y.ok ? [{ ruta, datos: y.datos }] : [];
  });
  const { turnos } = compilarContenido(archivos);
  return ORDEN_DE_TURNOS.flatMap((t) => turnos.get(llaveTurno(t)) ?? []);
}
