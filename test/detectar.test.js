import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { detectar } from '../src/detectar.js';

const carpetaNueva = () => mkdtempSync(join(tmpdir(), 'instructivo-'));

test('una carpeta vacía no propone comandos', () => {
  const d = detectar(carpetaNueva());
  assert.equal(d.tipo, 'vacio');
  assert.equal(d.probar, '');
  assert.equal(d.ejecutar, '');
});

test('lee los scripts de package.json y el gestor de paquetes', () => {
  const c = carpetaNueva();
  writeFileSync(join(c, 'package.json'), JSON.stringify({ name: 'tienda', scripts: { test: 'vitest', dev: 'vite' } }));
  assert.deepEqual(
    [detectar(c).nombre, detectar(c).probar, detectar(c).ejecutar],
    ['tienda', 'npm test', 'npm run dev'],
  );
  writeFileSync(join(c, 'pnpm-lock.yaml'), '');
  assert.equal(detectar(c).probar, 'pnpm test');
});

test('ignora el test por defecto de npm init', () => {
  const c = carpetaNueva();
  writeFileSync(join(c, 'package.json'), JSON.stringify({ scripts: { test: 'echo "Error: no test specified" && exit 1' } }));
  assert.equal(detectar(c).probar, '');
});

test('reconoce un proyecto de Python con pruebas', () => {
  const c = carpetaNueva();
  writeFileSync(join(c, 'requirements.txt'), 'requests\n');
  writeFileSync(join(c, 'main.py'), 'print(1)\n');
  mkdirSync(join(c, 'tests'));
  const d = detectar(c);
  assert.equal(d.tipo, 'python');
  assert.equal(d.probar, 'python -m pytest');
  assert.equal(d.ejecutar, 'python main.py');
});

test('reconoce una página web y describe carpetas conocidas', () => {
  const c = carpetaNueva();
  writeFileSync(join(c, 'index.html'), '<h1>hola</h1>');
  mkdirSync(join(c, 'img'));
  mkdirSync(join(c, 'node_modules'));
  mkdirSync(join(c, 'otra'));
  const d = detectar(c);
  assert.equal(d.tipo, 'web');
  assert.match(d.ejecutar, /index\.html/);
  assert.deepEqual(d.carpetas, [
    { nombre: 'img', descripcion: 'imágenes' },
    { nombre: 'otra', descripcion: '' },
  ]);
});
