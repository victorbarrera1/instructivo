// Plantillas comentadas. Los comentarios <!-- --> explican cada parte y se
// pueden borrar: los agentes los leen, pero no cambian lo que hacen.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const CARPETA = fileURLToPath(new URL('../plantillas/', import.meta.url));

export function listarPlantillas() {
  return readdirSync(CARPETA)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const texto = readFileSync(CARPETA + f, 'utf8');
      const descripcion = (texto.match(/^<!-- plantilla: (.*?) -->/) || [])[1] || '';
      return { nombre: f.replace(/\.md$/, ''), descripcion };
    })
    .sort((a, b) => a.nombre.localeCompare(b.nombre));
}

export function leerPlantilla(nombre, { comentarios = true } = {}) {
  const existe = listarPlantillas().some((p) => p.nombre === nombre);
  if (!existe) return null;
  const texto = readFileSync(`${CARPETA}${nombre}.md`, 'utf8').replace(/^<!-- plantilla: .*? -->\n/, '');
  if (comentarios) return texto;
  return `${texto
    .replace(/<!--[\s\S]*?-->\n?/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()}\n`;
}
