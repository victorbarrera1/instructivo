// Escribe el contenido de AGENTS.md y CLAUDE.md a partir de las respuestas.

export const NIVELES = ['Nada, estoy empezando', 'Algo, he hecho cosas simples', 'Bastante, programo seguido'];

const COMO_TRABAJAR = [
  [
    'Soy principiante. Antes de cada cambio, explícame en palabras simples qué vas a hacer; después, qué hiciste y cómo lo probaste.',
    'Si usas una palabra técnica, explícala en una línea la primera vez.',
    'Antes de un cambio grande, muéstrame un plan corto y espera mi OK.',
    'Haz un cambio a la vez. Si algo no está claro, pregúntame en vez de adivinar.',
  ],
  [
    'Antes de un cambio grande, muéstrame un plan corto y espera mi OK.',
    'Al terminar, dime qué archivos cambiaste y cómo lo probaste.',
    'Si algo no está claro, pregúntame en vez de adivinar.',
  ],
  ['Si hay varias formas razonables de hacer algo, elige la más simple y dime por qué en una línea.', 'Al terminar, resume los archivos que cambiaste.'],
];

export const REGLAS_BASE = [
  'No borres archivos ni carpetas sin preguntarme antes.',
  'No instales dependencias nuevas sin decirme cuál y por qué.',
  'Nunca escribas claves, contraseñas ni tokens en el código. Usa un archivo `.env` que no se sube al repositorio.',
];

const limpiar = (s) => String(s || '').trim();

export function generarAgents(datos) {
  const r = {
    nombre: limpiar(datos.nombre) || 'Mi proyecto',
    que: limpiar(datos.que),
    para: limpiar(datos.para),
    probar: limpiar(datos.probar),
    ejecutar: limpiar(datos.ejecutar),
    nunca: limpiar(datos.nunca),
    idioma: limpiar(datos.idioma) || 'español',
    nivel: Math.min(2, Math.max(0, Number(datos.nivel) || 0)),
    carpetas: datos.carpetas || [],
  };
  const l = [];
  l.push(`# ${r.nombre}`, '');
  let intro = r.que ? r.que.replace(/\.?$/, '.') : 'Describe aquí en una oración qué es el proyecto.';
  if (r.para) intro += ` Lo usa: ${r.para.replace(/\.$/, '')}.`;
  l.push(intro, '');
  l.push('## Cómo trabajar conmigo', '');
  l.push(`- Respóndeme en ${r.idioma}.`);
  for (const linea of COMO_TRABAJAR[r.nivel]) l.push(`- ${linea}`);
  l.push('');
  l.push('## Comandos', '');
  const comando = (texto) => (/^(abrir|abre)\b/i.test(texto) ? texto : `\`${texto}\``);
  l.push(`- Probar: ${r.probar ? comando(r.probar) : 'todavía no hay pruebas. Si agregas código importante, propón una prueba.'}`);
  l.push(`- Ejecutar: ${r.ejecutar ? comando(r.ejecutar) : 'todavía no hay un comando. Si creas uno, agrégalo aquí.'}`);
  l.push('');
  if (r.carpetas.length) {
    l.push('## Dónde está cada cosa', '');
    for (const c of r.carpetas) l.push(`- \`${c.nombre}/\`${c.descripcion ? `: ${c.descripcion}` : ''}`);
    l.push('');
  }
  l.push('## Reglas', '');
  if (r.probar) {
    l.push(
      /^(abrir|abre)\b/i.test(r.probar)
        ? `- Después de cada cambio, compruébalo así: ${r.probar}.`
        : `- Después de cada cambio, corre ${comando(r.probar)} y dime si pasó.`,
    );
  }
  for (const regla of REGLAS_BASE) l.push(`- ${regla}`);
  for (const extra of r.nunca.split(/\s*[;\n]\s*/).filter(Boolean)) {
    const frase = extra.charAt(0).toUpperCase() + extra.slice(1);
    l.push(`- ${frase.replace(/\.?$/, '.')}`);
  }
  return `${l.join('\n')}\n`;
}

export function generarClaude() {
  return [
    '# Instrucciones del proyecto',
    '',
    'Las instrucciones están en AGENTS.md, para que Claude Code, Codex y OpenCode lean las mismas.',
    '',
    '@AGENTS.md',
    '',
  ].join('\n');
}
