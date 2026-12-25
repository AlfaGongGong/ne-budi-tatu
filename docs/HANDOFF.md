# HANDOFF — Ne budi tatu (stanje na dan 2026-12-24 02:24)

## PRVO PROCITAJ (stalno, prva stavka svakog handoffa)
- Folder projekta: `/storage/emulated/0/Download/CLAUDE_HANDOFF_PACKAGE/NE_BUDI_TATU/`. Handoff, live log, tasks i DIJAGNOZA.txt idu SAMO tu. Ostatak CLAUDE_HANDOFF_PACKAGE je Skriptorijev.
- Prije svake skripte procitati ovaj handoff i raditi po pravilima ispod.
- Ne pitati za potvrdu: odluciti sam; sto nedostaje, skripta sama trazi.
- DIJAGNOZA.txt sadrzi sve: ispis skripte, stanje gita, handoff i kod.

<!-- STALNO: POCETAK. Ova stavka se ne mijenja i prenosi se u svaki handoff. -->
# PRAVILA RADA — P1-P19 + dogovori

## NAČIN RADA v11 (IMPERATIV, korisnik je potvrdio da mu u potpunosti odgovara; ne mijenjati bez njegove naredbe)

Korisnik radi s telefona i ne tipka, ne uređuje kod i ne bira. Zato:

1. **Jedan korak = jedna kompletna skripta** za lijepljenje. Nikad dijelovi, nikad "otvori i promijeni".
2. **Odgovor je kratak:** što skripta radi (par rečenica) + što korisnik šalje natrag. Bez dugih objašnjenja, bez pitanja.
3. **Claude sam procjenjuje, odlučuje i prilagođava se.** Ne pita za potvrdu. Kad nešto nedostaje (ime fajla, putanja), skripta to sama traži (po uzorku, ne po zadanom imenu).
4. **Dijagnostika unaprijed:** u JEDNOJ skripti skupiti sve što treba za popravak i za sljedeći korak (cijele funkcije, široki rasponi s velikom marginom). Puni ispis ide u `/storage/emulated/0/Download/CLAUDE_HANDOFF_PACKAGE/NE_BUDI_TATU/DIJAGNOZA.txt`, jedan fiksni fajl koji se svaki put prepisuje. Korisnik šalje samo taj fajl.
5. **Popravak = skripta s:** repo guardom, git commitom/backupom prije izmjene, `py_compile` + `ast.parse`, testom, commitom, i automatskim rollbackom pri bilo kojem FAIL-u. Idempotentno. Regex/exact zamjene, ne parse/dump (čuvaju se komentari).
6. **Svaka skripta sama upisuje** live log (dno), handoff (cijeli prepis) i tasks, u `/storage/emulated/0/Download/CLAUDE_HANDOFF_PACKAGE/NE_BUDI_TATU`. Ako upis ne uspije, FAIL je cijela skripta.
7. **Nikakvih novih fajlova u Downloadu** izvan `/storage/emulated/0/Download/CLAUDE_HANDOFF_PACKAGE/NE_BUDI_TATU`. Sve ostalo (backupi, privremeno) ide u `.logs/`.
8. **Poštenje o ishodu:** Claude ne tvrdi ishod koji nije vidio u ispisu; piše "nepotvrđeno". Greška se poništava (git), ne krpa.
9. **Zatvaranje svakog odgovora:** jasno reći koji fajl korisnik šalje natrag (obično DIJAGNOZA.txt).

## IMPERATIV v11 (važi do kraja razvoja app-a, nadjačava sve ostalo)

- **LOG I HANDOFF NA VRIJEME SU OBAVEZNI.** Claude ih piše sam, bez pitanja, u istoj skripti u kojoj radi izmjenu.
- Live log (dodaj na dno): `/storage/emulated/0/Download/CLAUDE_HANDOFF_PACKAGE/NE_BUDI_TATU/03_LIVE_LOG.md`
- Handoff (prepiši cijeli): `/storage/emulated/0/Download/CLAUDE_HANDOFF_PACKAGE/NE_BUDI_TATU/04_HANDOFF.md`
- Handoff se piše nakon SVAKE skripte koja nešto mijenja ili dijagnosticira, a ne tek na kraju sesije; kvota može puknuti bez upozorenja.
- Sve ovo živi u `/storage/emulated/0/Download/CLAUDE_HANDOFF_PACKAGE/NE_BUDI_TATU`, ništa od toga ne ide u Download izvan tog foldera. Ako skripta ne uspije upisati log/handoff, to je FAIL cijele skripte.
- Dijagnostika i izvještaji idu u JEDAN fiksni fajl `/storage/emulated/0/Download/CLAUDE_HANDOFF_PACKAGE/NE_BUDI_TATU/DIJAGNOZA.txt` koji se svaki put prepisuje. Bez novih fajlova.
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
[ "$(git rev-parse --show-toplevel 2>/dev/null)" = "/root/nebudi_tatu" ] || { echo "STOP"; exit 1; }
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

Fajl: `/storage/emulated/0/Download/CLAUDE_HANDOFF_PACKAGE/NE_BUDI_TATU/04_HANDOFF.md`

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
- Folder i repo guard: /root/nebudi_tatu
- GitHub: https://github.com/AlfaGongGong/ne-budi-tatu (javan namjerno)

## Dogovor o grafici
- Soba po soba, crtani stil, ekskluzivno za kcerku (11 g.); ne stedjeti na velicini ni vremenu
- Tatina soba je centralna; igraci prolaze kroz nju i oko kreveta prema cilju
- 16 predmeta u 5 prostorija (tatina 4, ostale po 3); tatina u sredini, 2 gore i 2 dole, svaka veca od ekrana, ostala polja samo u boji; kartice i vrtuljak slijede
- Polja s oznakama, napeta muzika, hrkanje i budjenje; sobe vece od ekrana (pomjeranje, zum)

## Uradjeno
- 8dc4b8c — Tatina soba i dnevni boravak (dolje desno: pas, tv, radio); raspored u polja.js, nova soba = novi fajl u web/js/rooms (dugmad Korak i Budilnik su proba)

## Djecija soba
- f5ba69b: web/js/rooms/djecija.js (bubanj, robot, patka), start igre, vodoravni hodnik do boravka.
- Naredbe: nbt, nbt venv, nbt status. Svaka popravak skripta nakon commita radi git push.
- 2026-12-24 02:55:22: folder projekta je /storage/emulated/0/Download/CLAUDE_HANDOFF_PACKAGE/NE_BUDI_TATU. CLAUDE_HANDOFF_PACKAGE je Skriptorijev, ne pisati u njega.

## Stanje 2026-12-25
- Nakon djecije sobe: kraci put sa strelicama, START i CILJ, 4 igraca, drama s budilnikom, kuhinja s friziderom kao ciljem, po 4 predmeta u 4 sobe, uvodna animacija s posvetom.
- Peta soba otpala (odluka korisnika). Korisnik zadovoljan dosadasnjim.
- Na ploci nista ne dodavati ni oduzimati.

## Sljedeci korak
Vrtuljak i kartice. NE GRADITI dok korisnik ne potvrdi zamisao:
- dugme Korak postaje Zavrti; kotac je preko ekrana i nestaje
- 5 boja: figura ide na prvo sljedece polje te boje, inace na cilj
- 6. polje kotaca je kartica: 16 slicica predmeta, spil nije na ploci
- predmet ispred: figura ide do njega; iza: ostaje, buka i budilnik s mjesta
- slicice na poljima malo smanjiti da se vidi boja
