<div align="center">

<img src="web/slike/ikona2-192.png" width="128" alt="Ikona igre">

# Ne budi tatu

**Obiteljska društvena igra u pregledniku: na prstima do frižidera, a da se tata ne probudi.**

[▶ Zaigraj](https://ne-budi-tatu.jasenkobozinovic.workers.dev)

*Probna verzija 0.9 · za 2 do 6 igrača · na jednom uređaju ili preko interneta*

</div>

---

## O igri

Tata spava, a u kuhinji čeka ponoćna užina. Put vodi kroz dječju sobu, boravak i tatinu sobu, pored šesnaest bučnih stvari. Tko prvi stigne do Duginog frižidera, pobjeđuje.

<img src="web/slike/pravila/1.jpg" width="420" alt="Kuća s putem">

## Što igra nudi

| | |
|---|---|
| 🏠 **3D kuća** | crtani stil, pomicanje, zum i okretanje prstima |
| 🧒 **Anime likovi** | treptanje, zijevanje, reakcije i grimase na dodir |
| 😴 **Tata** | hrče, otvara jedno oko i budi se uz pravu dramu |
| 🌐 **Igra preko interneta** | sobe s pozivnom poveznicom, ponovno spajanje nakon prekida |
| 🤖 **Botovi** | do tri, normalne ili brze igre |
| 🔊 **Zvuk** | glazba, napetost i zvukovi stvari i likova, bez zvučnih datoteka |
| 🏆 **Vitrina** | pamti pobjede Danija, Ire i Jase |

## Figure

| Figura | Tko je može igrati |
|---|---|
| Dani, Ira, Jasa | samo njih troje, svatko svojom osobnom poveznicom |
| Crvena, plava, zelena | gosti i botovi |

## Kako započeti

**Na jednom uređaju:** otvori igru, odaberi *Na ovom uređaju*, uključi tko igra i pritisni *Igraj*.

**Preko interneta:**

1. Dani, Ira ili Jasa jednom otvore svoju osobnu poveznicu, a uređaj je zapamti.
2. Pritisnu **Pozovi** i pošalju poveznicu sobe (npr. Viberom).
3. Gost upiše ime i odabere slobodnu figuru.
4. Domaćin po želji doda botove i pritisne **Kreni**.

Osobne poveznice su tajne: šalju se samo privatno i nisu dio ovog repozitorija.

**Na početni zaslon:** u Chromeu otvori ⋮ → *Dodaj na početni zaslon*.

## Pravila ukratko

1. Kad si na redu, zavrti kotač.
2. **Boja:** idi na prvo slobodno polje te boje. **Zvijezda:** skoči ispred najdaljeg igrača, a ako si sam najdalje, idi jedno polje naprijed.
3. **Bučno polje bez tvoje kartice:** pritisni budilnik onoliko puta koliko piše.
4. **Tata se probudio:** uzimaš karticu te stvari i vraćaš se na START.

Cijela pravila sa slikama otvaraju se u igri (Meni → Pravila).

## Za razvoj

| Mapa | Sadržaj |
|---|---|
| `web/` | igra: three.js, čisti JavaScript, bez koraka izgradnje |
| `web/js/pravila_igre.js` | pravila, zajednička pregledniku i poslužitelju |
| `server/worker.mjs`, `server/soba.js` | sobe na Cloudflare Workers i Durable Objects |
| `tests/` | testovi pravila i sobe |
| `tools/` | lokalni poslužitelj i pomoćne skripte |

~~~bash
node tests/test_pravila.js && node tests/test_server.js   # testovi
python3 tools/server.py                                    # lokalna proba
python3 tools/novi_kljuc.py provjeri                       # osobni kljucevi
~~~

Objava je automatska: svaki `git push` pokrene testove i objavi igru (Cloudflare Workers Builds, besplatni plan).

## Prije službene verzije

- [ ] Partija na jednom uređaju do kraja
- [ ] Partija preko interneta s tri telefona na različitim mrežama
- [ ] Poziv preko Vibera i ulazak gosta
- [ ] Botovi lokalno i preko interneta
- [ ] Likovi jasno vidljivi bez zumiranja
- [ ] Reakcije, grimase, zvukovi i tatino buđenje
- [ ] Nova ikona na sva tri telefona
- [ ] Slike u pisanim pravilima u novom izgledu

---

<div align="center">Napravljeno s ljubavlju, za obiteljske večeri. Tiho. 🤫</div>
