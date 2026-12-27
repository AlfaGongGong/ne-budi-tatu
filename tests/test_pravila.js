const assert = require('assert');
const R = require('../web/js/pravila_igre.js');
let z = 20261226;
const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647;
const stvari = Array.from({ length: 16 }, (_, i) => 's' + i);
const ploca = { polja: 60, boje: 5, buke: {} };
stvari.forEach((s, i) => { ploca.buke[3 + i * 3] = [s, 1 + i % 3]; });

let s = R.nova([0, 1, 2, 3], stvari, rnd);
assert(s.karte.slice(0, 4).every(k => k.length === 4));
assert.strictEqual(R.zavrti(s, ploca, () => 0).meta, 5);
assert.strictEqual(R.zavrti(s, ploca, rnd), null);
s = R.nova([4, 5], stvari, rnd);
s.polje[5] = 5;
assert.strictEqual(R.zavrti(s, ploca, () => 0).meta, 10, 'zauzeto polje se preskace');
s = R.nova([4, 5], stvari, rnd);
s.polje[5] = 20;
assert.strictEqual(R.zavrti(s, ploca, () => 0.99).meta, 21, 'zvijezda: ispred najdaljeg');
s = R.nova([4, 5], stvari, rnd);
s.polje[4] = 30; s.polje[5] = 7;
assert.strictEqual(R.zavrti(s, ploca, () => 0.99).meta, 31, 'zvijezda: najdalji ide 1 naprijed');
s = R.nova([4, 5], stvari, rnd);
let q = R.nova([0, 1], stvari, rnd);
const tudja = q.karte[1][0], gdje = +Object.keys(ploca.buke).find(k => ploca.buke[k][0] === tudja);
q.polje[0] = gdje; q.faza = 'stigao';
assert.strictEqual(R.stigni(q, ploca).tip, 'buka');
assert(R.pritisni(q, () => 0).budi);
assert(q.karte[0].includes(tudja) && !q.karte[1].includes(tudja) && q.polje[0] === 0);
R.sljedeci(s);
assert.strictEqual(s.na, 5);

const vidjeno = {};
for (let g = 0; g < 300; g++) {
  const n = 2 + g % 6;
  s = R.nova([0, 1, 2, 3, 4, 5, 6].slice(0, n), stvari, rnd);
  const karata = s.karte.flat().length;
  let koraka = 0;
  while (s.faza !== 'kraj') {
    assert(++koraka < 100000, 'igra ne zavrsava');
    assert(R.ispravno(JSON.parse(JSON.stringify(s)), ploca), 'neispravno stanje: ' + s.faza);
    if (s.faza === 'mir') R.zavrti(s, ploca, rnd);
    else if (s.faza === 'vuci') { R.pomakni(s); const o = R.stigni(s, ploca); vidjeno[o.tip] = 1; }
    else if (s.faza === 'zadatak') { if (R.pritisni(s, rnd).budi) { vidjeno.budi = 1; assert.strictEqual(s.polje[s.na], 0); } }
    else R.sljedeci(s);
    assert.strictEqual(s.karte.flat().length, karata);
  }
}
['cilj', 'mirno', 'tvoja', 'buka', 'budi'].forEach(t => assert(vidjeno[t], 'nije isprobano: ' + t));
console.log('Test pravila: OK (300 partija)');
