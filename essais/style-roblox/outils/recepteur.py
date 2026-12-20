"""Reçoit la scène envoyée par Roblox Studio (HttpService:PostAsync) et l'écrit dans public/<nom>.json.
Usage : /usr/bin/python3 outils/recepteur.py  (écoute sur 127.0.0.1:8765, s'arrête après une réception)"""
import http.server, os, sys, json
DOSSIER = os.path.join(os.path.dirname(__file__), "..", "public")
class H(http.server.BaseHTTPRequestHandler):
    def do_POST(self):
        n = int(self.headers.get("Content-Length", 0)); data = self.rfile.read(n)
        nom = os.path.basename(self.path.strip("/")) or "scene"
        json.loads(data)  # vérifie que c'est du JSON valide
        open(os.path.join(DOSSIER, nom + ".json"), "wb").write(data)
        self.send_response(200); self.end_headers(); self.wfile.write(b"ok")
        print("reçu", nom, len(data), "octets", flush=True)
        if os.environ.get("UNE_FOIS", "1") == "1": raise SystemExit
    def log_message(self, *a): pass
http.server.HTTPServer(("127.0.0.1", 8765), H).serve_forever()
