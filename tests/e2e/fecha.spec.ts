import { expect, test } from "@playwright/test";
import type {} from "../../src/test-hooks.js";

/** Pantalla negra con la fecha al empezar el turno (F4-20). */

test("fecha (F4-20): al empezar la partida sale la fecha del turno en negro y luego los diálogos", async ({
  page,
}) => {
  await page.goto("/?test=1&menu=1");
  await page.waitForFunction(() => window.__planta7?.ready === true);
  const menu = page.getByTestId("menu");
  await menu.getByRole("button", { name: "Primer día de trabajo" }).click();
  await page.getByLabel("¿Cómo te llamas? (o un apodo)").fill("Luz");
  await menu.getByRole("button", { name: "Empezar mi turno" }).click();
  const fecha = page.getByTestId("pantalla-fecha");
  await expect(fecha).toBeVisible();
  await expect(fecha).toHaveText(/^(Martes 27|Miércoles 28) de octubre$/);
  // Mientras está la fecha no hay diálogos; un clic la quita.
  await expect(page.getByTestId("dialogo")).toBeHidden();
  await fecha.click();
  await expect(fecha).toBeHidden();
});

test("fecha (F4-20): se quita sola y con Enter", async ({ page }) => {
  await page.goto("/?test=1");
  await page.waitForFunction(() => window.__planta7?.ready === true);
  await page.evaluate(() => window.__planta7?.entrar?.());
  await page.evaluate(() => window.__planta7?.fecha?.("Miércoles 28 de octubre"));
  const fecha = page.getByTestId("pantalla-fecha");
  await expect(fecha).toHaveText("Miércoles 28 de octubre");
  await expect(fecha).toBeHidden({ timeout: 6_000 });
  await page.evaluate(() => window.__planta7?.fecha?.("Jueves 29 de octubre"));
  await expect(fecha).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(fecha).toBeHidden();
});
