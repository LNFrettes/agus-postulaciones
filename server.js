import http from 'node:http';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const cli = path.join(root, 'node_modules/@playwright/test/cli.js');
let running = false;
const list = async (folder) => (await readdir(path.join(root, folder), { withFileTypes: true }))
  .filter((entry) => entry.isFile()).map((entry) => entry.name);

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost:3000');
  const json = (status, data) => {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
  };
  try {
    if (req.method === 'GET' && url.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(await readFile(path.join(root, 'index.html')));
    }
    if (req.method === 'GET' && url.pathname === '/options') {
      return json(200, { tests: (await list('tests')).filter(name => /\.spec\.[cm]?[jt]s$/.test(name)), files: await list('archivos') });
    }
    if (req.method === 'POST' && url.pathname === '/upload') {
      const name = path.basename(url.searchParams.get('name') || '');
      if (!name || name.startsWith('.')) return json(400, { error: 'Nombre inválido' });
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 25 * 1024 * 1024) return json(413, { error: 'Máximo 25 MB' });
        chunks.push(chunk);
      }
      // No reemplazar archivos existentes.
      await writeFile(path.join(root, 'archivos', name), Buffer.concat(chunks), { flag: 'wx' });
      return json(200, { name });
    }
    if (req.method === 'POST' && url.pathname === '/run') {
      if (running) return json(409, { error: 'Ya hay una ejecución en curso' });
      let body = '';
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 10000) return json(413, { error: 'Solicitud demasiado grande' });
      }
      const input = JSON.parse(body);
      if (!(await list('tests')).includes(input.test) || !(await list('archivos')).includes(input.file)) {
        return json(400, { error: 'Elegí un test y un archivo existentes' });
      }
      if (input.url && !['http:', 'https:'].includes(new URL(input.url).protocol)) {
        return json(400, { error: 'La URL debe empezar con http:// o https://' });
      }
      const args = input.action === 'codegen'
        ? [`tests/grabacion-${Date.now()}.spec.js`, ...(input.url ? [input.url] : [])]
        : ['test', `tests/${input.test.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, '--headed', '--workers=1'];
      running = true;
      const command = input.action === 'codegen' ? path.join(root, 'scripts/codegen.js') : cli;
      const child = spawn(process.execPath, [command, ...args], {
        cwd: root,
        env: { ...process.env, BASE_URL: input.url || '', FILE_TO_UPLOAD: path.join(root, 'archivos', input.file) },
      });
      let output = '';
      child.stdout.on('data', data => { output = (output + data).slice(-100000); });
      child.stderr.on('data', data => { output = (output + data).slice(-100000); });
      child.on('error', error => { running = false; json(500, { error: error.message }); });
      child.on('close', code => {
        running = false;
        if (!res.writableEnded) json(200, { code, output });
      });
      return;
    }
    json(404, { error: 'No encontrado' });
  } catch (error) {
    json(400, { error: error.code === 'EEXIST' ? 'Ya existe un archivo con ese nombre' : error.message });
  }
}).listen(3000, '127.0.0.1', () => console.log('Abrí http://localhost:3000'));
