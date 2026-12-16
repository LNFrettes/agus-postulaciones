import { test, expect } from '../scripts/control-manual.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// FILE_TO_UPLOAD permite usar un archivo externo sin copiarlo al proyecto.
const archivo = process.env.FILE_TO_UPLOAD
  ? path.resolve(process.env.FILE_TO_UPLOAD)
  : fileURLToPath(new URL('../archivos/ejemplo.txt', import.meta.url));

test('selecciona un archivo local para cargarlo en la página', async ({ page }) => {
  // Reemplazá esto por page.goto('https://tu-pagina.com') en tu automatización.
  if (process.env.BASE_URL) await page.goto(process.env.BASE_URL);
  else await page.setContent('<label>Adjuntar archivo<input type="file"></label>');
  const input = page.locator('input[type="file"]').first();
  await input.setInputFiles(archivo);

  const nombre = await input.evaluate(
    (input) => input.files[0].name,
  );
  expect(nombre).toBe(path.basename(archivo));
});
