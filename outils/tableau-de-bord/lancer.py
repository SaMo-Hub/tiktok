#!/usr/bin/env python3
"""Lance le serveur de la Régie (node server/index.ts) et le garde en vie.

Pourquoi un lanceur Python : macOS (TCC) interdit à un programme lancé par launchd de lire ~/Documents.
L'interpréteur Python de Xcode a l'Accès complet au disque ; `node`, lancé comme enfant (pas par exec),
hérite de ce droit. Même mécanisme que la production et la publication.

LaunchAgent : com.smoricet.regie.plist (KeepAlive : launchd relance le lanceur s'il s'arrête).
Journal : ~/.regie/regie.log (tronqué au démarrage au-delà de 5 Mo).
"""
import os
import signal
import subprocess
import sys
import time
from pathlib import Path

ICI = Path(__file__).resolve().parent
NODE = os.environ.get("REGIE_NODE", "/opt/homebrew/bin/node")
JOURNAL = Path.home() / ".regie" / "regie.log"


def main():
    JOURNAL.parent.mkdir(mode=0o700, exist_ok=True)
    if JOURNAL.exists() and JOURNAL.stat().st_size > 5 * 1024 * 1024:
        fin = JOURNAL.read_bytes()[-1024 * 1024:]
        JOURNAL.write_bytes(fin)
    with JOURNAL.open("ab") as sortie:
        sortie.write(f"\n--- {time.strftime('%Y-%m-%d %H:%M:%S')} lancement de la Régie ---\n".encode())
        sortie.flush()
        enfant = subprocess.Popen([NODE, str(ICI / "server" / "index.ts")], cwd=str(ICI),
                                  stdout=sortie, stderr=subprocess.STDOUT)

        def relayer(signum, _frame):
            enfant.send_signal(signum)

        for s in (signal.SIGTERM, signal.SIGINT, signal.SIGHUP):
            signal.signal(s, relayer)
        code = enfant.wait()
        sortie.write(f"--- {time.strftime('%Y-%m-%d %H:%M:%S')} arrêt (code {code}) ---\n".encode())
    # un arrêt immédiat et répété ferait boucler launchd : petite pause avant de rendre la main
    time.sleep(5)
    return code


if __name__ == "__main__":
    sys.exit(main())
