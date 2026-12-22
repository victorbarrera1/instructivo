# Registro de cambios

Todos los cambios importantes de este proyecto se anotan aquí. El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [versionado semántico](https://semver.org/lang/es/).

## [Sin publicar]

## [0.1.1] - 2026-12-22

### Corregido

- Al cortar la salida (por ejemplo con `| head`) ya no aparece un error EPIPE.

## [0.1.0] - 2026-12-21

### Agregado

- `instructivo crear`: 8 preguntas simples que escriben `AGENTS.md` y un `CLAUDE.md` que lo importa, con respuestas propuestas a partir de la carpeta (Node, Python o página web).
- `instructivo revisar`: busca claves y tokens, reglas vagas, falta de comandos y de límites, rutas que no existen, archivos muy largos y `CLAUDE.md` y `AGENTS.md` que no se hablan.
- Cuatro plantillas comentadas: página web, script de Python, app de Node y carpeta vacía.
- No pisa archivos existentes salvo con `--forzar`.

[Sin publicar]: https://github.com/victorbarrera1/instructivo/compare/v0.1.1...HEAD
[0.1.1]: https://github.com/victorbarrera1/instructivo/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/victorbarrera1/instructivo/releases/tag/v0.1.0
