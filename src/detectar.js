// Mira la carpeta del proyecto y adivina cómo se prueba y cómo se ejecuta,
// para proponer respuestas en vez de pedirle a la persona que las sepa.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';

const CARPETAS_CONOCIDAS = {
  src: 'código fuente',
  lib: 'código fuente',
  app: 'código de la aplicación',
  test: 'pruebas',
  tests: 'pruebas',
  __tests__: 'pruebas',
  public: 'archivos que se publican tal cual (imágenes, íconos)',
  static: 'archivos que se publican tal cual',
  assets: 'imágenes, fuentes y otros recursos',
  docs: 'documentación',
  scripts: 'scripts de ayuda',
  components: 'componentes de la interfaz',
  pages: 'páginas',
  styles: 'estilos (CSS)',
  css: 'estilos (CSS)',
  js: 'código JavaScript',
  data: 'datos',
  img: 'imágenes',
  images: 'imágenes',
  imagenes: 'imágenes',
  fotos: 'fotos',
  datos: 'datos',
};

const IGNORADAS = new Set(['node_modules', '.git', 'dist', 'build', '.next', '.venv', 'venv', '__pycache__', 'coverage']);

function leerJson(ruta) {
  try {
    return JSON.parse(readFileSync(ruta, 'utf8'));
  } catch {
    return null;
  }
}

function gestorNode(carpeta) {
  if (existsSync(join(carpeta, 'pnpm-lock.yaml'))) return 'pnpm';
  if (existsSync(join(carpeta, 'yarn.lock'))) return 'yarn';
  if (existsSync(join(carpeta, 'bun.lockb')) || existsSync(join(carpeta, 'bun.lock'))) return 'bun';
  return 'npm';
}

export function detectar(carpeta) {
  const resultado = {
    nombre: basename(carpeta),
    tipo: 'vacio',
    probar: '',
    ejecutar: '',
    carpetas: [],
  };
  const pkg = leerJson(join(carpeta, 'package.json'));
  if (pkg) {
    const gestor = gestorNode(carpeta);
    const correr = (s) => (gestor === 'npm' ? (s === 'test' || s === 'start' ? `npm ${s}` : `npm run ${s}`) : `${gestor} ${s}`);
    const scripts = pkg.scripts || {};
    resultado.tipo = 'node';
    if (pkg.name) resultado.nombre = pkg.name;
    if (scripts.test && !/no test specified/.test(scripts.test)) resultado.probar = correr('test');
    for (const s of ['dev', 'start', 'serve', 'preview']) {
      if (scripts[s]) {
        resultado.ejecutar = correr(s);
        break;
      }
    }
  } else if (['pyproject.toml', 'requirements.txt', 'setup.py'].some((f) => existsSync(join(carpeta, f)))) {
    resultado.tipo = 'python';
    const tienePruebas = ['tests', 'test'].some((d) => existsSync(join(carpeta, d)));
    resultado.probar = tienePruebas ? 'python -m pytest' : '';
    const principal = ['main.py', 'app.py', 'manage.py'].find((f) => existsSync(join(carpeta, f)));
    if (principal) resultado.ejecutar = principal === 'manage.py' ? 'python manage.py runserver' : `python ${principal}`;
  } else if (existsSync(join(carpeta, 'index.html'))) {
    resultado.tipo = 'web';
    resultado.ejecutar = 'abrir index.html en el navegador';
    resultado.probar = 'abrir index.html en el navegador y revisar que la consola (F12) no muestre mensajes en rojo';
  }
  let entradas = [];
  try {
    entradas = readdirSync(carpeta);
  } catch {
    entradas = [];
  }
  for (const e of entradas.sort()) {
    if (e.startsWith('.') || IGNORADAS.has(e)) continue;
    try {
      if (statSync(join(carpeta, e)).isDirectory()) {
        resultado.carpetas.push({ nombre: e, descripcion: CARPETAS_CONOCIDAS[e] || '' });
      }
    } catch {
      // archivo que desapareció mientras leíamos: lo ignoramos
    }
  }
  return resultado;
}
