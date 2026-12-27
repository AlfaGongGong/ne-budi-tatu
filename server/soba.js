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
  if (soba.P && soba.P.v !== 4) soba.P = null; /* partija po starim pravilima */
  if (!soba.P && f !== undefined && ispravnaPloca(m.ploca)) soba.ploca = m.ploca; /* nova ploca */
  let i;
  if (f !== undefined) {
    i = soba.igraci.find(x => x.figura === f);
    if (i && i.bot) {
      if (soba.P) return gr('Igra je već počela');
      soba.igraci.splice(soba.igraci.indexOf(i), 1); i = undefined;
    }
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
    if (![0, 1, 2].includes(m.figura) || soba.igraci.some(x => x.figura === m.figura && !x.bot)) return gr('Figurica je zauzeta');
    soba.igraci = soba.igraci.filter(x => x.figura !== m.figura);
    i = { figura: m.figura, ime, tajna: ctx.tajna };
    soba.igraci.push(i);
  }
  return { soba, ja: i.figura, tajna: i.tajna };
};

const domacin = (soba, prisutni) => [soba.domacin, 4, 5, 6].find(f => prisutni.has(f) && soba.igraci.some(i => i.figura === f));

/* na koga se trenutno ceka */
const cekaSe = soba => {
  const P = soba && soba.P;
  return !P || P.faza === 'kraj' ? null : P.na;
};

const potez = (soba, ja, m, ctx) => {
  const ne = { greska: 'To sada nije moguće' };
  if (m.t === 'botovi') {
    if (soba.P || ja !== domacin(soba, ctx.prisutni) || !Number.isInteger(m.n) || m.n < 0 || m.n > 5) return ne;
    soba.igraci = soba.igraci.filter(i => !i.bot);
    [0, 1, 2, 4, 5, 6].filter(f => !soba.igraci.some(i => i.figura === f)).slice(0, m.n)
      .forEach(f => soba.igraci.push({ figura: f, ime: '🤖 ' + (TROJE[f] || ['Crveni', 'Plavi', 'Zeleni'][f]), bot: true }));
    return { dogadjaj: { vrsta: 'botovi' } };
  }
  if (m.t === 'kreni' || m.t === 'opet') {
    const moze = m.t === 'kreni' ? !soba.P : soba.P && soba.P.faza === 'kraj';
    if (!moze || ja !== domacin(soba, ctx.prisutni) || soba.igraci.length < 2) return ne;
    soba.P = R.nova(soba.igraci.map(i => i.figura), Object.values(soba.ploca.buke).map(v => v[0]), ctx.rnd);
    soba.P.botovi = soba.igraci.filter(i => i.bot).map(i => i.figura);
    return { dogadjaj: { vrsta: 'kreni' } };
  }
  const P = soba.P;
  if (!P || P.faza === 'kraj') return ne;
  const tko = P.na, zavrsi = dogadjaj => { if (P.faza === 'predah') R.sljedeci(P); return { dogadjaj }; };
  if (m.t === 'preskoci') {
    const c = cekaSe(soba);
    if (ja !== domacin(soba, ctx.prisutni) || (P.botovi || []).includes(c) || ctx.prisutni.has(c) || !(ctx.odsutanMs >= 60000)) return ne;
    P.faza = 'predah';
    return zavrsi({ vrsta: 'preskok', tko: c });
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
  igraci: soba.igraci.map(i => ({ figura: i.figura, ime: i.ime, bot: !!i.bot, prisutan: !!i.bot || prisutni.has(i.figura) })),
  P: soba.P && Object.assign({}, soba.P, { sansa: undefined })
});

/* brza reakcija: jedan od 9 znakova, najvise jedna u 1,5 s po uredjaju */
const reakcija = (soba, a, m, sada) => {
  const i = soba.igraci.find(x => x.figura === a.figura);
  if (!i || ![0, 1, 2, 3, 4, 5, 6, 7, 8].includes(m.r) || sada - (a.rt || 0) < 1500) return null;
  return { t: 'reakcija', tko: a.figura, ime: i.ime, r: m.r };
};

/* vitrina: broje se samo pobjede njih troje */
const vitrina = (v, figura) => TROJE[figura] ? Object.assign({}, v, { [figura]: ((v && v[figura]) || 0) + 1 }) : v || {};

const botNaRedu = soba => { const c = cekaSe(soba); return c !== null && (soba.P.botovi || []).includes(c); };
const botPotez = (soba, ctx) => {
  if (!botNaRedu(soba)) return null;
  const f = soba.P.faza;
  return potez(soba, soba.P.na, { t: f === 'mir' ? 'zavrti' : f === 'vuci' ? 'pomakni' : 'pritisni' }, ctx);
};
/* koliko uređajima treba da prikažu zadnji događaj */
const pauza = d => d.vrsta === 'zavrti' ? 5500 : d.vrsta === 'pomak' ? 8500 : d.vrsta === 'pritisak' ? (d.budi ? 14000 : 4000) : 3000;

module.exports = { udji, potez, pogled, cekaSe, reakcija, vitrina, botNaRedu, botPotez, pauza };
