import http.server, socketserver, functools

DIR = "/Users/margaritademakova/Desktop/web"
PORT = 8766

Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=DIR)
socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(("127.0.0.1", PORT), Handler) as httpd:
    httpd.serve_forever()
