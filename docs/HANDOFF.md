# HANDOFF — Ne budi tatu (stanje na dan 23.12.2026 17:55)

<!-- STALNO: POCETAK. Ova stavka se ne mijenja i prenosi se u svaki handoff. -->
# PRAVILA RADA — P1-P19 + dogovori

## NAČIN RADA v11 (IMPERATIV, korisnik je potvrdio da mu u potpunosti odgovara; ne mijenjati bez njegove naredbe)

Korisnik radi s telefona i ne tipka, ne uređuje kod i ne bira. Zato:

1. **Jedan korak = jedna kompletna skripta** za lijepljenje. Nikad dijelovi, nikad "otvori i promijeni".
2. **Odgovor je kratak:** što skripta radi (par rečenica) + što korisnik šalje natrag. Bez dugih objašnjenja, bez pitanja.
3. **Claude sam procjenjuje, odlučuje i prilagođava se.** Ne pita za potvrdu. Kad nešto nedostaje (ime fajla, putanja), skripta to sama traži (po uzorku, ne po zadanom imenu).
4. **Dijagnostika unaprijed:** u JEDNOJ skripti skupiti sve što treba za popravak i za sljedeći korak (cijele funkcije, široki rasponi s velikom marginom). Puni ispis ide u `/storage/emulated/0/Download/CLAUDE_HANDOFF_PACKAGE/DIJAGNOZA.txt`, jedan fiksni fajl koji se svaki put prepisuje. Korisnik šalje samo taj fajl.
5. **Popravak = skripta s:** repo guardom, git commitom/backupom prije izmjene, `py_compile` + `ast.parse`, testom, commitom, i automatskim rollbackom pri bilo kojem FAIL-u. Idempotentno. Regex/exact zamjene, ne parse/dump (čuvaju se komentari).
6. **Svaka skripta sama upisuje** live log (dno), handoff (cijeli prepis) i tasks, u `/storage/emulated/0/Download/CLAUDE_HANDOFF_PACKAGE`. Ako upis ne uspije, FAIL je cijela skripta.
7. **Nikakvih novih fajlova u Downloadu** izvan `/storage/emulated/0/Download/CLAUDE_HANDOFF_PACKAGE`. Sve ostalo (backupi, privremeno) ide u `.logs/`.
8. **Poštenje o ishodu:** Claude ne tvrdi ishod koji nije vidio u ispisu; piše "nepotvrđeno". Greška se poništava (git), ne krpa.
9. **Zatvaranje svakog odgovora:** jasno reći koji fajl korisnik šalje natrag (obično DIJAGNOZA.txt).

## IMPERATIV v11 (važi do kraja razvoja app-a, nadjačava sve ostalo)

- **LOG I HANDOFF NA VRIJEME SU OBAVEZNI.** Claude ih piše sam, bez pitanja, u istoj skripti u kojoj radi izmjenu.
- Live log (dodaj na dno): `/storage/emulated/0/Download/CLAUDE_HANDOFF_PACKAGE/03_LIVE_LOG.md`
- Handoff (prepiši cijeli): `/storage/emulated/0/Download/CLAUDE_HANDOFF_PACKAGE/04_HANDOFF.md`
- Handoff se piše nakon SVAKE skripte koja nešto mijenja ili dijagnosticira, a ne tek na kraju sesije; kvota može puknuti bez upozorenja.
- Sve ovo živi u `/storage/emulated/0/Download/CLAUDE_HANDOFF_PACKAGE`, ništa od toga ne ide u Download izvan tog foldera. Ako skripta ne uspije upisati log/handoff, to je FAIL cijele skripte.
- Dijagnostika i izvještaji idu u JEDAN fiksni fajl `/storage/emulated/0/Download/CLAUDE_HANDOFF_PACKAGE/DIJAGNOZA.txt` koji se svaki put prepisuje. Bez novih fajlova.
- **PRIORITET: PIPELINE.** Ispravljanje i rebuild već gotovih knjiga se ODGAĐA dok pipeline nije savršen, osim ako je neophodno za ispravak koda.

## Postulati (P1-P19, iz KONTEKST.md v8)

- **P1** Git umesto `.bak`
- **P2** Jedna izmena, `ast.parse` + `py_compile`, pa test
- **P3** Zabranjeni obrasci (`re.sub` za kod, `sed -i` bez prikaza)
- **P6** Greška se poništava (`git checkout`), ne popravlja
- **P7** Backup pre AI sesije
- **P8** Kontekst ažuriran pre sesije
- **P9** AI ne dira van zahteva
- **P10** AI-jev "OK" nije dokaz, korisnik pokreće
- **P11** Integritet podataka prvo
- **P14** Otpornost (circuit breaker, quota na disk)
- **P16** Output sa `clear` + `tee` + `out.sh`, gdje je out.sh skripta koja kopira sadržaj ispisa skripte u twrminalu u buffer automatski
- **P18** REPO GUARD u svakoj skripti
- **P19** Overdiagnose sindrom — max 2 prolaza dijagnostike, jedan odgovor

## Šablon za svaku skriptu (P16 + P18)

~~~bash
clear
cd /root/[naziv_foldera] || exit 1
[ "$(git rev-parse --show-toplevel 2>/dev/null)" = "/root/skriptorij" ] || { echo "STOP"; exit 1; }
mkdir -p .logs
TS=$(date +%Y%m%d_%H%M%S)
LOG=".logs/ime_$TS.log"
{
echo "=== HEAD: $(git rev-parse --short HEAD) ==="
# ... kod ...
} 2>&1 | tee "$LOG"
bash tools/out.sh "$LOG"
echo "Log: $LOG"
~~~

## Dogovoreni način izrade handoff (OBAVEZNO)

Claude samostalno, bez da ga korisnik pita:

Fajl: `/storage/emulated/0/Download/HANDOFF.md`

Claude **mora** pisati ovaj fajl:

- Nakon **svake druge** dijagnoze/prolaza (zbog male kvote)
- **OBAVEZNO** na kraju sesije kad oseti da mu se kvota troši ili chat puca

Format (kratak, precizan):

~~~markdown
# HANDOFF — Claude (stanje na dan HH:MM)

## Zadatak

<koji P-task, koji fajlovi>

## Urađeno

- <commit hash> — <kratko>

## Gdje sam stao

<tačna linija/funkcija/blok>

## Sljedeći korak

<konkretno: koji fajl, koja funkcija, šta promijeniti>

## Otvoreno

<hipoteze, sumnje, stvari koje treba provjeriti>
~~~

Kada se chat zatvori i korisnik otvori novi, Claude **prvo pročita** `04_HANDOFF.md` i zna gdje je stao.

## Redosled obaveza u sesiji

**Na početku:**
1. Pročitaj `04_HANDOFF.md` (ako postoji)

**Tokom rada:**
- SVAKA SKRIPTA koja se isporuči → upiši u HANDOFF.md`
- Objašnjenja minimalna, običan jezik. Korisnik nije filolog. Bez gramatike osim ako pita.
- točka dijagnostika: svaki odgovor planira dijagnostiku najmanje jedan korak unaprijed i u JEDNOJ skripti traži sve što treba za popravak i sve što bi moglo zatrebati. Princip: od viška glava ne boli. Cijele funkcije ili široki rasponi linija (s velikom marginom prije i poslije), nikad rezanje usred bloka. Puni ispis ide u datoteku u Download (ne lijepiti ispis na zaslon).

## IMPERATIV v12 (korisnik, 2026-11-12 04:49; PRENOSI SE U SVAKI HANDOFF)

NE MORAŠ SE USTEZATI TRAŽITI ŠTA GOD OD KODA, DOBIĆEŠ. ALI GLEDAJ DA JE U ŠTO MANJE PROLAZA: PLANIRAJ UNAPRIJED, UZIMAJ VEĆE DIJELOVE KODA (CIJELE FUNKCIJE I FAJLOVE) ČAK I AKO NE TREBAJU.
Korake ne zovemo šiframa (A11c, F03...). Svaki korak u odgovoru ima kratak naziv običnim jezikom i opis u jednoj rečenici. Manje stručnih izraza, objašnjenja što kraća a razumljiva. Šifre ostaju samo u dokumentima (ledger, plan).

### PRAVILO SPAJANJA KORAKA (korisnik, 2026-12-23, stalno, prenosi se u svaki handoff)
- Spajati sto vise popravaka/koraka u jednu skriptu, koliko sigurno stane u limit jednog chata.
- Ni pod koju cijenu se ne smije potrositi limit bez isporucene fix skripte: 1 popravak je u redu, 0 je nedopustivo.
- Zato: prvo osigurati skriptu za ono sto je vec procitano; tek onda, ako ima mjesta, siriti.
- Uz popravke skripta uvijek azurira handoff i live log.

### Isporuka skripti (korisnik, 2026-12-23)
- Skripta se lijepi u Termux (Ubuntu) i sama se izvodi i ispisuje; ako mora biti fajl, preuzima se u /storage/emulated/0/Download i poziv se ispisuje u skladu s tim.

### Praćenje dugih skripti (korisnik, 2026-12-23, stalno)
- Svaki korak koji može trajati duže ide kroz `korak "naziv" SEKUNDE naredba` iz tools/prati.sh: javlja da radi, upozorava kad nema ispisa i prekida po isteku.
- Naredba `nbt` ulazi u projekt i uključuje venv nbt; `nbt status` pokazuje što se izvodi.
- Pitanja i prijave (lozinke, kodovi) nikad se ne skrivaju unutar praćenog koraka.

<!-- STALNO: KRAJ -->

## Vazi za ovaj projekat
- Folder i repo guard: /root/nebudi_tatu (umjesto /root/skriptorij iz sablona)
- GitHub: https://github.com/AlfaGongGong/ne-budi-tatu (javan namjerno)
- Handoff: /storage/emulated/0/Download/CLAUDE_HANDOFF_PACKAGE/04_HANDOFF.md

## Zadatak
- [ ] L2 Prijava i sobe: igrači ulaze imenom i kodom sobe

## Plan
- [x] L1 Temelj projekta: folderi, git, GitHub, biblioteke
- [ ] L2 Prijava i sobe: igrači ulaze imenom i kodom sobe
- [ ] L3 Pravila igre: server vodi kocku i poteze
- [ ] L4 Jednostavna ploča: prva partija preko Wi-Fi-ja
- [ ] L5 3D sobe i animacije
- [ ] L6 Igra preko interneta i povratak nakon prekida
- [ ] L7 Testiranje i dorada

## Uradjeno
- f45a624 — Pracenje rada i naredba nbt
- 003f8ac — Temelj projekta Ne budi tatu

## Gdje sam stao
Temelj provjeren: sintaksa i testovi prolaze.

## Sljedeci korak
Prva otvorena stavka iz plana (Zadatak iznad).

## Fajlovi
- .gitignore
- STATE.md
- data/.gitkeep
- docs/PLAN.md
- docs/PRAVILA.md
- requirements.txt
- server/__init__.py
- server/app.py
- server/auth.py
- server/game/__init__.py
- server/game/rules.py
- server/rooms.py
- tests/test_smoke.py
- tools/nbt.sh
- tools/out.sh
- tools/prati.sh
- web/css/style.css
- web/index.html
- web/js/main.js
- web/js/net.js
- web/js/rooms/.gitkeep
- web/js/scene.js
- web/vendor/three.min.js
