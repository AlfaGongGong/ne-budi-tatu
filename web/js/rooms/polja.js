/* Put kroz tatinu sobu: polja, boje i buka. Ovo ce kasnije citati i pravila igre. */
(function (N) {
  N.PUT = [[-15.8,7],[-12.5,6.6],[-10,4.5],[-8.5,1],[-8.8,-3.5],[-6,-6.2],[-2.4,-5.4],[-0.6,-2.4],[-0.6,2],[-3,6],[0,9],[5,9],[9.8,6.8],[11,2.4],[10.4,-2],[11.8,-5.8],[13.8,-6.6],[15.8,-6.2]];
  N.BOJE = [0xff5d5d, 0x4db3ff, 0x5fd97a, 0xffd23f, 0xc084fc];
  /* [indeks polja, predmet, pritisaka na budilnik, strana puta, udaljenost]; strana 0 = zadano mjesto [x,z]; ostala polja su samo boja.
     Ukupno 16 predmeta: po cetiri u svakoj od cetiri prostorije. */
  N.BUKA = { 3: ['macka', 2, 1, 3.4], 7: ['kukavica', 1, 0, [-4.3, -9.3]], 12: ['papagaj', 3, -1, 3.6], 16: ['vaza', 2, -1, 3.5] };
  N.BROJ_POLJA = 20;
})(window.NBT);
