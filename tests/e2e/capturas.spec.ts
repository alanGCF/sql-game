import { expect, type Page, test } from "@playwright/test";
import type {} from "../../src/test-hooks.js";

/**
 * Capturas de referencia (07-calidad-harness.md §5, F3-09). El texto DOM y el de las texturas usa fuentes
 * del sistema, así que las referencias solo valen en el contenedor oficial de Playwright de CI, donde se
 * generan (commit con "[capturas]") y se comparan (CAPTURAS=1). Fuera de él estas pruebas se saltan.
 */
test.skip(!process.env.CAPTURAS, "capturas de referencia: solo en el contenedor de CI (CAPTURAS=1)");
// biome-ignore lint/correctness/noEmptyPattern: Playwright exige desestructurar los fixtures.
test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "desktop-720", "las referencias son a 1280×720");
});

test.describe.configure({ timeout: 180_000 });

/** La primera captura tras un cambio grande puede tardar varios segundos con WebGL por software. */
async function captura(page: Page, nombre: string) {
  await expect(page).toHaveScreenshot(nombre, { timeout: 30_000 });
}

async function abrir(page: Page, extra = "") {
  await page.goto(`/?test=1${extra}`);
  await page.waitForFunction(() => window.__planta7?.ready === true);
  // En el Turno 0 iniciar sesión es un pendiente del pizarrón: ahí no se entra por adelantado.
  if (!extra.includes("turno=0")) await page.evaluate(() => window.__planta7?.entrar?.());
}

async function mirar(page: Page, x: number, y: number) {
  await page.evaluate(
    ([x, y]) => {
      window.__planta7?.setVista?.("general");
      window.__planta7?.mirar?.(x, y);
    },
    [x, y] as const,
  );
}

async function cerrarDialogos(page: Page) {
  const dialogo = page.getByTestId("dialogo");
  while (await dialogo.isVisible()) await page.keyboard.press("Enter");
}

test("menú: el gafete sobre la escena", async ({ page }) => {
  await abrir(page, "&menu=1");
  await expect(page.getByTestId("menu")).toBeVisible();
  await captura(page, "menu.png");
});

test("cubículo: al frente con el briefing, y sin diálogos de tarde y de noche", async ({ page }) => {
  await abrir(page);
  await mirar(page, 0, 0);
  await expect(page.getByTestId("dialogo")).toBeVisible();
  await captura(page, "frente-briefing.png");
  await cerrarDialogos(page);
  await captura(page, "frente-tarde.png");
  await page.evaluate(() => window.__planta7?.hora?.("18:25"));
  await captura(page, "frente-atardecer.png");
  await page.evaluate(() => window.__planta7?.hora?.("23:00"));
  await captura(page, "frente-noche.png");
});

test("cubículo: mirando a la izquierda, a la derecha y al escritorio", async ({ page }) => {
  await abrir(page);
  await cerrarDialogos(page);
  for (const [nombre, x, y] of [
    ["izquierda", -1, 0],
    ["derecha", 1, 0],
    ["escritorio", 0, -1],
  ] as const) {
    await mirar(page, x, y);
    await captura(page, `mirar-${nombre}.png`);
  }
});

test("vistas acercadas: teléfono, libreta, pizarrón y calendario", async ({ page }) => {
  await abrir(page);
  await cerrarDialogos(page);
  for (const vista of ["telefono", "libreta", "pizarron", "calendario"]) {
    await page.evaluate((v) => window.__planta7?.setVista?.(v), vista);
    await captura(page, `vista-${vista}.png`);
  }
});

test("teléfono (D-28 A): aparato y directorio, marcando y en llamada con Eduardo", async ({ page }) => {
  await abrir(page);
  await cerrarDialogos(page);
  await page.evaluate(() => window.__planta7?.setVista?.("telefono"));
  await expect(page.getByTestId("telefono")).toBeVisible();
  await page.keyboard.type("214");
  await captura(page, "telefono-marcando.png");
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("dialogo")).toContainText("¿Qué ocupas?");
  await captura(page, "telefono-llamada.png");
});

test("libreta (D-29 B): Historia y Comandos con lo de T1-M1", async ({ page }) => {
  await abrir(page);
  await cerrarDialogos(page);
  await page.evaluate(() => window.__planta7?.setVista?.("monitor"));
  const input = page.getByLabel("Comando");
  await input.fill("ls tickets | wc -l");
  await input.press("Enter");
  const ultima = page.getByTestId("terminal").locator(".terminal-linea").last();
  await expect(ultima).toHaveText(/^\d+$/);
  const n = (await ultima.textContent())?.trim() ?? "";
  await page.evaluate(
    (v) =>
      Promise.all([
        window.__planta7?.responder?.("t1-m01-donde-estoy", "responder-carpeta", "/home/tecnico"),
        window.__planta7?.responder?.("t1-m01-donde-estoy", "responder-tickets", v),
      ]),
    n,
  );
  await cerrarDialogos(page);
  await page.evaluate(() => window.__planta7?.setVista?.("libreta"));
  const libreta = page.getByTestId("libreta");
  await expect(libreta).toContainText("Mi carpeta en el servidor");
  await captura(page, "libreta-historia.png");
  await libreta.getByRole("tab", { name: "Comandos" }).click();
  await expect(libreta).toContainText("Para qué sirve");
  await captura(page, "libreta-comandos.png");
});

test("pizarrón (F4-07): antes y después de cumplir un pendiente", async ({ page }) => {
  await abrir(page);
  await cerrarDialogos(page);
  await page.evaluate(() => window.__planta7?.setVista?.("pizarron"));
  await captura(page, "pizarron-antes.png");
  await page.evaluate(() =>
    window.__planta7?.responder?.("t1-m01-donde-estoy", "responder-carpeta", "/home/tecnico"),
  );
  await expect
    .poll(async () => (await page.evaluate(() => window.__planta7?.pizarron?.()))?.renglones[0])
    .toMatch(/^\[x\]/);
  await captura(page, "pizarron-despues.png");
});

test("calendario (F4-08): días trabajados y resumen del día en curso", async ({ page }) => {
  await abrir(page);
  await cerrarDialogos(page);
  await page.evaluate(() =>
    window.__planta7?.responder?.("t1-m01-donde-estoy", "responder-carpeta", "/home/tecnico"),
  );
  await page.evaluate(() => window.__planta7?.setVista?.("calendario"));
  await page.getByRole("navigation", { name: "Días trabajados" }).getByRole("button").click();
  await expect(page.getByTestId("resumen-dia")).toContainText("en curso");
  await captura(page, "calendario-resumen.png");
});

test("visita (D-30 B): Don Chuy se asoma sobre la mampara y te deja contestar", async ({ page }) => {
  await abrir(page);
  await cerrarDialogos(page);
  await page.evaluate(() => window.__planta7?.setVista?.("monitor"));
  const input = page.getByLabel("Comando");
  const ultima = page.getByTestId("terminal").locator(".terminal-linea").last();
  await input.fill("ls tickets | wc -l");
  await input.press("Enter");
  await expect(ultima).toHaveText(/^\d+$/);
  const n = (await ultima.textContent())?.trim() ?? "";
  await page.evaluate(
    (v) =>
      Promise.all([
        window.__planta7?.responder?.("t1-m01-donde-estoy", "responder-carpeta", "/home/tecnico"),
        window.__planta7?.responder?.("t1-m01-donde-estoy", "responder-tickets", v),
      ]),
    n,
  );
  await cerrarDialogos(page);
  await input.fill("grep -r Karla tickets");
  await input.press("Enter");
  await expect(ultima).toContainText("T-");
  const folio = /T-(\d+)/.exec((await ultima.textContent()) ?? "")?.[1] ?? "";
  await input.fill("cat LEEME.txt");
  await input.press("Enter");
  await page.evaluate(
    (f) =>
      Promise.all([
        window.__planta7?.responder?.("t1-m02-el-leeme", "responder-folio", f),
        window.__planta7?.responder?.("t1-m02-el-leeme", "responder-firma", "R"),
      ]),
    folio,
  );
  await expect(page.getByTestId("dialogo")).toContainText("¿Qué tanto lees, joven?");
  await mirar(page, 1, 0.55);
  await captura(page, "visita.png");
});

test("oficina viva (F4-15): alguien cruza a lo lejos, frente a la ventana", async ({ page }) => {
  await abrir(page);
  await cerrarDialogos(page);
  await mirar(page, 0, 0);
  await page.evaluate(() => window.__planta7?.paseo?.(0, 2, 0.3));
  await captura(page, "paseante.png");
});

test("turno 0 (F4-14): Eduardo en tu cubículo, la libreta con tus datos, el escritorio y el pizarrón", async ({
  page,
}) => {
  await abrir(page, "&turno=0");
  const dialogo = page.getByTestId("dialogo");
  await expect(dialogo).toContainText("me puedes decir Lalo");
  await captura(page, "t0-bienvenida.png");
  // Hasta la línea de tu usuario y contraseña: la libreta se abre con ellos apuntados.
  const libreta = page.getByTestId("libreta");
  while (!(await libreta.isVisible())) await page.keyboard.press("Enter");
  await expect(page.getByTestId("libreta-credenciales")).toBeVisible();
  await captura(page, "t0-libreta-contrasena.png");
  // El resto de la plática (opciones, "Ya lo…") hasta tu pensamiento del pizarrón.
  for (let i = 0; i < 40; i++) {
    if ((await dialogo.textContent())?.includes("acabé en Sistemas")) break;
    const confirmar = page.getByRole("button", { name: /^Ya l/ });
    if (await dialogo.getByRole("list", { name: "Responder" }).isVisible()) await page.keyboard.press("1");
    else if (await confirmar.isVisible()) await confirmar.first().click();
    else await page.keyboard.press("Enter");
  }
  await page.keyboard.press("Enter");
  await expect(dialogo).toBeHidden();
  await mirar(page, 0, 0);
  await captura(page, "t0-escritorio.png");
  await page.evaluate(() => window.__planta7?.setVista?.("pizarron"));
  await captura(page, "t0-pizarron.png");
});

test("monitor: terminal con salida y app Tickets", async ({ page }) => {
  await abrir(page);
  await cerrarDialogos(page);
  await page.evaluate(() => window.__planta7?.setVista?.("monitor"));
  const input = page.getByLabel("Comando");
  for (const cmd of ["pwd", "ls -l", "cat LEEME.txt"]) {
    await input.fill(cmd);
    await input.press("Enter");
  }
  await expect(page.getByTestId("terminal")).toContainText("Para quien me reemplace");
  await captura(page, "monitor-terminal.png");
  await page.getByRole("tab", { name: /Tickets/ }).click();
  await captura(page, "monitor-tickets.png");
});

test("favor por teléfono (D-35): le dices a Don Chuy lo que te pidió", async ({ page }) => {
  test.setTimeout(120_000);
  await abrir(page);
  const dialogo = page.getByTestId("dialogo");
  const atender = async () => {
    while (await dialogo.isVisible()) {
      if (await dialogo.getByRole("list", { name: "Responder" }).isVisible()) await page.keyboard.press("1");
      else await page.keyboard.press("Enter");
    }
  };
  const responder = (m: string, o: string, v: string) =>
    page.evaluate(([m, o, v]) => window.__planta7?.responder?.(m, o, v), [m, o, v] as const);
  const teclear = async (linea: string) => {
    await atender();
    await page.evaluate(() => window.__planta7?.setVista?.("monitor"));
    const input = page.getByLabel("Comando");
    await input.fill(linea);
    await input.press("Enter");
    return (
      (await page.getByTestId("terminal").locator(".terminal-linea").last().textContent()) ?? ""
    ).trim();
  };
  await atender();
  await responder("t1-m01-donde-estoy", "responder-carpeta", "/home/tecnico");
  await responder("t1-m01-donde-estoy", "responder-tickets", await teclear("ls tickets | wc -l"));
  const folio = /T-(\d+)/.exec(await teclear("grep -r Karla tickets"))?.[1] ?? "";
  await teclear("cat LEEME.txt");
  await responder("t1-m02-el-leeme", "responder-folio", folio);
  await responder("t1-m02-el-leeme", "responder-firma", "R");
  await teclear("cd /srv/lineas/linea3");
  await responder(
    "t1-m03-moverse-por-la-planta",
    "responder-paros",
    await teclear("grep Paros estado.txt | cut -d: -f2"),
  );
  await teclear("history");
  await atender();
  await page.evaluate(() => window.__planta7?.setVista?.("telefono"));
  await expect(page.getByTestId("telefono")).toBeVisible();
  await page.keyboard.type("301");
  await page.keyboard.press("Enter");
  await expect(dialogo).toContainText("¿Qué pasó, joven?");
  await page.keyboard.press("1");
  await expect(dialogo.getByLabel(/Piezas de la Línea 1/)).toBeFocused();
  await captura(page, "telefono-favor.png");
});

test("llamada entrante y en tarjeta al cerrar T1-M1", async ({ page }) => {
  await abrir(page);
  await cerrarDialogos(page);
  await page.evaluate(() =>
    window.__planta7?.responder?.("t1-m01-donde-estoy", "responder-carpeta", "/home/tecnico"),
  );
  await page.evaluate(() => window.__planta7?.setVista?.("monitor"));
  const input = page.getByLabel("Comando");
  await input.fill("ls tickets | wc -l");
  await input.press("Enter");
  const ultima = page.getByTestId("terminal").locator(".terminal-linea").last();
  await expect(ultima).toHaveText(/^\d+$/);
  const n = (await ultima.textContent())?.trim() ?? "";
  await page.evaluate((v) => window.__planta7?.responder?.("t1-m01-donde-estoy", "responder-tickets", v), n);
  const dialogo = page.getByTestId("dialogo");
  // F4-04: primero suena; Enter contesta.
  await expect(dialogo).toHaveClass(/llamada-sonando/);
  await captura(page, "llamada-entrante.png");
  await page.keyboard.press("Enter");
  await expect(dialogo).not.toHaveClass(/llamada-sonando/);
  await captura(page, "llamada.png");
});
