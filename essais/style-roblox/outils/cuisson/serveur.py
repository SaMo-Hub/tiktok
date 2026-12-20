#!/usr/bin/env python3
"""Reçoit le GLB envoyé par la composition ExportLieu4 (POST http://127.0.0.1:8765/<lieu>.glb) et l'écrit dans outils/cuisson/<lieu>.glb."""
import os, http.server
D = os.path.dirname(os.path.abspath(__file__))
class H(http.server.BaseHTTPRequestHandler):
    def cors(self):
        self.send_header("Access-Control-Allow-Origin", "*"); self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS"); self.send_header("Access-Control-Allow-Headers", "*")
        self.send_header("Access-Control-Allow-Private-Network", "true")
    def do_OPTIONS(self): self.send_response(204); self.cors(); self.end_headers()
    def do_POST(self):
        n = int(self.headers["Content-Length"]); data = self.rfile.read(n); f = os.path.join(D, os.path.basename(self.path))
        open(f, "wb").write(data); print("écrit", f, n, flush=True); self.send_response(200); self.cors(); self.end_headers()
http.server.HTTPServer(("127.0.0.1", 8765), H).serve_forever()
