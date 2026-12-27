/* Pravila igre bez prikaza: stanje + potezi. Radi u pregledniku i u node-u (kasnije na posluzitelju).
   ploca = { polja: broj polja, boje: broj boja, buke: { polje: [stvar, pritisaka] } } */
(function (korijen) {
  const BROJ = 7, FAZE = ['mir', 'vuci', 'zadatak', 'predah'];
  /* budjenje je cista lutrija: svaki pritisak za sebe, dubina sna skrivena */
  const novaSansa = rnd => 0.07 + rnd() * 0.15;

  const nova = (igraci, stvari, rnd) => {
    const s = stvari.slice();
    for (let i = s.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; }
    const n = Math.floor(s.length / igraci.length), karte = Array.from({ length: BROJ }, () => []);
    igraci.forEach((i, r) => { karte[i] = s.slice(r * n, (r + 1) * n); });
    return { v: 4, igraci: igraci.slice(), na: igraci[0], polje: Array(BROJ).fill(0), karte, faza: 'mir', zadatak: 0, ukupno: 0, meta: 0, k: -1, sansa: novaSansa(rnd) };
  };

  const poslije = s => s.igraci[(s.igraci.indexOf(s.na) + 1) % s.igraci.length];
  const sljedeci = s => { s.na = poslije(s); s.faza = 'mir'; s.zadatak = s.ukupno = 0; };
  const vlasnik = (s, stvar) => s.karte.findIndex(k => k.includes(stvar));

  const zavrti = (s, ploca, rnd) => {
    if (s.faza !== 'mir') return null;
    const k = Math.floor(rnd() * (ploca.boje + 1));
    s.k = k;
    const zadnje = ploca.polja - 1;
    /* zvijezda: prvo polje ispred najdaljeg; tko je sam najdalje, ide 1 naprijed */
    if (k === ploca.boje) {
      s.meta = Math.min(zadnje, Math.max(...s.igraci.map(i => s.polje[i])) + 1); s.faza = 'vuci';
      return { k, zvijezda: true, meta: s.meta };
    }
    let m = s.polje[s.na] + 1;
    const zauzeto = n => s.igraci.some(i => i !== s.na && s.polje[i] === n);
    while (m < zadnje && (m % ploca.boje !== k || zauzeto(m))) m++;
    s.meta = Math.min(m, zadnje); s.faza = 'vuci';
    return { k, zvijezda: false, meta: s.meta };
  };

  const pomakni = s => {
    if (s.faza !== 'vuci') return false;
    s.polje[s.na] = s.meta; s.faza = 'stigao';
    return true;
  };

  const zapocni = (s, buka) => { s.faza = 'zadatak'; s.zadatak = s.ukupno = buka[1]; s.stvar = buka[0]; return { tip: 'buka', buka }; };

  /* tko ima karticu te stvari, siguran je; tko je nema, mora na budilnik */
  const stigni = (s, ploca) => {
    if (s.faza !== 'stigao') return null;
    const n = s.polje[s.na];
    if (n === ploca.polja - 1) { s.faza = 'kraj'; return { tip: 'cilj' }; }
    const buka = ploca.buke[n], vl = buka ? vlasnik(s, buka[0]) : -1;
    if (!buka || vl < 0 || vl === s.na) { s.faza = 'predah'; return { tip: !buka ? 'mirno' : vl < 0 ? 'nicija' : 'tvoja' }; }
    return zapocni(s, buka);
  };

  /* budjenje: uzmes karticu od vlasnika i vracas se na start */
  const pritisni = (s, rnd) => {
    if (s.faza !== 'zadatak') return null;
    if (rnd() < s.sansa) {
      const od = vlasnik(s, s.stvar), mj = od < 0 ? -1 : s.karte[od].indexOf(s.stvar);
      if (mj >= 0 && od !== s.na) { s.karte[od].splice(mj, 1); s.karte[s.na].push(s.stvar); }
      s.polje[s.na] = 0; s.sansa = novaSansa(rnd); s.faza = 'predah';
      return { budi: true, stvar: s.stvar, od };
    }
    s.zadatak--;
    if (!s.zadatak) s.faza = 'predah';
    return { budi: false, jos: s.zadatak };
  };

  const cijeli = (x, n) => Number.isInteger(x) && x >= 0 && x < n;
  const ispravno = (s, ploca) => !!(s && s.v === 4 && FAZE.includes(s.faza) && Array.isArray(s.igraci) && s.igraci.length > 1 &&
    s.igraci.every(i => cijeli(i, BROJ)) && s.igraci.includes(s.na) && Array.isArray(s.polje) && s.polje.length === BROJ &&
    s.polje.every(n => cijeli(n, ploca.polja)) && Array.isArray(s.karte) && s.karte.length === BROJ && s.karte.every(Array.isArray));

  const api = { nova, poslije, sljedeci, vlasnik, zavrti, pomakni, stigni, pritisni, ispravno };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else (korijen.NBT = korijen.NBT || {}).igra = api;
})(typeof window !== 'undefined' ? window : globalThis);
