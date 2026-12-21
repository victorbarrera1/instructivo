import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { leerPlantilla, listarPlantillas } from '../src/plantillas.js';
import { revisarArchivo } from '../src/revisar.js';

test('hay al menos cuatro plantillas con descripción', () => {
  const lista = listarPlantillas();
  assert.ok(lista.length >= 4);
  for (const p of lista) assert.ok(p.descripcion, p.nombre);
});

test('sin comentarios no queda ningún <!-- -->', () => {
  for (const { nombre } of listarPlantillas()) {
    const t = leerPlantilla(nombre, { comentarios: false });
    assert.doesNotMatch(t, /<!--/, nombre);
    assert.match(t, /^# /, nombre);
  }
});

test('con comentarios cada plantilla explica algo', () => {
  for (const { nombre } of listarPlantillas()) assert.match(leerPlantilla(nombre), /<!--/, nombre);
});

test('una plantilla que no existe devuelve null', () => {
  assert.equal(leerPlantilla('no-existe'), null);
});

test('ninguna plantilla tiene errores ni reglas vagas', () => {
  // proyecto-vacio todavía no tiene comandos, a propósito.
  const sinComandos = new Set(['proyecto-vacio']);
  for (const { nombre } of listarPlantillas()) {
    const c = mkdtempSync(join(tmpdir(), 'plantilla-'));
    writeFileSync(join(c, 'AGENTS.md'), leerPlantilla(nombre));
    const h = revisarArchivo(join(c, 'AGENTS.md')).filter(
      (x) =>
        x.nivel === 'error' ||
        /vagas|No dice qué/.test(x.titulo) ||
        (/No dice cómo/.test(x.titulo) && !sinComandos.has(nombre)),
    );
    assert.deepEqual(h, [], nombre);
  }
});
