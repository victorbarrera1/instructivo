import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BIN = fileURLToPath(new URL('../bin/instructivo.js', import.meta.url));

function correr(args, entrada = '') {
  const r = spawnSync(process.execPath, [BIN, ...args], {
    input: entrada,
    encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1' },
  });
  return { codigo: r.status, salida: r.stdout + r.stderr };
}

const carpeta = () => mkdtempSync(join(tmpdir(), 'instructivo-cli-'));

test('ayuda, versión y comando desconocido', () => {
  assert.equal(correr(['--ayuda']).codigo, 0);
  assert.equal(correr([]).codigo, 1);
  assert.match(correr(['--version']).salida, /^\d+\.\d+\.\d+/);
  assert.equal(correr(['volar']).codigo, 1);
});

test('crear escribe AGENTS.md y CLAUDE.md con las respuestas', () => {
  const c = carpeta();
  writeFileSync(join(c, 'package.json'), JSON.stringify({ name: 'tienda', scripts: { test: 'vitest' } }));
  const r = correr(['crear', '-C', c], '\nTienda de ropa\nmis clientes\n\n\nno toques los precios\n\n1\n');
  assert.equal(r.codigo, 0, r.salida);
  const agents = readFileSync(join(c, 'AGENTS.md'), 'utf8');
  assert.match(agents, /^# tienda/);
  assert.match(agents, /Probar: `npm test`/);
  assert.match(agents, /- No toques los precios\./);
  assert.match(readFileSync(join(c, 'CLAUDE.md'), 'utf8'), /@AGENTS\.md/);
});

test('crear no pisa un archivo que ya existe', () => {
  const c = carpeta();
  writeFileSync(join(c, 'AGENTS.md'), 'mío\n');
  const r = correr(['crear', '-C', c], '\n\n\n\n\n\n\n1\n');
  assert.equal(readFileSync(join(c, 'AGENTS.md'), 'utf8'), 'mío\n');
  assert.ok(existsSync(join(c, 'AGENTS.nuevo.md')));
  assert.match(r.salida, /no lo toqué/);
});

test('revisar sale con 1 si hay una clave y con 0 si está bien', () => {
  const malo = carpeta();
  writeFileSync(join(malo, 'AGENTS.md'), '# X\ntoken = ghp_abcdefghijklmnopqrstuvwxyz123456\n');
  assert.equal(correr(['revisar', '-C', malo]).codigo, 1);
  const bueno = carpeta();
  correr(['crear', '-C', bueno], '\n\n\nnpm test\n\n\n\n1\n');
  const r = correr(['revisar', '-C', bueno]);
  assert.equal(r.codigo, 0, r.salida);
  assert.match(r.salida, /Bien hecho/);
});

test('revisar sin archivos explica cómo crearlos', () => {
  const r = correr(['revisar', '-C', carpeta()]);
  assert.equal(r.codigo, 1);
  assert.match(r.salida, /instructivo crear/);
});

test('plantillas lista y plantilla escribe sin comentarios', () => {
  assert.match(correr(['plantillas']).salida, /pagina-web/);
  assert.match(correr(['plantilla', 'pagina-web']).salida, /<!--/);
  const c = carpeta();
  assert.equal(correr(['plantilla', 'script-python', '--escribir', '--sin-comentarios', '-C', c]).codigo, 0);
  const agents = readFileSync(join(c, 'AGENTS.md'), 'utf8');
  assert.doesNotMatch(agents, /<!--/);
  assert.equal(correr(['plantilla', 'nada']).codigo, 1);
});
