// Revisa un AGENTS.md o CLAUDE.md y encuentra errores comunes de quien empieza.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const SECRETOS = [
  { patron: /\bsk-(ant-|proj-)?[A-Za-z0-9_-]{16,}/, que: 'una clave de API (empieza con sk-)' },
  { patron: /\bgh[pousr]_[A-Za-z0-9]{20,}/, que: 'un token de GitHub' },
  { patron: /\bAKIA[0-9A-Z]{16}\b/, que: 'una clave de AWS' },
  { patron: /\bAIza[0-9A-Za-z_-]{30,}/, que: 'una clave de Google' },
  { patron: /\bxox[bpas]-[A-Za-z0-9-]{10,}/, que: 'un token de Slack' },
  {
    patron: /\b(password|contraseña|contrasena|clave|api[_ -]?key|token|secret)\b\s*[:=]\s*["'`]?[^\s"'`]{6,}/i,
    que: 'una contraseña o clave escrita a mano',
  },
];

// [lo que se busca sin tildes, cómo se muestra]
const VAGAS = [
  ['codigo limpio', 'código limpio'],
  ['buenas practicas', 'buenas prácticas'],
  ['mejores practicas', 'mejores prácticas'],
  ['se cuidadoso', 'sé cuidadoso'],
  ['ten cuidado', 'ten cuidado'],
  ['haz lo mejor', 'haz lo mejor'],
  ['codigo de calidad', 'código de calidad'],
  ['sin errores', 'sin errores'],
  ['codigo profesional', 'código profesional'],
  ['escribe buen codigo', 'escribe buen código'],
  ['clean code', 'clean code'],
  ['best practices', 'best practices'],
];

const quitarTildes = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const RUTA = /`([\w.@/-]+\/[\w.@/-]*|[\w@-]+\.(js|ts|tsx|jsx|py|html|css|json|md|sh|yml|yaml|toml|txt|csv))`/g;

/**
 * Devuelve una lista de hallazgos: { nivel: 'error'|'aviso'|'ok', titulo, detalle }.
 * @param {string} ruta  archivo a revisar
 */
export function revisarArchivo(ruta) {
  const hallazgos = [];
  const agregar = (nivel, titulo, detalle = '') => hallazgos.push({ nivel, titulo, detalle });
  if (!existsSync(ruta)) {
    agregar('error', `No existe ${ruta}`, 'Créalo con: instructivo crear');
    return hallazgos;
  }
  const texto = readFileSync(ruta, 'utf8');
  const sinComentarios = texto.replace(/<!--[\s\S]*?-->/g, '');
  const plano = quitarTildes(sinComentarios.toLowerCase());
  const lineas = texto.split(/\r?\n/);

  if (!sinComentarios.trim()) {
    agregar('error', 'El archivo está vacío', 'El agente no tiene nada que leer. Créalo con: instructivo crear');
    return hallazgos;
  }

  const soloImporta =
    /^@AGENTS\.md\s*$/m.test(texto) && existsSync(join(dirname(ruta), 'AGENTS.md')) && lineas.length <= 15;

  const lineasConSecreto = new Set();
  for (const s of SECRETOS) {
    const i = lineas.findIndex((l, n) => !lineasConSecreto.has(n) && s.patron.test(l));
    if (i >= 0) {
      lineasConSecreto.add(i);
      agregar(
        'error',
        `Línea ${i + 1}: parece ${s.que}`,
        'Bórrala de aquí y cámbiala apenas puedas: este archivo se sube con tu código y el agente lo copia a todas partes.',
      );
    }
  }

  if (soloImporta) {
    agregar('ok', 'Importa AGENTS.md: las reglas se revisan ahí');
    return hallazgos;
  }

  if (lineas.length > 300 || texto.length > 25000) {
    agregar(
      'aviso',
      `Es largo (${lineas.length} líneas)`,
      'El agente lo lee completo en cada conversación. Deja lo importante y mueve el resto a otros documentos.',
    );
  } else {
    agregar('ok', `Largo razonable (${lineas.length} líneas)`);
  }

  const tieneComandos = /`[^`]*(npm|pnpm|yarn|bun|node|python|pytest|pip|uv|make|cargo|go |dotnet|php|ruby|java|gradle|mvn)[^`]*`/.test(
    sinComentarios,
  ) || /abr(e|ir) [^\n]*(\.html|navegador)/.test(plano);
  if (tieneComandos) agregar('ok', 'Dice cómo probar o ejecutar el proyecto');
  else
    agregar(
      'aviso',
      'No dice cómo probar ni ejecutar el proyecto',
      'Agrega una sección "Comandos" con el comando para probar (por ejemplo `npm test`). Sin eso, el agente no puede comprobar su trabajo.',
    );

  const vagas = VAGAS.filter(([buscar]) => plano.includes(buscar)).map(([, mostrar]) => mostrar);
  if (vagas.length) {
    agregar(
      'aviso',
      `Reglas vagas: ${vagas.map((v) => `"${v}"`).join(', ')}`,
      'El agente ya intenta hacerlo bien. Cambia cada una por algo comprobable, como "funciones de menos de 40 líneas" o "corre npm test antes de terminar".',
    );
  }

  const tieneLimites = /(^|\n)\s*[-*]?\s*(no |nunca |jamas |evita |sin )/.test(plano);
  if (tieneLimites) agregar('ok', 'Tiene límites claros (qué no hacer)');
  else
    agregar(
      'aviso',
      'No dice qué NO hacer',
      'Agrega reglas como "No borres archivos sin preguntarme" o "No instales dependencias sin avisar".',
    );

  const carpeta = dirname(ruta);
  const faltan = new Set();
  for (const m of sinComentarios.matchAll(RUTA)) {
    const ref = m[1].replace(/\/$/, '');
    if (/^(https?:|www\.|\.env|node_modules)/.test(ref) || ref.includes('*') || ref.startsWith('@')) continue;
    if (/^[\w-]+\.(md|txt)$/.test(ref) && ref.toUpperCase() === ref) continue;
    if (!existsSync(join(carpeta, ref))) faltan.add(ref);
  }
  if (faltan.size) {
    agregar(
      'aviso',
      `Menciona rutas que no existen: ${[...faltan].slice(0, 5).join(', ')}${faltan.size > 5 ? '…' : ''}`,
      'El agente las va a buscar y se va a confundir. Corrígelas o bórralas.',
    );
  }
  return hallazgos;
}

/** Revisa cómo conviven CLAUDE.md y AGENTS.md en una carpeta. */
export function revisarConvivencia(carpeta) {
  const hallazgos = [];
  const agents = join(carpeta, 'AGENTS.md');
  const claude = join(carpeta, 'CLAUDE.md');
  const hayAgents = existsSync(agents);
  const hayClaude = existsSync(claude);
  if (hayClaude && !hayAgents) {
    hallazgos.push({
      nivel: 'aviso',
      titulo: 'Tienes CLAUDE.md pero no AGENTS.md',
      detalle: 'Codex y OpenCode leen AGENTS.md. Mueve las instrucciones ahí y deja en CLAUDE.md solo la línea @AGENTS.md.',
    });
  }
  if (hayAgents && !hayClaude) {
    hallazgos.push({
      nivel: 'aviso',
      titulo: 'Tienes AGENTS.md pero no CLAUDE.md',
      detalle: 'Claude Code lee CLAUDE.md. Crea uno con la línea @AGENTS.md para que use las mismas instrucciones.',
    });
  }
  if (hayAgents && hayClaude) {
    const textoClaude = readFileSync(claude, 'utf8');
    if (/^@AGENTS\.md\s*$/m.test(textoClaude)) {
      hallazgos.push({ nivel: 'ok', titulo: 'CLAUDE.md importa AGENTS.md: los tres agentes leen lo mismo' });
    } else {
      hallazgos.push({
        nivel: 'aviso',
        titulo: 'CLAUDE.md y AGENTS.md tienen instrucciones separadas',
        detalle: 'Con el tiempo se contradicen. Deja todo en AGENTS.md y en CLAUDE.md escribe la línea @AGENTS.md.',
      });
    }
  }
  return hallazgos;
}
