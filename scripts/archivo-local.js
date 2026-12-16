import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const carpeta = fileURLToPath(new URL('../archivos/', import.meta.url));

export function archivoLocal(grabado) {
  if (process.env.FILE_TO_UPLOAD) return path.resolve(process.env.FILE_TO_UPLOAD);
  if (Array.isArray(grabado)) return grabado.map(archivoLocal);
  const local = path.join(carpeta, path.basename(grabado));
  return existsSync(local) ? local : path.resolve(grabado);
}
