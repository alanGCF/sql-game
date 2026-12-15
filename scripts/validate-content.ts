// Harness de contenido: npm run validate:content [-- rutas...] [--semillas N]
// Sin rutas revisa content/misiones/**/*.yaml y el ejemplo canónico. Sale con 1 si hay errores.
import { parseArgs } from "node:util";
import { contactosConEntrega, revisarLlamadas } from "../src/engine/llamadas";
import { type Mision, validarMision } from "../src/engine/mision/esquema";
import { revisarMision } from "../src/engine/mision/harness";
import { revisarRepasos } from "../src/engine/mision/harness-curriculo";
import {
  archivosYaml,
  cargarCurriculo,
  cargarLlamadas,
  cargarMundo,
  cargarPersonajes,
  cargarTurnos,
  flagsConocidas,
  leerYaml,
} from "./lib/contenido";
import { revisarOrtografia, textosDelContenido } from "./lib/ortografia";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { semillas: { type: "string", default: process.env.SEMILLAS ?? "25" } },
});

const curriculo = cargarCurriculo();
const personajes = cargarPersonajes();
const mundo = cargarMundo();
const turnos = cargarTurnos();
const validas: Mision[] = [];

const archivos = positionals.length
  ? positionals
  : ["docs/ejemplos/mision-ejemplo.yaml", ...archivosYaml("content/misiones")];
let errores = 0;
for (const f of archivos) {
  const y = leerYaml(f);
  if (!y.ok) {
    console.error(`✗ ${y.error}`);
    errores++;
    continue;
  }
  const datos = y.datos;
  const h = await revisarMision(datos, {
    semillas: Number(values.semillas),
    curriculo,
    personajes,
    mundo,
    turnos,
  });
  const v = validarMision(datos);
  if (v.ok) validas.push(v.mision);
  const e = h.filter((x) => x.severidad === "error");
  errores += e.length;
  console.log(`${e.length ? "✗" : "✓"} ${f}`);
  for (const x of h) console.log(`  ${x.severidad === "error" ? "ERROR" : "aviso"} ${x.regla}: ${x.mensaje}`);
}
for (const x of revisarRepasos(validas)) console.log(`aviso ${x.regla}: ${x.mensaje}`);
if (!positionals.length) {
  // Llamadas (F4-02): contra todas las misiones, para conocer las banderas que pueden pedir.
  const llamadas = cargarLlamadas();
  const deLlamadas = revisarLlamadas(
    llamadas,
    personajes.personajes,
    flagsConocidas(validas, llamadas),
    contactosConEntrega(validas),
  );
  errores += deLlamadas.length;
  console.log(
    `${deLlamadas.length ? "✗" : "✓"} content/llamadas (${Object.keys(llamadas).length} contactos)`,
  );
  for (const e of deLlamadas) console.log(`  ERROR llamadas: ${e}`);
}
// C14 (aviso): ortografía es-MX de lo que ve el jugador, con content/diccionario.txt.
const faltas = await revisarOrtografia(textosDelContenido(archivos, !positionals.length));
for (const f of faltas)
  console.log(
    `aviso C14: ${f.origen}: «${f.palabra}»${f.sugerencias.length ? ` (¿${f.sugerencias.join(", ")}?)` : ""}`,
  );
console.log(`${faltas.length ? "!" : "✓"} ortografía (C14): ${faltas.length} palabra(s) por revisar`);
console.log(`\n${archivos.length} archivo(s), ${errores} error(es), ${values.semillas} semillas.`);
process.exit(errores ? 1 : 0);
