#!/usr/bin/env python3
# Novi kljuc za Danija, Iru ili Jasu (stara poveznica prestaje vrijediti).
# Upotreba: python3 tools/novi_kljuc.py Dani|Ira|Jasa    Kljuc se nikad ne ispisuje.
import sys, os, re, json, hashlib, secrets, pathlib, subprocess

FIG = {'dani': 4, 'ira': 5, 'jasa': 6}
ime = sys.argv[1].lower() if len(sys.argv) == 2 else ''
if ime not in FIG and ime != 'provjeri': sys.exit('Upotreba: python3 tools/novi_kljuc.py Dani|Ira|Jasa (ili provjeri)')
repo = pathlib.Path(__file__).resolve().parent.parent
js = repo / 'server' / 'kljucevi.js'
txt = pathlib.Path(os.environ.get('NBT_KLJUCEVI', '/storage/emulated/0/Download/CLAUDE_HANDOFF_PACKAGE/NE_BUDI_TATU/KLJUCEVI.txt'))
saz = lambda k: hashlib.sha256(k.encode()).hexdigest()
git = lambda *a: subprocess.run(['git', '-C', str(repo)] + list(a)).returncode == 0

if not git('pull', '-q', '--ff-only'): sys.exit('FAIL: dohvat s GitHuba')
s0, t0 = js.read_text(encoding='utf-8'), txt.read_text(encoding='utf-8')
d = json.loads(re.search(r'module\.exports\s*=\s*(\{.*?\})\s*;', s0, re.S).group(1))
if ime == 'provjeri':
    n = len({saz(k) for k in re.findall(r'(?<![0-9a-f])[0-9a-f]{32}(?![0-9a-f])', t0)} & set(d))
    print('Kljuceva koji odgovaraju posluzitelju: %d od %d' % (n, len(d))); sys.exit(0 if n == len(d) else 1)
stari = [h for h, f in d.items() if f == FIG[ime]]
kljuc = sorted({k for k in re.findall(r'(?<![0-9a-f])[0-9a-f]{32}(?![0-9a-f])', t0) if saz(k) in stari})
if len(stari) != 1 or len(kljuc) != 1: sys.exit('FAIL: stari kljuc nije jednoznacno nadjen, nista nije mijenjano')
novi = secrets.token_hex(16)
js.write_text(s0.replace(stari[0], saz(novi)), encoding='utf-8')
txt.write_text(t0.replace(kljuc[0], novi), encoding='utf-8')

def vrati(commit):
    if commit: git('reset', '-q', 'HEAD~1')
    js.write_text(s0, encoding='utf-8'); txt.write_text(t0, encoding='utf-8')
    sys.exit('FAIL: nije poslano, stari kljuc i dalje vrijedi')

if not git('commit', '-q', '-m', 'Novi kljuc: ' + ime.capitalize(), '--', 'server/kljucevi.js'): vrati(False)
if not git('push', '-q'): vrati(True)
print('Gotovo. Nova poveznica za %s je u KLJUCEVI.txt; posalji je samo toj osobi.' % ime.capitalize())
print('Stara prestaje vrijediti za minutu-dvije, kad se objavi.')
