#!/usr/bin/env python3
"""Ne budi tatu: cisti cache, pokrece server i otvara svjezu karticu u Chromeu."""
import os, sys, time, shutil, signal, subprocess, threading, functools, http.server

KOR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TERMUX = '/data/data/com.termux/files/usr/bin/'


def ugasi_stari():
    for p in os.listdir('/proc'):
        if not p.isdigit() or int(p) == os.getpid():
            continue
        try:
            with open('/proc/%s/cmdline' % p, 'rb') as f:
                a = f.read().split(b'\0')
            if b'python' in a[0] and any(x.endswith(b'tools/server.py') and b'nebudi_tatu' in x for x in a[1:]):
                os.kill(int(p), signal.SIGTERM)
                time.sleep(0.5)
        except OSError:
            pass


class Bez(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        del self.headers['If-Modified-Since']
        return super().send_head()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, max-age=0')
        if self.path.split('?')[0] in ('/', '/index.html'):
            self.send_header('Clear-Site-Data', '"cache"')
        super().end_headers()

    def log_message(self, *a):
        pass


def otvori(url):
    am = TERMUX + 'am' if os.path.exists(TERMUX + 'am') else 'am'
    pokusaji = [
        [am, 'start', '--user', '0', '-a', 'android.intent.action.VIEW', '-d', url,
         '-n', 'com.android.chrome/com.google.android.apps.chrome.Main', '--ez', 'create_new_tab', 'true'],
        [TERMUX + 'termux-open-url', url],
    ]
    for n in pokusaji:
        try:
            r = subprocess.run(n, capture_output=True, text=True, timeout=15)
        except (OSError, subprocess.TimeoutExpired):
            continue
        if r.returncode == 0 and 'Error' not in r.stdout + r.stderr:
            return
    print('Chrome se nije sam otvorio. Otvori rucno:', url, flush=True)


def main():
    ugasi_stari()
    for d, podmape, _ in os.walk(KOR):
        if '__pycache__' in podmape:
            shutil.rmtree(os.path.join(d, '__pycache__'), ignore_errors=True)
    Server = http.server.ThreadingHTTPServer
    H = functools.partial(Bez, directory=os.path.join(KOR, 'web'))
    for port in range(8765, 8776):
        try:
            s = Server(('127.0.0.1', port), H)
            break
        except OSError:
            pass
    else:
        sys.exit('Nema slobodnog porta.')
    url = 'http://localhost:%d/?v=%d' % (port, time.time())
    print('Server radi:', url, flush=True)
    print('Gasenje: Ctrl+C', flush=True)
    if '--bez-chromea' not in sys.argv:
        threading.Thread(target=otvori, args=(url,), daemon=True).start()
    try:
        s.serve_forever()
    except KeyboardInterrupt:
        print('\nUgaseno.')


if __name__ == '__main__':
    main()
