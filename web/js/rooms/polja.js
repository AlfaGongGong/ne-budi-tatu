/* Raspored kuce i put. Ovo ce kasnije citati i pravila igre.
   Kuca: tatina soba u sredini, po dvije prostorije gore i dolje. 16 predmeta: tatina 4, ostale po 3. */
(function (N) {
  N.BOJE = [0xff5d5d, 0x4db3ff, 0x5fd97a, 0xffd23f, 0xc084fc];
  /* 7 mjesta na startu, pomaci od prvog polja (desno od kreveta) */
  N.START = [[-1.3, -1.2], [0.5, -1.2], [2.3, -1.2], [4.1, -1.2], [-0.4, 1.2], [1.4, 1.2], [3.2, 1.2]];
  /* put i predmeti su u mjerama same sobe; predmet: indeks polja u sobi: [ime, pritisaka, [x, z]] */
  N.SOBE = {
    djecija: { x: -19, z: 33, broj: 12,
      put: [[-8.8,-7],[-9.5,-2],[-13,2.5],[-10,8],[-3,9],[3,6],[1,0],[-2,-5],[3,-8],[9,-5],[10,1],[16.3,5]],
      buka: { 3: ['bubanj', 3, [-6, 2.4]], 6: ['robot', 2, [5.6, -1.6]], 9: ['patka', 1, [7.5, 9.4]], 10.6: ['vlak', 1, [11.6, 6.8]] } },
    boravak: { x: 19, z: 33, broj: 12,
      put: [[-16.3,5],[-11,7.5],[-5,9],[2,9.2],[8,7],[10.5,2],[7,-1.5],[1,-0.5],[-4.5,-1],[-9,-4],[-10,-8],[-10,-12.4]],
      buka: { 3: ['pas', 2, [2.5, 4.6]], 6: ['tv', 3, [10, -6.4]], 9: ['radio', 1, [-13.6, -1.4]], 10.6: ['gitara', 2, [-5.2, -8.5]] } },
    kuhinja: { x: 0, z: -33, broj: 16,
      put: [[-5,12],[-9,8],[-13,3],[-11,-3],[-6,-6],[-1,-3],[0,3],[4,8],[10,8],[13,3],[11,-2],[11,-7.2]],
      buka: { 3: ['lonci', 3, [-7.6, 2]], 6: ['mikser', 2, [-6, -0.8]], 9: ['cajnik', 1, [6, 3]], 12: ['toster', 2, [14.6, 8.8]] } },
    tata: { x: 0, z: 0, broj: 16,
      put: [[9,12.4],[10.6,7.6],[7,3.8],[2,3.4],[-1,6.8],[-5,9.4],[-10,8],[-11.2,3.6],[-8,0.6],[-3.6,-0.6],[-1.6,-3.6],[-3.8,-6.6],[-5,-9.4],[-5,-12.4]],
      buka: { 3: ['vaza', 2, [3.2, 7.3]], 6: ['macka', 2, [-6.2, 4.8]], 9: ['papagaj', 3, [-7.5, -3.8]], 12: ['kukavica', 1, [-0.9, -10.4]] } }
  };
  /* redoslijed obilaska; izmedju soba su hodnici s po jednim poljem (mjere kuce) */
  /* treci broj 1 = vodoravni hodnik */
  N.OBILAZAK = ['djecija', [0, 38, 1], 'boravak', [9, 16.6], 'tata', [-5, -16.6], 'kuhinja'];
})(window.NBT);
