import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Codegen genera literales de texto o listas de nombres para los archivos.
export function adaptarArchivos(source) {
  const literal = String.raw`(?:'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")`;
  const argument = `${literal}|\\[\\s*(?:${literal}\\s*,?\\s*)*\\]`;
  const calls = new RegExp(`\\.(setInputFiles|setFiles)\\((${argument})(?=\\s*[,\\)])`, 'g');
  const adapted = source.replace(calls, '.$1(archivoLocal($2)');
  return adapted === source ? source : `import { archivoLocal } from '../scripts/archivo-local.js';\n${adapted}`;
}

export function adaptarControlManual(source) {
  return source.replace(/from (['"])@playwright\/test\1/g, "from '../scripts/control-manual.js'");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const [output = 'tests/grabacion.spec.js', ...args] = process.argv.slice(2);
  const result = spawnSync(process.execPath, [
    path.join(root, 'node_modules/@playwright/test/cli.js'), 'codegen',
    '--target=playwright-test', `--output=${output}`, ...args,
  ], { cwd: root, stdio: 'inherit' });
  if (result.status === 0) {
    const target = path.resolve(root, output);
    writeFileSync(target, adaptarControlManual(adaptarArchivos(readFileSync(target, 'utf8'))));
    console.log('Grabación lista: los archivos usan la selección del front.');
  }
  if (result.error) console.error(result.error.message);
  process.exitCode = result.status ?? 1;
}
