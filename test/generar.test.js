import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generarAgents, generarClaude, REGLAS_BASE } from '../src/generar.js';

test('AGENTS.md tiene título, secciones y reglas base', () => {
  const t = generarAgents({ nombre: 'Tienda', que: 'Una tienda online', probar: 'npm test', ejecutar: 'npm run dev' });
  assert.match(t, /^# Tienda\n/);
  for (const seccion of ['## Cómo trabajar conmigo', '## Comandos', '## Reglas']) assert.ok(t.includes(seccion), seccion);
  assert.ok(t.includes('- Probar: `npm test`'));
  assert.ok(t.includes('corre `npm test` y dime si pasó'));
  for (const regla of REGLAS_BASE) assert.ok(t.includes(regla));
});

test('el nivel principiante pide explicaciones simples', () => {
  assert.match(generarAgents({ nivel: 0 }), /Soy principiante/);
  assert.doesNotMatch(generarAgents({ nivel: 2 }), /Soy principiante/);
});

test('sin comandos deja una nota en vez de inventar', () => {
  const t = generarAgents({ nombre: 'X' });
  assert.match(t, /todavía no hay pruebas/);
  assert.doesNotMatch(t, /Después de cada cambio/);
});

test('las reglas extra se separan por punto y coma y empiezan con mayúscula', () => {
  const t = generarAgents({ nunca: 'no cambies los precios; no uses frameworks' });
  assert.ok(t.includes('- No cambies los precios.'));
  assert.ok(t.includes('- No uses frameworks.'));
});

test('una prueba manual se escribe como instrucción, no como comando', () => {
  const t = generarAgents({ probar: 'abrir index.html en el navegador' });
  assert.ok(t.includes('- Probar: abrir index.html en el navegador'));
  assert.ok(t.includes('compruébalo así: abrir index.html en el navegador.'));
});

test('lista las carpetas con su descripción', () => {
  const t = generarAgents({ carpetas: [{ nombre: 'src', descripcion: 'código fuente' }, { nombre: 'otra', descripcion: '' }] });
  assert.ok(t.includes('- `src/`: código fuente'));
  assert.ok(t.includes('- `otra/`\n'));
});

test('CLAUDE.md importa AGENTS.md', () => {
  assert.match(generarClaude(), /^@AGENTS\.md$/m);
});
