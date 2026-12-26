/* Soba na posluzitelju: tko smije sto. Cista logika, testira se u node-u. */
const R = require('../web/js/pravila_igre.js');
const TROJE = { 4: 'Dani', 5: 'Ira', 6: 'Jasa' };

const ispravnaPloca = p => {
  if (!p || !Number.isInteger(p.polja) || p.polja < 10 || p.polja > 200 || p.boje !== 5 || !p.buke || typeof p.buke !== 'object') return false;
  const b = Object.entries(p.buke);
  return b.length >= 1 && b.length <= 40 && b.every(([k, v]) => /^\d+$/.test(k) && +k < p.polja && Array.isArray(v) &&
    typeof v[0] === 'string' && v[0].length <= 20 && Number.isInteger(v[1]) && v[1] >= 1 && v[1] <= 5);
};

/* ulazak: kljuc (njih troje), tajna (povratak) ili figura + ime (gost) */
const udji = (soba, m, ctx) => {
  const gr = greska => ({ greska });
  const f = ctx.sazetak ? ctx.kljucevi[ctx.sazetak] : undefined;
  if (ctx.sazetak && f === undefined) return gr('Poveznica ne vrijedi');
  if (!soba) {
    if (f === undefined) return gr('Soba ne postoji');
    if (!ispravnaPloca(m.ploca)) return gr('Neispravna ploča');
    soba = { ploca: m.ploca, domacin: f, igraci: [], P: null, otisao: {} };
  }
  let i;
  if (f !== undefined) {
    i = soba.igraci.find(x => x.figura === f);
    if (!i) {
      if (soba.P) return gr('Igra je već počela');
      i = { figura: f, ime: TROJE[f], tajna: ctx.tajna };
      soba.igraci.push(i);
    }
  } else if (m.tajna) {
    i = soba.igraci.find(x => x.tajna === m.tajna);
    if (!i) return gr('Nepoznat igrač');
  } else {
    if (soba.P) return gr('Igra je već počela');
    const ime = String(m.ime || '').trim().slice(0, 12);
    if (!ime) return gr('Upiši ime');
    if (![0, 1, 2, 3].includes(m.figura) || soba.igraci.some(x => x.figura === m.figura)) return gr('Figurica je zauzeta');
    i = { figura: m.figura, ime, tajna: ctx.tajna };
    soba.igraci.push(i);
  }
  return { soba, ja: i.figura, tajna: i.tajna };
};

const domacin = (soba, prisutni) => [soba.domacin, 4, 5, 6].find(f => prisutni.has(f) && soba.igraci.some(i => i.figura === f));

/* na koga se trenutno ceka */
const cekaSe = soba => {
  const P = soba && soba.P;
  if (!P || P.faza === 'kraj') return null;
  return P.faza === 'karta' ? R.vlasnik(P, soba.ploca.buke[P.polje[P.na]][0]) : P.na;
};

const potez = (soba, ja, m, ctx) => {
  const ne = { greska: 'To sada nije moguće' };
  if (m.t === 'kreni' || m.t === 'opet') {
    const moze = m.t === 'kreni' ? !soba.P : soba.P && soba.P.faza === 'kraj';
    if (!moze || ja !== domacin(soba, ctx.prisutni) || soba.igraci.length < 2) return ne;
    soba.P = R.nova(soba.igraci.map(i => i.figura), Object.values(soba.ploca.buke).map(v => v[0]), ctx.rnd);
    return { dogadjaj: { vrsta: 'kreni' } };
  }
  const P = soba.P;
  if (!P || P.faza === 'kraj') return ne;
  const tko = P.na, zavrsi = dogadjaj => { if (P.faza === 'predah') R.sljedeci(P); return { dogadjaj }; };
  if (m.t === 'preskoci') {
    const c = cekaSe(soba);
    if (ja !== domacin(soba, ctx.prisutni) || ctx.prisutni.has(c) || !(ctx.odsutanMs >= 60000)) return ne;
    if (P.faza === 'karta') R.daj(P, soba.ploca, P.karte[P.na][Math.floor(ctx.rnd() * P.karte[P.na].length)]);
    else P.faza = 'predah';
    return zavrsi({ vrsta: 'preskok', tko: c });
  }
  if (m.t === 'daj') {
    if (P.faza !== 'karta' || ja !== cekaSe(soba)) return ne;
    const ishod = R.daj(P, soba.ploca, m.karta);
    return ishod ? zavrsi({ vrsta: 'daj', tko, karta: m.karta, ishod }) : ne;
  }
  if (ja !== P.na) return ne;
  if (m.t === 'zavrti') {
    const o = R.zavrti(P, soba.ploca, ctx.rnd);
    return o ? zavrsi(Object.assign({ vrsta: 'zavrti', tko }, o)) : ne;
  }
  if (m.t === 'pomakni') {
    if (!R.pomakni(P)) return ne;
    const meta = P.meta;
    return zavrsi({ vrsta: 'pomak', tko, meta, ishod: R.stigni(P, soba.ploca) });
  }
  if (m.t === 'pritisni') {
    const o = R.pritisni(P, ctx.rnd);
    return o ? zavrsi(Object.assign({ vrsta: 'pritisak', tko }, o)) : ne;
  }
  return ne;
};

/* sto vidi pojedini uredjaj: bez tajni i bez sanse budjenja */
const pogled = (soba, ja, prisutni) => ({
  ja, domacin: domacin(soba, prisutni), ploca: soba.ploca,
  igraci: soba.igraci.map(i => ({ figura: i.figura, ime: i.ime, prisutan: prisutni.has(i.figura) })),
  P: soba.P && Object.assign({}, soba.P, { sansa: undefined })
});

module.exports = { udji, potez, pogled, cekaSe };
