import { test as base, expect } from '@playwright/test';

export async function intervenir(page, motivo) {
  if (page.isClosed()) return;
  console.log(`\nControl manual: ${motivo}\nCompletá la página y pulsá Resume en Playwright Inspector para terminar o continuar.\n`);
  await page.bringToFront();
  await page.pause();
}

export async function revisarObligatorios(page) {
  const invalidos = page.locator('input:invalid:visible, select:invalid:visible, textarea:invalid:visible, [aria-invalid="true"]:visible');
  const mensajes = page.getByText(/^(este campo es obligatorio|campo obligatorio|campo requerido|este campo es requerido|required field|this field is required)[.!]?$/i);
  if (await invalidos.count() || await mensajes.first().isVisible()) {
    await intervenir(page, 'Hay campos obligatorios o valores inválidos. Corregilos antes de continuar.');
    return true;
  }
  return false;
}

export const test = base.extend({
  controlManual: [async ({ page }, use, info) => {
    await use();
    if (info.status !== info.expectedStatus && !page.isClosed()) {
      await intervenir(page, 'La automatización falló. Podés completar y enviar el formulario manualmente.');
    }
  }, { auto: true, timeout: 0 }],
});
export { expect };
