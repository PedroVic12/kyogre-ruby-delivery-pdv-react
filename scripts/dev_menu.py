#!/usr/bin/env python3
"""Rich menu used by run_dev.sh to select which frontend(s) to start."""

import sys

try:
    from rich.console import Console
    from rich.panel import Panel
    from rich.prompt import Prompt
except ImportError:
    print(
        "A dependência Rich não está instalada. Instale com: python3 -m pip install rich",
        file=sys.stderr,
    )
    raise SystemExit(1)


console = Console(stderr=True)
console.print(
    Panel(
        "[bold cyan]1[/] Kyogre PDV (Vite)\n"
        "[bold cyan]2[/] Bix Rio Site (Next.js)\n"
        "[bold cyan]3[/] Iniciar os dois",
        title="Ambiente de desenvolvimento",
        border_style="cyan",
    )
)
selection = Prompt.ask(
    "Escolha o que deseja iniciar",
    choices=["1", "2", "3"],
    default="3",
    console=console,
)
print(selection)
