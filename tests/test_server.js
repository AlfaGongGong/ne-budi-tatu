const assert = require('assert');
const L = require('../server/soba.js');
let z = 20261226;
const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647;
const buke = {};
for (let i = 0; i < 16; i++) buke[3 + i * 3] = ['s' + i, 1 + i % 3];
const ploca = { polja: 60, boje: 5, buke }, kljucevi = { h4: 4, h5: 5 };
const u = (soba, m, sazetak, tajna) => L.udji(soba, m, { kljucevi, sazetak, tajna });

assert(u(null, {}, null, 't').greska);
assert(u(null, { ploca }, 'krivo', 't').greska);
let o = u(null, { ploca }, 'h4', 't4');
assert.strictEqual(o.ja, 4);
const soba = o.soba;
assert(u(soba, { figura: 0, ime: '  ' }, null, 't0').greska);
assert.strictEqual(u(soba, { figura: 0, ime: 'Gost' }, null, 't0').ja, 0);
assert(u(soba, { figura: 0, ime: 'Drugi' }, null, 'tx').greska);
assert.strictEqual(u(soba, { tajna: 't0' }, null, 'ty').ja, 0);

const prisutni = new Set([0, 4]), ctx = { rnd, prisutni, odsutanMs: 0 };
assert(L.potez(soba, 0, { t: 'kreni' }, ctx).greska);
assert(L.potez(soba, 4, { t: 'kreni' }, ctx).dogadjaj);
assert(L.potez(soba, 0, { t: 'zavrti' }, ctx).greska);
assert(u(soba, { figura: 1, ime: 'Kasni' }, null, 't1').greska);
assert(!JSON.stringify(L.pogled(soba, 0, prisutni)).includes('sansa'));
assert(!JSON.stringify(L.pogled(soba, 0, prisutni)).includes('t4'));

/* jedan potez onoga na koga se ceka */
const korak = () => {
  const ja = L.cekaSe(soba), f = soba.P.faza;
  const m = f === 'mir' ? { t: 'zavrti' } : f === 'vuci' ? { t: 'pomakni' } : { t: 'pritisni' };
  const r = L.potez(soba, ja, m, ctx);
  assert(r.dogadjaj, f + ': ' + r.greska);
};
let koraka = 0;
while (soba.P.faza !== 'kraj') {
  assert(++koraka < 100000, 'igra ne zavrsava');
  korak();
}
assert(L.potez(soba, 4, { t: 'opet' }, ctx).dogadjaj);

/* preskakanje: prisutnog se ne moze, odsutnog nakon 60 s moze */
assert(L.potez(soba, 4, { t: 'preskoci' }, ctx).greska);
koraka = 0;
while (soba.P.na !== 0 || soba.P.faza !== 'mir') {
  assert(++koraka < 1000, 'gost ne dolazi na red');
  korak();
}
const bezGosta = { rnd, prisutni: new Set([4]), odsutanMs: 1000 };
assert(L.potez(soba, 4, { t: 'preskoci' }, bezGosta).greska);
bezGosta.odsutanMs = 61000;
assert(L.potez(soba, 4, { t: 'preskoci' }, bezGosta).dogadjaj);
assert.strictEqual(soba.P.na, 4);
assert.deepStrictEqual(L.vitrina(undefined, 4), { 4: 1 });
assert.deepStrictEqual(L.vitrina({ 4: 1, 6: 2 }, 6), { 4: 1, 6: 3 });
assert.deepStrictEqual(L.vitrina({ 4: 1 }, 0), { 4: 1 });
assert.strictEqual(L.reakcija(soba, { figura: 4 }, { r: 2 }, 5000).ime, 'Dani');
assert.strictEqual(L.reakcija(soba, { figura: 4, rt: 4000 }, { r: 2 }, 5000), null);
assert.strictEqual(L.reakcija(soba, { figura: 4 }, { r: 8 }, 5000).r, 8);
assert.strictEqual(L.reakcija(soba, { figura: 4 }, { r: 14 }, 5000), null);
console.log('Test soba: OK');

{
  const s = u(null, { ploca }, 'h4', 'b4').soba, c = { rnd, prisutni: new Set([0, 4]), odsutanMs: 0 };
  assert(L.potez(s, 4, { t: 'botovi', n: 4 }, c).greska);
  assert(L.potez(s, 4, { t: 'botovi', n: 3 }, c).dogadjaj);
  assert.strictEqual(s.igraci.length, 4);
  assert(s.igraci.every(i => !i.bot || i.figura < 3));
  assert.strictEqual(u(s, { figura: 0, ime: 'Gost' }, null, 'g').ja, 0);
  assert.strictEqual(s.igraci.length, 4);
  assert(L.potez(s, 4, { t: 'botovi', n: 2 }, c).dogadjaj);
  assert.strictEqual(s.igraci.length, 4);
  assert(L.potez(s, 4, { t: 'kreni' }, c).dogadjaj);
  let n = 0;
  while (s.P.faza !== 'kraj') {
    assert(++n < 100000, 'igra s botovima ne zavrsava');
    const f = s.P.faza;
    const o = L.botNaRedu(s) ? L.botPotez(s, c) : L.potez(s, s.P.na, { t: f === 'mir' ? 'zavrti' : f === 'vuci' ? 'pomakni' : 'pritisni' }, c);
    assert(o && o.dogadjaj, f);
  }
  console.log('Test botovi: OK');
}
