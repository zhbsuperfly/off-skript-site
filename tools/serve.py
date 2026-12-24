import http.server, os, sys
os.chdir(sys.argv[1]); os.makedirs("out", exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def do_POST(s):
        open(os.path.join("out", os.path.basename(s.path)), "wb").write(s.rfile.read(int(s.headers["Content-Length"]))); s.send_response(200); s.end_headers()
http.server.ThreadingHTTPServer(("127.0.0.1", 4478), H).serve_forever()
