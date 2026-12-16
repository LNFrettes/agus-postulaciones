import { expect } from '@playwright/test';

// Hiringroom usa React Select: se abre el control visible, no su input interno.
export async function seleccionar(page, id, texto, buscar = false, crear = false) {
  const input = page.locator(`input[id="${id}"]`);
  const campo = page.locator('.custom-hr-select-container:visible').filter({ has: input });
  if (!(await campo.isVisible())) return false;
  await campo.locator('.custom-hr-select__control').click();
  if (buscar) await campo.locator('input:not([type="hidden"]):not([readonly])').last().fill(texto);
  const escapado = texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const exacto = new RegExp(`^${crear ? '(?:Crear )?' : ''}${escapado}$`);
  await page.locator('.custom-hr-select__option:visible').filter({ hasText: exacto }).click();
  await expect(campo.locator('.custom-hr-select__single-value')).toHaveText(texto);
  return true;
}
