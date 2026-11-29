import { expect, type Page, test } from "@playwright/test";
import type {} from "../../src/test-hooks.js";

/** Turno 0 (F4-14): la bienvenida guionada de Eduardo, los pendientes del escritorio y "Checar salida". */

const hook = <T>(page: Page, f: () => T) => page.evaluate(f);

async function siguiente(page: Page, texto: string | RegExp) {
  const dialogo = page.getByTestId("dialogo");
  await expect(dialogo).toContainText(texto);
  await page.keyboard.press("Enter");
}

/** Avanza la plática hasta la línea que contiene `texto` (con opciones, elige la primera). */
async function hastaQueDiga(page: Page, texto: string) {
  const dialogo = page.getByTestId("dialogo");
  for (let i = 0; i < 30; i++) {
    await expect(dialogo).toBeVisible();
    if ((await dialogo.textContent())?.includes(texto)) return;
    if (await dialogo.getByRole("list", { name: "Responder" }).isVisible()) await page.keyboard.press("1");
    else await page.keyboard.press("Enter");
  }
  throw new Error(`nunca dijo: ${texto}`);
}

async function cerrarDialogos(page: Page) {
  const dialogo = page.getByTestId("dialogo");
  while (await dialogo.isVisible()) {
    if (await dialogo.getByRole("list", { name: "Responder" }).isVisible()) await page.keyboard.press("1");
    else await page.keyboard.press("Enter");
  }
}

test("Turno 0 (F4-14): bienvenida, pendientes del escritorio, Don Chuy, cierre y Checar salida hasta el T1", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await page.goto("/?test=1&menu=1&turno=0");
  await page.waitForFunction(() => window.__planta7?.ready === true);
  const menu = page.getByTestId("menu");
  await menu.getByRole("button", { name: "Primer día de trabajo" }).click();
  await page.getByLabel("¿Cómo te llamas? (o un apodo)").fill("Sofía Ramírez");
  await menu.getByRole("button", { name: "Empezar mi turno" }).click();

  // Pantalla negra con la fecha y luego Eduardo, que viene a tu cubículo.
  const fecha = page.getByTestId("pantalla-fecha");
  await expect(fecha).toHaveText("Martes 27 de octubre");
  await fecha.click();
  const dialogo = page.getByTestId("dialogo");
  await siguiente(page, "Pero me puedes decir Lalo si quieres.");
  expect((await hook(page, () => window.__planta7?.visitante?.()))?.quien).toBe("companero");
  await siguiente(page, "¿Ya te dieron el recorrido");
  await expect(dialogo).toContainText("Tú");
  await siguiente(page, "Estoy estudiando mecatrónica");
  await siguiente(page, "Déjame revisarlo con Rafa");
  await siguiente(page, "no sé nada de lo que debo hacer aquí");

  // Usuario y contraseña: se abre la libreta con ellos apuntados.
  const { contrasena } = (await hook(page, () => window.__planta7?.credenciales?.())) ?? { contrasena: "" };
  await expect(dialogo).toContainText(`tu usuario es sofia y tu contraseña es ${contrasena}`);
  const libreta = page.getByTestId("libreta");
  await expect(libreta).toBeVisible();
  await expect(page.getByTestId("libreta-credenciales")).toContainText(`Mi contraseña: ${contrasena}`);
  await page.getByRole("button", { name: /Ya la apunté/ }).click();
  await expect(libreta).toBeHidden();
  expect((await hook(page, () => window.__planta7?.visitante?.()))?.quien).toBe("companero");
  await siguiente(page, "Con eso inicias sesión");

  // Tu número de empleado: la tarjeta, sin dejar de ver a Eduardo.
  await expect(dialogo).toContainText("tu número de empleado");
  await expect(page.getByRole("heading", { name: "Tu número de empleado" })).toBeVisible();
  expect((await hook(page, () => window.__planta7?.camara?.()))?.yaw ?? 0).toBeLessThan(-1);
  await page.getByRole("button", { name: "Ya lo anoté" }).click();

  // ¿Has usado Linux? (se guarda la respuesta).
  await expect(dialogo).toContainText("¿has usado Linux antes?");
  await page.keyboard.press("2");
  await expect
    .poll(async () => (await hook(page, () => window.__planta7?.partida?.()))?.flags)
    .toContain("linux_poco");

  // Los comandos del T1: solo sus nombres en la libreta.
  await expect(dialogo).toContainText("pwd, ls, cat, cd, history y man");
  await expect(libreta).toBeVisible();
  const indice = libreta.getByRole("list", { name: "Comandos" });
  await expect(indice).toContainText("pwd");
  await expect(indice).toContainText("man");
  await expect(indice.getByRole("button")).toHaveCount(0);
  await page.keyboard.press("Enter");
  await expect(libreta).toBeHidden();
  await siguiente(page, "los voy a investigar en mi casa");
  await siguiente(page, "ayudarle a Karla");
  await siguiente(page, "con Esc levantas la vista");
  await siguiente(page, "la 214");

  // Se va y piensas en apuntar todo en el pizarrón: aparecen los pendientes del escritorio.
  await siguiente(page, "Voy a apuntar todo en el pizarrón");
  await siguiente(page, "acabé en Sistemas");
  await expect.poll(async () => (await hook(page, () => window.__planta7?.visitante?.()))?.quien).toBeNull();
  const pizarron = await hook(page, () => window.__planta7?.pizarron?.());
  expect(pizarron?.renglones).toHaveLength(10);
  expect(pizarron?.renglones).toContain("[ ] Teléfono: llamar a Lalo (ext. 214)");

  // La libreta que abrió Eduardo no cuenta: el pendiente sigue sin tachar.
  expect(pizarron?.renglones).toContain("[ ] Libreta");
  // Un clic en cada cosa basta.
  for (const v of ["libreta", "pizarron", "calendario"]) {
    await page.evaluate((x) => window.__planta7?.setVista?.(x), v);
    await page.evaluate(() => window.__planta7?.setVista?.("general"));
  }
  for (const o of ["gafete", "taza", "lonchera", "foto", "planta"])
    await page.evaluate((f) => window.__planta7?.marcar?.(f), `uso_${o}`);
  // Cada objeto te deja un pensamiento.
  await expect(dialogo).toContainText("cara de lunes");
  await cerrarDialogos(page);

  // Iniciar sesión.
  await page.evaluate(() => window.__planta7?.setVista?.("monitor"));
  await page.getByLabel("Usuario").pressSequentially("sofia");
  await page.getByLabel("Usuario").press("Enter");
  await page.getByLabel("Contraseña").pressSequentially(contrasena);
  await page.getByLabel("Contraseña").press("Enter");
  await expect(page.getByTestId("terminal")).toContainText("ABSOLUTELY NO WARRANTY");
  await page.evaluate(() => window.__planta7?.setVista?.("general"));

  // Llamar a Lalo.
  await page.evaluate(() => window.__planta7?.setVista?.("telefono"));
  await expect(page.getByTestId("telefono")).toBeVisible();
  await page.keyboard.type("214");
  await expect(page.getByTestId("telefono-pantalla")).toContainText("214");
  await page.keyboard.press("Enter");
  await expect(dialogo).toContainText("¿Qué ocupas?");
  // Pedir pista también cuenta como llamarle (y como ya no queda nada pendiente, solo platica).
  await dialogo.getByRole("button", { name: /pista/i }).click();
  await expect
    .poll(async () => (await hook(page, () => window.__planta7?.partida?.()))?.flags)
    .toContain("llamo_companero");
  await hastaQueDiga(page, "aquí todos me dicen Don Chuy");

  // Pasa Don Chuy, se presenta y se va; luego Eduardo llama con el cierre.
  await siguiente(page, "aquí todos me dicen Don Chuy");
  await siguiente(page, "tú venías para mi área");
  await siguiente(page, "la planta habla");
  await expect(dialogo).toContainText("Llamada entrante");
  await page.keyboard.press("Enter");
  await siguiente(page, "Ya hablé con Rafa");
  await siguiente(page, "no le hagas caso a lo que dicen de la ingeniera Salcido");

  // Checar salida → pantalla con la fecha del T1 → el miércoles empieza con T1-M1 y pide iniciar sesión.
  await cerrarDialogos(page);
  const salida = page.getByRole("button", { name: "Checar salida" });
  await expect(salida).toBeVisible();
  // La fecha dura 2.8 s: con la página ocupada (CI) puede irse antes de que la prueba la mire, así que se
  // anotan las que aparecen.
  await page.evaluate(() => {
    const vistas: string[] = [];
    (window as unknown as { fechasVistas: string[] }).fechasVistas = vistas;
    new MutationObserver(() => {
      const t = document.querySelector('[data-testid="pantalla-fecha"]')?.textContent;
      if (t && vistas.at(-1) !== t) vistas.push(t);
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  });
  await salida.click();
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { fechasVistas: string[] }).fechasVistas))
    .toContain("Miércoles 28 de octubre");
  await expect(fecha).toBeHidden({ timeout: 10_000 });
  await expect(dialogo).toContainText("¡Ya llegaste!");
  await expect.poll(async () => (await hook(page, () => window.__planta7?.partida?.()))?.turno).toBe(1);
  await cerrarDialogos(page);
  await page.evaluate(() => window.__planta7?.setVista?.("calendario"));
  await expect(page.getByRole("navigation", { name: "Días trabajados" })).toContainText("Bienvenida");
  await page.evaluate(() => window.__planta7?.setVista?.("monitor"));
  await expect(page.getByLabel("Usuario")).toBeVisible();
});

test("Turno 0 (F4-14): si recargas a media bienvenida, Eduardo vuelve a empezar la plática", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.goto("/?test=1&menu=1&turno=0");
  await page.waitForFunction(() => window.__planta7?.ready === true);
  const menu = page.getByTestId("menu");
  await menu.getByRole("button", { name: "Primer día de trabajo" }).click();
  await page.getByLabel("¿Cómo te llamas? (o un apodo)").fill("Luz");
  await menu.getByRole("button", { name: "Empezar mi turno" }).click();
  await page.getByTestId("pantalla-fecha").click();
  await siguiente(page, "Pero me puedes decir Lalo si quieres.");
  await siguiente(page, "¿Ya te dieron el recorrido");
  // Se guarda la partida y recargas.
  await expect.poll(async () => (await hook(page, () => window.__planta7?.partida?.()))?.codigo).toBeTruthy();
  await page.reload();
  await page.waitForFunction(() => window.__planta7?.ready === true);
  await menu.getByRole("button", { name: "Checar entrada como Luz" }).click();
  await page.getByTestId("pantalla-fecha").click();
  await expect(page.getByTestId("dialogo")).toContainText("Pero me puedes decir Lalo si quieres.");
  expect((await hook(page, () => window.__planta7?.visitante?.()))?.quien).toBe("companero");
});
