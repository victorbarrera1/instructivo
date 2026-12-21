"""Genera docs/demo.gif ejecutando comandos reales de instructivo.

Uso:  pip install pillow && python scripts/demo_gif.py
"""

import json
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from gif import grabar  # noqa: E402

RAIZ = Path(__file__).resolve().parent.parent
BIN = ["node", str(RAIZ / "bin" / "instructivo.js")]

CLAUDE_VIEJO = """# Tienda

Usa buenas prácticas y escribe código limpio.
El código está en `src/app/main.js`.
"""

RESPUESTAS = "\n".join(
    [
        "",
        "Tienda online de ropa usada",
        "mis clientas, desde el celular",
        "",
        "",
        "no cambies los precios; no uses servicios pagados",
        "",
        "1",
    ]
)

if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as tmp:
        tienda = Path(tmp) / "tienda"
        (tienda / "src").mkdir(parents=True)
        (tienda / "package.json").write_text(
            json.dumps({"name": "tienda", "scripts": {"test": "vitest", "dev": "vite"}}), encoding="utf-8"
        )
        (tienda / "CLAUDE.md").write_text(CLAUDE_VIEJO, encoding="utf-8")
        escenas = [
            {"cmd": "instructivo revisar", "argv": [*BIN, "revisar"], "cwd": tienda, "pausa": 5000},
            {
                "cmd": "instructivo crear --forzar",
                "argv": [*BIN, "crear", "--forzar"],
                "cwd": tienda,
                "input": RESPUESTAS,
                "pausa": 4500,
            },
            {"cmd": "cat AGENTS.md", "argv": ["cat", "AGENTS.md"], "cwd": tienda, "pausa": 5000},
            {"cmd": "instructivo revisar", "argv": [*BIN, "revisar"], "cwd": tienda, "pausa": 3500},
        ]
        grabar(escenas, RAIZ / "docs" / "demo.gif", titulo="instructivo")
