# instructivo

**Crea y revisa las instrucciones que leen Claude Code, Codex y OpenCode, con preguntas simples y en español.**

![demo de instructivo](docs/demo.gif)

Cada vez que abres un agente de código en una carpeta, lo primero que hace es buscar un archivo de instrucciones:

| Agente | Archivo que lee |
|---|---|
| Codex | `AGENTS.md` |
| OpenCode | `AGENTS.md` |
| Claude Code | `CLAUDE.md` |

Ahí le dices en qué idioma hablarte, cómo se prueba tu proyecto y qué no debe tocar nunca. Sin ese archivo, el agente adivina todo de nuevo en cada conversación.

`instructivo` lo escribe por ti con 8 preguntas, mira tu carpeta para proponer las respuestas y deja `CLAUDE.md` apuntando a `AGENTS.md`, así los tres agentes leen lo mismo. También revisa los que ya tienes y encuentra los errores típicos de quien empieza: claves pegadas en el archivo, reglas vagas como "usa buenas prácticas", rutas que ya no existen o la falta de un comando para probar.

## Instalar

Necesitas [Node.js](https://nodejs.org) 20 o más nuevo. Si instalaste Claude Code, Codex u OpenCode con `npm`, ya lo tienes.

```bash
npx github:victorbarrera1/instructivo crear
```

O instálalo para usarlo siempre:

```bash
npm install -g github:victorbarrera1/instructivo
```

## Uso

Abre la terminal en la carpeta de tu proyecto y escribe:

```bash
instructivo crear                     # 8 preguntas y escribe AGENTS.md y CLAUDE.md
instructivo revisar                   # revisa los que ya tienes
instructivo plantillas                # plantillas comentadas para copiar
instructivo plantilla pagina-web      # muestra una, con explicaciones
instructivo plantilla app-node --escribir --sin-comentarios
```

Si ya tienes un `AGENTS.md`, `crear` no lo pisa: escribe `AGENTS.nuevo.md` para que compares. Usa `--forzar` para reemplazarlo.

### Qué preguntas hace

1. Cómo se llama el proyecto (propone el nombre de la carpeta o de `package.json`).
2. Qué es, en una oración.
3. Quién lo usa.
4. Cómo se prueba (propone `npm test`, `python -m pytest` o abrir `index.html`, según lo que encuentre).
5. Cómo se ejecuta.
6. Qué no debe hacer nunca.
7. En qué idioma te responde.
8. Cuánto sabes de programación: si recién empiezas, le pide al agente que te explique cada paso en palabras simples.

### Qué revisa

| Revisión | Por qué importa |
|---|---|
| Claves, tokens y contraseñas | El archivo se sube con tu código. Es un error grave: sale con código 1. |
| Comando para probar | Sin él, el agente no puede comprobar su trabajo. |
| Reglas de qué no hacer | Evitan sorpresas como archivos borrados o librerías instaladas sin avisar. |
| Reglas vagas | "Código limpio" no cambia nada. "Corre `npm test` antes de terminar" sí. |
| Rutas que no existen | El agente las busca y se confunde. |
| Largo | El agente lee el archivo completo en cada conversación. |
| CLAUDE.md y AGENTS.md separados | Con el tiempo se contradicen. |

`instructivo revisar` sale con código 1 si encuentra un error, así puedes usarlo en un hook o en CI.

## Plantillas

En [`plantillas/`](plantillas) hay ejemplos comentados línea por línea para una página web, un script de Python, una app de Node y una carpeta vacía. Los comentarios `<!-- -->` explican por qué existe cada parte. Puedes dejarlos o sacarlos con `--sin-comentarios`.

## Sin internet y sin IA

`instructivo` no se conecta a nada. Lee tu carpeta y escribe dos archivos de texto.

## Proyectos hermanos

Forma parte de una serie para aprender a desarrollar con agentes desde cero:

- [arranca](https://github.com/victorbarrera1/arranca): tutorial interactivo de chatbot a agente de código.
- [retoagente](https://github.com/victorbarrera1/retoagente): retos guiados con corrección automática.
- [directo](https://github.com/victorbarrera1/directo): convierte un pedido vago en uno directo.
- [quehizo](https://github.com/victorbarrera1/quehizo): mira qué cambió el agente y vuelve atrás sin saber git.

## Contribuir

Lee [CONTRIBUTING.md](CONTRIBUTING.md). Lo más útil: plantillas para otros tipos de proyecto y errores reales que `revisar` no detecta.

## Licencia

[MIT](LICENSE)
