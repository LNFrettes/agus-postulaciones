import { expect } from '@playwright/test';

export async function completar(campo, valor) {
  if (!(await campo.isVisible())) return false;
  await campo.fill(valor);
  return true;
}

// Los inputs de Hiringroom están ocultos: se pulsa su etiqueta visible.
export async function marcar(campo, etiqueta) {
  if (!(await campo.count()) || !(await etiqueta.isVisible())) return false;
  if (!(await campo.isChecked())) await etiqueta.click();
  await expect(campo).toBeChecked();
  return true;
}
