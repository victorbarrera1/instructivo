import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { generarAgents, generarClaude } from '../src/generar.js';
import { revisarArchivo, revisarConvivencia } from '../src/revisar.js';

function proyecto(archivos) {
  const c = mkdtempSync(join(tmpdir(), 'instructivo-'));
  for (const [ruta, texto] of Object.entries(archivos)) {
    mkdirSync(join(c, ruta, '..'), { recursive: true });
    writeFileSync(join(c, ruta), texto);
  }
  return c;
}

const niveles = (h) => h.map((x) => x.nivel);
const titulos = (h) => h.map((x) => x.titulo).join(' | ');

test('un AGENTS.md generado pasa la revisión sin avisos', () => {
  const c = proyecto({ 'AGENTS.md': generarAgents({ nombre: 'X', probar: 'npm test' }) });
  const h = revisarArchivo(join(c, 'AGENTS.md'));
  assert.deepEqual([...new Set(niveles(h))], ['ok'], titulos(h));
});

test('encuentra claves y dice la línea', () => {
  const c = proyecto({ 'AGENTS.md': '# X\n\n- Usa `npm test`\n- No borres nada\nOPENAI_KEY sk-proj-abcdefghijklmnopqrstuvwx\n' });
  const h = revisarArchivo(join(c, 'AGENTS.md'));
  const error = h.find((x) => x.nivel === 'error');
  assert.ok(error);
  assert.match(error.titulo, /Línea 5/);
});

test('una misma línea con clave da un solo error', () => {
  const c = proyecto({ 'AGENTS.md': '# X\napi_key = sk-ant-abcdefghijklmnopqrstuvwx\n' });
  assert.equal(revisarArchivo(join(c, 'AGENTS.md')).filter((x) => x.nivel === 'error').length, 1);
});

test('avisa reglas vagas, falta de comandos y de límites', () => {
  const c = proyecto({ 'AGENTS.md': '# X\n\nEscribe código limpio y usa buenas prácticas.\n' });
  const t = titulos(revisarArchivo(join(c, 'AGENTS.md')));
  assert.match(t, /código limpio/);
  assert.match(t, /buenas prácticas/);
  assert.match(t, /No dice cómo probar/);
  assert.match(t, /No dice qué NO hacer/);
});

test('avisa rutas que no existen y acepta las que sí', () => {
  const c = proyecto({
    'AGENTS.md': '# X\n- `npm test`\n- No borres nada\n- Código en `src/app.js` y `lib/viejo.js`\n',
    'src/app.js': '',
  });
  const t = titulos(revisarArchivo(join(c, 'AGENTS.md')));
  assert.match(t, /lib\/viejo\.js/);
  assert.doesNotMatch(t, /src\/app\.js/);
});

test('ignora lo que está dentro de comentarios', () => {
  const c = proyecto({ 'AGENTS.md': '# X\n<!-- usa buenas prácticas -->\n- `npm test`\n- No borres nada\n' });
  assert.doesNotMatch(titulos(revisarArchivo(join(c, 'AGENTS.md'))), /buenas/);
});

test('un archivo vacío o inexistente es un error', () => {
  const c = proyecto({ 'AGENTS.md': '<!-- nada -->\n' });
  assert.equal(revisarArchivo(join(c, 'AGENTS.md'))[0].nivel, 'error');
  assert.equal(revisarArchivo(join(c, 'NO.md'))[0].nivel, 'error');
});

test('un CLAUDE.md que solo importa AGENTS.md no recibe avisos', () => {
  const c = proyecto({ 'AGENTS.md': generarAgents({}), 'CLAUDE.md': generarClaude() });
  assert.deepEqual(niveles(revisarArchivo(join(c, 'CLAUDE.md'))), ['ok']);
});

test('revisa cómo conviven CLAUDE.md y AGENTS.md', () => {
  assert.match(titulos(revisarConvivencia(proyecto({ 'CLAUDE.md': '# X' }))), /no AGENTS\.md/);
  assert.match(titulos(revisarConvivencia(proyecto({ 'AGENTS.md': '# X' }))), /no CLAUDE\.md/);
  assert.match(
    titulos(revisarConvivencia(proyecto({ 'AGENTS.md': '# X', 'CLAUDE.md': '# Otra cosa' }))),
    /separadas/,
  );
  assert.deepEqual(niveles(revisarConvivencia(proyecto({ 'AGENTS.md': '# X', 'CLAUDE.md': generarClaude() }))), ['ok']);
});
