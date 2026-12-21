"""Run the built game locally from a PyCharm Python configuration."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

if __name__ == "__main__":
    directory = Path(__file__).resolve().parents[1] / "dist"
    if not (directory / "index.html").is_file():
        raise SystemExit("Build ROOTKIN first with npm ci and npm run build.")
    handler = partial(SimpleHTTPRequestHandler, directory=str(directory))
    with ThreadingHTTPServer(("127.0.0.1", 8000), handler) as server:
        print("ROOTKIN is ready at http://127.0.0.1:8000", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
