/* Pravila igre bez prikaza: stanje + potezi. Radi u pregledniku i u node-u (kasnije na posluzitelju).
   ploca = { polja: broj polja, boje: broj boja, buke: { polje: [stvar, pritisaka] } } */
(function (korijen) {
  const BROJ = 7, FAZE = ['mir', 'vuci', 'karta', 'zadatak', 'predah'];
  /* budjenje je cista lutrija: svaki pritisak za sebe, dubina sna skrivena */
  const novaSansa = rnd => 0.07 + rnd() * 0.15;

  const nova = (igraci, stvari, rnd) => {
    const s = stvari.slice();
    for (let i = s.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; }
    const n = Math.floor(s.length / igraci.length), karte = Array.from({ length: BROJ }, () => []);
    igraci.forEach((i, r) => { karte[i] = s.slice(r * n, (r + 1) * n); });
    return { v: 2, igraci: igraci.slice(), na: igraci[0], polje: Array(BROJ).fill(0), karte, faza: 'mir', zadatak: 0, ukupno: 0, meta: 0, k: -1, sansa: novaSansa(rnd) };
  };

  const poslije = s => s.igraci[(s.igraci.indexOf(s.na) + 1) % s.igraci.length];
  const sljedeci = s => { s.na = poslije(s); s.faza = 'mir'; s.zadatak = s.ukupno = 0; };
  const vlasnik = (s, stvar) => s.karte.findIndex(k => k.includes(stvar));

  const zavrti = (s, ploca, rnd) => {
    if (s.faza !== 'mir') return null;
    const k = Math.floor(rnd() * (ploca.boje + 1));
    s.k = k;
    if (k === ploca.boje) { s.faza = 'predah'; return { k, crno: true }; }
    const zadnje = ploca.polja - 1;
    let m = s.polje[s.na] + 1;
    while (m < zadnje && m % ploca.boje !== k) m++;
    s.meta = Math.min(m, zadnje); s.faza = 'vuci';
    return { k, crno: false, meta: s.meta };
  };

  const pomakni = s => {
    if (s.faza !== 'vuci') return false;
    s.polje[s.na] = s.meta; s.faza = 'stigao';
    return true;
  };

  const zapocni = (s, buka) => { s.faza = 'zadatak'; s.zadatak = s.ukupno = buka[1]; return { tip: 'buka', buka }; };

  const stigni = (s, ploca) => {
    if (s.faza !== 'stigao') return null;
    const n = s.polje[s.na];
    if (n === ploca.polja - 1) { s.faza = 'kraj'; return { tip: 'cilj' }; }
    const buka = ploca.buke[n], vl = buka ? vlasnik(s, buka[0]) : -1;
    if (!buka || vl < 0 || vl === s.na) { s.faza = 'predah'; return { tip: !buka ? 'mirno' : vl < 0 ? 'nicija' : 'tvoja' }; }
    if (!s.karte[s.na].length) return zapocni(s, buka);
    s.faza = 'karta';
    return { tip: 'karta', vl, buka };
  };

  /* igrac na redu daje karticu vlasniku bucne stvari */
  const daj = (s, ploca, karta) => {
    if (s.faza !== 'karta') return null;
    const buka = ploca.buke[s.polje[s.na]], mj = s.karte[s.na].indexOf(karta);
    if (mj < 0) return null;
    s.karte[s.na].splice(mj, 1); s.karte[vlasnik(s, buka[0])].push(karta);
    return zapocni(s, buka);
  };

  const pritisni = (s, rnd) => {
    if (s.faza !== 'zadatak') return null;
    if (rnd() < s.sansa) { s.polje[s.na] = 0; s.sansa = novaSansa(rnd); s.faza = 'predah'; return { budi: true }; }
    s.zadatak--;
    if (!s.zadatak) s.faza = 'predah';
    return { budi: false, jos: s.zadatak };
  };

  const cijeli = (x, n) => Number.isInteger(x) && x >= 0 && x < n;
  const ispravno = (s, ploca) => !!(s && s.v === 2 && FAZE.includes(s.faza) && Array.isArray(s.igraci) && s.igraci.length > 1 &&
    s.igraci.every(i => cijeli(i, BROJ)) && s.igraci.includes(s.na) && Array.isArray(s.polje) && s.polje.length === BROJ &&
    s.polje.every(n => cijeli(n, ploca.polja)) && Array.isArray(s.karte) && s.karte.length === BROJ && s.karte.every(Array.isArray) &&
    (s.faza !== 'karta' || ploca.buke[s.polje[s.na]]));

  const api = { nova, poslije, sljedeci, vlasnik, zavrti, pomakni, stigni, daj, pritisni, ispravno };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else (korijen.NBT = korijen.NBT || {}).igra = api;
})(typeof window !== 'undefined' ? window : globalThis);
