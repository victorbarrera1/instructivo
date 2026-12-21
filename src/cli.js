import { existsSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { detectar } from './detectar.js';
import { generarAgents, generarClaude, NIVELES } from './generar.js';
import { leerPlantilla, listarPlantillas } from './plantillas.js';
import { revisarArchivo, revisarConvivencia } from './revisar.js';
import { c, elegir, escribir, preguntar } from './terminal.js';

export const VERSION = '0.0.0';

const AYUDA = `instructivo: crea y revisa las instrucciones que leen los agentes de código.

  AGENTS.md  lo leen Codex y OpenCode
  CLAUDE.md  lo lee Claude Code (instructivo lo hace apuntar a AGENTS.md)

Uso:
  instructivo crear                 te hace preguntas simples y escribe los dos archivos
  instructivo revisar [archivo]     busca errores comunes (por defecto AGENTS.md y CLAUDE.md)
  instructivo plantillas            lista plantillas comentadas
  instructivo plantilla NOMBRE      muestra una plantilla comentada
  instructivo plantilla NOMBRE --escribir [--sin-comentarios]
                                    la guarda como AGENTS.md (y CLAUDE.md)

Opciones:
  -C, --carpeta RUTA   trabaja en otra carpeta (por defecto, la actual)
  --forzar             reemplaza AGENTS.md y CLAUDE.md si ya existen
  -h, --ayuda          muestra esta ayuda
  -v, --version        muestra la versión`;

const EXPLICACIONES = [
  ['Cómo trabajar conmigo', 'cómo quieres que te hable y cuándo debe preguntarte antes de actuar.'],
  ['Comandos', 'cómo el agente comprueba que su trabajo funciona. Es la sección más importante.'],
  ['Dónde está cada cosa', 'evita que cree carpetas nuevas o busque en el lugar equivocado.'],
  ['Reglas', 'lo que nunca debe hacer. Cada regla, algo que se pueda comprobar.'],
];

function escribirSiSePuede(ruta, contenido, forzar) {
  if (existsSync(ruta) && !forzar) {
    const alternativa = ruta.replace(/\.md$/, '.nuevo.md');
    writeFileSync(alternativa, contenido, 'utf8');
    escribir(`  ${c.amarillo('!')} ${ruta} ya existía: no lo toqué. Escribí ${alternativa} para que compares.`);
    return alternativa;
  }
  writeFileSync(ruta, contenido, 'utf8');
  escribir(`  ${c.verde('✓')} Escribí ${ruta}`);
  return ruta;
}

async function crear(carpeta, opciones) {
  const d = detectar(carpeta);
  const tipos = { node: 'un proyecto de Node', python: 'un proyecto de Python', web: 'una página web', vacio: 'una carpeta sin código todavía' };
  escribir(c.negrita('Vamos a escribir las instrucciones para tu agente.'));
  escribir(c.tenue(`Miré la carpeta: parece ${tipos[d.tipo]}. Enter acepta lo que está entre paréntesis.`));
  escribir('');
  const datos = { carpetas: d.carpetas };
  datos.nombre = await preguntar('¿Cómo se llama el proyecto?', { porDefecto: d.nombre });
  datos.que = await preguntar('¿Qué es, en una oración?');
  datos.para = await preguntar('¿Quién lo usa?');
  datos.probar = await preguntar('¿Cómo se prueba que funciona?', { porDefecto: d.probar || 'no sé todavía' });
  if (datos.probar === 'no sé todavía') datos.probar = '';
  datos.ejecutar = await preguntar('¿Cómo se ejecuta?', { porDefecto: d.ejecutar || 'no sé todavía' });
  if (datos.ejecutar === 'no sé todavía') datos.ejecutar = '';
  datos.nunca = await preguntar('¿Algo más que nunca deba hacer? (separa con ;)');
  datos.idioma = await preguntar('¿En qué idioma te responde?', { porDefecto: 'español' });
  datos.nivel = await elegir('¿Cuánto sabes de programación?', NIVELES);

  escribir('');
  escribirSiSePuede(join(carpeta, 'AGENTS.md'), generarAgents(datos), opciones.forzar);
  escribirSiSePuede(join(carpeta, 'CLAUDE.md'), generarClaude(), opciones.forzar);
  escribir('');
  escribir(c.negrita('Qué hace cada sección:'));
  for (const [titulo, texto] of EXPLICACIONES) escribir(`  ${c.cian(titulo)}: ${texto}`);
  escribir('');
  escribir(c.tenue('Ábrelo y corrígelo cuando quieras: es tuyo. Después revisa con: instructivo revisar'));
  return 0;
}

function mostrarHallazgos(titulo, hallazgos) {
  escribir(c.negrita(titulo));
  const iconos = { ok: c.verde('✓'), aviso: c.amarillo('!'), error: c.rojo('✗') };
  for (const h of hallazgos) {
    escribir(`  ${iconos[h.nivel]} ${h.titulo}`);
    if (h.detalle) escribir(c.tenue(`      ${h.detalle}`));
  }
}

function revisar(carpeta, archivo) {
  const rutas = archivo
    ? [resolve(carpeta, archivo)]
    : ['AGENTS.md', 'CLAUDE.md'].map((f) => join(carpeta, f)).filter((f) => existsSync(f));
  if (!rutas.length) {
    escribir(c.rojo('No encontré AGENTS.md ni CLAUDE.md en esta carpeta.'));
    escribir('Créalos con: instructivo crear');
    return 1;
  }
  let errores = 0;
  let avisos = 0;
  for (const ruta of rutas) {
    const hallazgos = revisarArchivo(ruta);
    mostrarHallazgos(ruta.replace(`${carpeta}/`, '').replace(`${carpeta}\\`, ''), hallazgos);
    errores += hallazgos.filter((h) => h.nivel === 'error').length;
    avisos += hallazgos.filter((h) => h.nivel === 'aviso').length;
    escribir('');
  }
  if (!archivo) {
    const convivencia = revisarConvivencia(carpeta);
    if (convivencia.length) {
      mostrarHallazgos('Entre los dos archivos', convivencia);
      avisos += convivencia.filter((h) => h.nivel === 'aviso').length;
      escribir('');
    }
  }
  const resumen = `${errores} ${errores === 1 ? 'error' : 'errores'}, ${avisos} ${avisos === 1 ? 'aviso' : 'avisos'}`;
  escribir(errores ? c.rojo(resumen) : avisos ? c.amarillo(resumen) : c.verde(`${resumen}. Bien hecho.`));
  return errores ? 1 : 0;
}

function plantilla(carpeta, nombre, opciones) {
  if (!nombre) {
    escribir(c.rojo('Falta el nombre. Mira la lista con: instructivo plantillas'));
    return 1;
  }
  const texto = leerPlantilla(nombre, { comentarios: !opciones.sinComentarios });
  if (texto === null) {
    escribir(c.rojo(`No existe la plantilla "${nombre}". Mira la lista con: instructivo plantillas`));
    return 1;
  }
  if (!opciones.escribirArchivo) {
    escribir(texto);
    return 0;
  }
  escribirSiSePuede(join(carpeta, 'AGENTS.md'), texto, opciones.forzar);
  escribirSiSePuede(join(carpeta, 'CLAUDE.md'), generarClaude(), opciones.forzar);
  escribir(c.tenue('Cambia los ejemplos por los datos de tu proyecto.'));
  return 0;
}

export function leerArgumentos(argv) {
  const o = { resto: [], carpeta: process.cwd() };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '-C' || a === '--carpeta') o.carpeta = resolve(argv[++i]);
    else if (a === '--escribir') o.escribirArchivo = true;
    else if (a === '--sin-comentarios') o.sinComentarios = true;
    else if (a === '--forzar') o.forzar = true;
    else if (a === '-h' || a === '--ayuda' || a === '--help') o.ayuda = true;
    else if (a === '-v' || a === '--version') o.version = true;
    else o.resto.push(a);
  }
  return o;
}

export async function main(argv) {
  const o = leerArgumentos(argv);
  if (o.version) {
    escribir(VERSION);
    return 0;
  }
  const [comando, argumento] = o.resto;
  if (o.ayuda || !comando) {
    escribir(AYUDA);
    return o.ayuda ? 0 : 1;
  }
  if (comando === 'crear') return crear(o.carpeta, o);
  if (comando === 'revisar') return revisar(o.carpeta, argumento);
  if (comando === 'plantillas') {
    escribir(c.negrita('Plantillas comentadas') + c.tenue('  (instructivo plantilla NOMBRE)'));
    for (const p of listarPlantillas()) escribir(`  ${c.cian(p.nombre.padEnd(16))} ${p.descripcion}`);
    return 0;
  }
  if (comando === 'plantilla') return plantilla(o.carpeta, argumento, o);
  escribir(c.rojo(`No conozco el comando "${comando}".`));
  escribir(AYUDA);
  return 1;
}


