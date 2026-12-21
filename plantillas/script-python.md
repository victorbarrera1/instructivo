<!-- plantilla: script de Python que se corre en la terminal -->
# Ordenador de descargas

<!-- Qué hace y para quién, en una oración. -->
Script que ordena mi carpeta Descargas en subcarpetas por tipo de archivo. Lo uso yo, una vez por semana.

## Cómo trabajar conmigo

- Respóndeme en español.
- Antes de un cambio grande, muéstrame un plan corto y espera mi OK.
- Al terminar, dime cómo lo probaste.

## Comandos

<!-- Escribe los comandos exactos entre comillas invertidas (`). El agente los copia tal cual. -->
- Ejecutar sin mover nada: `python ordenar.py --prueba`
- Ejecutar de verdad: `python ordenar.py`
- Probar: `python -m pytest`

## Dónde está cada cosa

- `ordenar.py`: el script.
- `tests/`: pruebas automáticas.

## Reglas

<!-- Cuando un programa toca tus archivos, las reglas de seguridad son lo más importante. -->
- Nunca borres archivos: solo muévelos.
- Todo cambio debe funcionar primero con `--prueba`, que solo muestra lo que haría.
- Usa solo la biblioteca estándar de Python, sin instalar paquetes.
- Después de cada cambio, corre `python -m pytest` y dime si pasó.
