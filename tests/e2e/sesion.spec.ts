import { expect, type Page, test } from "@playwright/test";
import type {} from "../../src/test-hooks.js";

/** Inicio de sesión al empezar el turno (F4-18): consola de Debian 13 con tu usuario y tu contraseña. */

async function cerrarDialogos(page: Page) {
  const dialogo = page.getByTestId("dialogo");
  while (await dialogo.isVisible()) {
    if (await dialogo.getByRole("list", { name: "Responder" }).isVisible()) await page.keyboard.press("1");
    else await page.keyboard.press("Enter");
  }
}

async function alMonitor(page: Page) {
  await page.goto("/?test=1&login=1");
  await page.waitForFunction(() => window.__planta7?.ready === true);
  await cerrarDialogos(page);
  await page.evaluate(() => window.__planta7?.setVista?.("monitor"));
}

test("sesión (F4-18): login de Debian, usuario o contraseña mal → Login incorrect; bien → mensaje del día", async ({
  page,
}) => {
  await alMonitor(page);
  const terminal = page.getByTestId("terminal");
  await expect(terminal).toContainText("Debian GNU/Linux 13 srv-sistemas tty1");
  const usuario = page.getByLabel("Usuario");
  await expect(usuario).toBeFocused();

  // Usuario equivocado: pide la contraseña igual y luego dice Login incorrect.
  await usuario.pressSequentially("becario");
  await usuario.press("Enter");
  const contrasena = page.getByLabel("Contraseña");
  await expect(contrasena).toHaveAttribute("type", "password");
  await contrasena.pressSequentially("loquesea");
  await contrasena.press("Enter");
  await expect(terminal).toContainText("Login incorrect");
  await expect(terminal.locator(".glosa").last()).toContainText("primer nombre");

  // Contraseña equivocada.
  await page.getByLabel("Usuario").pressSequentially("tecnico");
  await page.getByLabel("Usuario").press("Enter");
  await page.getByLabel("Contraseña").pressSequentially("nopal00x");
  await page.getByLabel("Contraseña").press("Enter");
  await expect(terminal.locator(".glosa").last()).toContainText("La contraseña no coincide");
  // Lo que se teclea como contraseña nunca aparece en pantalla.
  await expect(terminal).not.toContainText("nopal00x");

  // Bien: usuario y la contraseña de la partida.
  const clave = await page.evaluate(() => window.__planta7?.credenciales?.().contrasena ?? "");
  expect(clave).toMatch(/^[a-z]+\d{2}$/);
  await page.getByLabel("Usuario").pressSequentially("tecnico");
  await page.getByLabel("Usuario").press("Enter");
  await page.getByLabel("Contraseña").pressSequentially(clave);
  await page.getByLabel("Contraseña").press("Enter");
  await expect(terminal).toContainText("Debian GNU/Linux comes with ABSOLUTELY NO WARRANTY");
  const comando = page.getByLabel("Comando");
  await expect(comando).toBeFocused();
  await expect(terminal.locator(".terminal-entrada")).toContainText("tecnico@srv-sistemas:~$");
  await comando.pressSequentially("pwd");
  await comando.press("Enter");
  await expect(terminal).toContainText("/home/tecnico");
  expect(await page.evaluate(() => window.__planta7?.partida?.().flags ?? [])).toContain("inicio_sesion");
});

test("sesión (F4-18): pegar la contraseña está bloqueado", async ({ page }) => {
  await alMonitor(page);
  await page.getByLabel("Usuario").pressSequentially("tecnico");
  await page.getByLabel("Usuario").press("Enter");
  await page.getByLabel("Contraseña").dispatchEvent("paste");
  await expect(page.getByTestId("pensamiento")).toContainText("Mejor lo escribo yo");
});
