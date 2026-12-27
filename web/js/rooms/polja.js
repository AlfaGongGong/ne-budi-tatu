/* Raspored kuce i put. Ovo ce kasnije citati i pravila igre.
   Kuca: tatina soba u sredini, po dvije prostorije gore i dolje. 16 predmeta: tatina 4, ostale po 3. */
(function (N) {
  N.BOJE = [0xff5d5d, 0x4db3ff, 0x5fd97a, 0xffd23f, 0xc084fc];
  /* 7 mjesta na startu, pomaci od prvog polja (desno od kreveta) */
  N.START = [[-1, -1.4], [1.6, -1.4], [4.2, -1.4], [4.2, 1.4], [-1, 1.4], [1.6, 1.4], [4.2, 1.4]];
  /* put je oblik staze; polja: 6 po sobi (4 bucna + 2 obicna). Broj je udio staze (0..1), a u tatinoj sobi mjesto [x, z].
     buka: redni broj polja u sobi: [ime, pritisaka, [x, z] predmeta] */
  N.SOBE = {
    djecija: { x: -19, z: 33, polja: [0.13, 0.27, 0.41, 0.545, 0.75, 0.95],
      put: [[-8.8,-7],[-9.5,-2],[-13,2.5],[-10,8],[-3,9],[3,6],[1,0],[-2,-5],[3,-8],[9,-5],[10,1],[16.3,5]],
      buka: { 1: ['bubanj', 3, [-6, 2.4]], 3: ['robot', 2, [5.6, -1.6]], 4: ['patka', 1, [7.5, 9.4]], 5: ['vlak', 1, [11.6, 6.8]] } },
    boravak: { x: 19, z: 33, polja: [0.12, 0.27, 0.43, 0.545, 0.76, 0.93],
      put: [[-16.3,5],[-11,7.5],[-5,9],[2,9.2],[8,7],[10.5,2],[7,-1.5],[1,-0.5],[-4.5,-1],[-9,-4],[-10,-8],[-10,-12.4]],
      buka: { 1: ['pas', 2, [2.5, 4.6]], 3: ['tv', 3, [10, -6.4]], 4: ['radio', 1, [-13.6, -1.4]], 5: ['gitara', 2, [-5.2, -8.5]] } },
    kuhinja: { x: 0, z: -33, polja: [0.12, 0.25, 0.4, 0.55, 0.7, 0.85],
      put: [[-5,12],[-9,8],[-13,3],[-11,-3],[-6,-6],[-1,-3],[0,3],[4,8],[10,8],[13,3],[11,-2],[11,-7.2]],
      buka: { 1: ['lonci', 3, [-7.6, 2]], 2: ['mikser', 2, [-6, -0.8]], 3: ['cajnik', 1, [6, 3]], 5: ['toster', 2, [14.6, 8.8]] } },
    /* tatina soba: polja 2 i 3 su slobodna, preko kreveta (treci broj = visina) */
    tata: { x: 0, z: 0, polja: [[6.4, 8], [-5.6, 6.6], [-2, 2.3, 3.5], [2, 1.2, 3.9], [7, -3.4], [2.4, -8.6]],
      put: [[9,12.4],[-5,-12.4]],
      buka: { 0: ['vaza', 2, [9.6, 5.4]], 1: ['macka', 2, [-10, 6.4]], 4: ['papagaj', 3, [10.6, -2.4]], 5: ['kukavica', 1, [-0.9, -11]] } }
  };
  /* redoslijed obilaska; izmedju soba su hodnici s po jednim poljem (mjere kuce) */
  /* treci broj 1 = vodoravni hodnik */
  N.OBILAZAK = ['djecija', [0, 38, 1], 'boravak', [9, 16.6], 'tata', [-5, -16.6], 'kuhinja'];
})(window.NBT);
