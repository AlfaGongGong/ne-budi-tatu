/* Kuhinja (gore): radni pult, pecenjara, stol i frizider kao cilj; lonci, mikser, cajnik, toster. */
(function (N) {
  const T = THREE, D = N.dio, K = N.kutija, S = N.kugla, V = N.valjak;
  const METAL = 0xc9d3e6, TAMNO = 0x3a3350;

  Object.assign(N.ikone, {
    vlak: (elipsa, put) => { put([[60, 100], [140, 100], [140, 165], [60, 165]], '#e63d5a'); put([[140, 70], [196, 70], [196, 165], [140, 165]], '#4db3ff'); put([[78, 100], [72, 60], [108, 60], [102, 100]], '#ffd23f'); elipsa(88, 176, 20, 20, '#3a3350'); elipsa(168, 176, 22, 22, '#3a3350'); },
    gitara: (elipsa, put, g) => { put([[120, 40], [138, 40], [138, 130], [120, 130]], '#8a4b2a'); elipsa(128, 128, 36, 32, '#ffa23f'); elipsa(128, 170, 52, 42, '#ffa23f'); elipsa(128, 154, 14, 14, '#3a3350'); g.beginPath(); g.moveTo(128, 46); g.lineTo(128, 192); g.stroke(); },
    lonci: (elipsa, put) => { put([[66, 106], [190, 106], [180, 184], [76, 184]], '#c9d3e6'); elipsa(128, 106, 64, 14, '#e8eefc'); elipsa(128, 82, 14, 12, '#e63d5a'); put([[38, 120], [68, 120], [68, 138], [38, 138]], '#3a3350'); put([[188, 120], [218, 120], [218, 138], [188, 138]], '#3a3350'); },
    mikser: (elipsa, put) => { put([[86, 56], [170, 56], [158, 140], [98, 140]], '#bde0fe'); put([[82, 140], [174, 140], [186, 204], [70, 204]], '#e63d5a'); put([[90, 40], [166, 40], [166, 58], [90, 58]], '#3a3350'); elipsa(128, 172, 14, 14, '#ffd23f'); },
    cajnik: (elipsa, put, g) => { g.beginPath(); g.arc(128, 110, 50, 3.5, 5.9); g.stroke(); put([[176, 130], [222, 92], [210, 82], [172, 112]], '#3fae5a'); elipsa(122, 144, 62, 54, '#5fd97a'); elipsa(122, 90, 16, 12, '#ffd23f'); },
    toster: (elipsa, put) => { put([[88, 56], [126, 56], [126, 110], [88, 110]], '#d9953f'); put([[136, 70], [174, 70], [174, 110], [136, 110]], '#d9953f'); put([[56, 104], [200, 104], [200, 190], [56, 190]], '#ff7a59'); elipsa(178, 148, 10, 10, '#fff3d6'); elipsa(100, 148, 9, 12, '#2a1530'); elipsa(136, 148, 9, 12, '#2a1530'); }
  });

  const stalak = g => { D(g, V(1.2, 1.2, 0.25), 0xb97046, 0, 1.3, 0); D(g, V(0.22, 0.32, 1.2), 0x9a5a36, 0, 0.7, 0); };

  Object.assign(N.predmeti, {
    vlak: (g, dio) => {
      D(dio, K(1.8, 0.9, 1, 0.25), 0xe63d5a, -0.2, 0.9, 0); D(dio, K(0.9, 1.6, 1.05, 0.25), 0x4db3ff, 0.9, 1.3, 0);
      D(dio, V(0.28, 0.2, 0.8), 0xffd23f, -0.8, 1.7, 0);
      [-0.7, 0.1, 0.9].forEach(x => [-0.55, 0.55].forEach(z => D(dio, V(0.32, 0.32, 0.2), TAMNO, x, 0.45, z, { r: [Math.PI / 2, 0, 0] })));
      const dim = [0, 1, 2].map(() => { const m = D(g, S(0.3), 0xffffff, -0.8, 2.2, 0, { obrub: 0, sjena: false }); m.visible = false; return m; });
      return u => { const k = Math.sin(u * Math.PI); dio.position.x = Math.sin(u * 12) * 0.9 * k; dim.forEach((m, i) => { const v = (u * 3 + i / 3) % 1; m.visible = u < 0.98; m.position.set(-0.8 + dio.position.x, 2.2 + v * 2.2, 0); m.scale.setScalar(0.5 + v); }); };
    },
    gitara: (g, dio) => {
      stalak(g); dio.position.y = 1.42;
      D(dio, S(0.9), 0xffa23f, 0, 0.8, 0, { s: [1, 0.95, 0.4] }); D(dio, S(0.65), 0xffa23f, 0, 1.75, 0, { s: [1, 0.95, 0.4] });
      D(dio, V(0.25, 0.25, 0.1), TAMNO, 0, 1.3, 0.38, { r: [Math.PI / 2, 0, 0] });
      D(dio, K(0.28, 2, 0.2, 0.08), 0x8a4b2a, 0, 2.9, 0.1); D(dio, K(0.55, 0.55, 0.24, 0.1), 0x6d3f27, 0, 4.1, 0.1);
      return u => { const k = Math.sin(u * Math.PI); dio.rotation.z = Math.sin(u * 30) * 0.35 * k; dio.scale.x = 1 + Math.abs(Math.sin(u * 45)) * 0.15 * k; };
    },
    lonci: (g, dio) => {
      const l = [0, 1, 2].map(i => { const p = new T.Group(); p.position.y = 0.3 + i * 0.95; dio.add(p); const r = 1.1 - i * 0.22; D(p, V(r, r, 0.75), [METAL, 0xe63d5a, 0x4db3ff][i], 0, 0.4, 0); D(p, V(r * 1.08, r * 1.08, 0.14), METAL, 0, 0.82, 0); D(p, K(r * 2.6, 0.18, 0.3, 0.08), TAMNO, 0, 0.55, 0); return p; });
      return u => { const k = Math.sin(u * Math.PI); l.forEach((p, i) => { p.position.x = Math.sin(u * 28 + i * 2) * 0.5 * k * i; p.rotation.z = Math.sin(u * 22 + i) * 0.35 * k; p.position.y = 0.3 + i * 0.95 + Math.abs(Math.sin(u * 16 + i)) * 0.5 * k * i; }); };
    },
    mikser: (g, dio) => {
      stalak(g); dio.position.y = 1.42;
      D(dio, N.tokar([[0.01, 0], [0.9, 0], [0.7, 0.8], [0.01, 0.82]]), 0xe63d5a);
      D(dio, N.tokar([[0.01, 0.8], [0.45, 0.82], [0.75, 2.3], [0.01, 2.32]]), 0xbde0fe);
      D(dio, V(0.8, 0.8, 0.22), TAMNO, 0, 2.42, 0); D(dio, S(0.18), 0xffd23f, 0, 0.4, 0.82);
      return u => { const k = Math.sin(u * Math.PI); dio.position.x = Math.sin(u * 90) * 0.16 * k; dio.rotation.y = u * 20 * k; dio.position.y = 1.42 + Math.abs(Math.sin(u * 40)) * 0.3 * k; };
    },
    cajnik: (g, dio, oko) => {
      stalak(g); dio.position.y = 1.42;
      D(dio, S(0.95), 0x3fae5a, 0, 0.85, 0, { s: [1, 0.85, 1] });
      D(dio, N.cijev([[0.7, 0.8, 0], [1.3, 1.1, 0], [1.55, 1.7, 0]], 0.18), 0x3fae5a);
      D(dio, N.cijev([[-0.6, 1.4, 0], [0, 2.2, 0], [0.6, 1.4, 0]], 0.14), TAMNO);
      const pok = D(dio, S(0.3), 0xffd23f, 0, 1.7, 0); [-0.3, 0.3].forEach(x => oko(dio, x, 1, 0.92, 0.1));
      const para = [0, 1, 2, 3].map(() => { const m = D(g, S(0.28), 0xffffff, 0, 0, 0, { obrub: 0, sjena: false }); m.visible = false; return m; });
      return u => { const k = Math.sin(u * Math.PI); pok.position.y = 1.7 + Math.abs(Math.sin(u * 35)) * 0.6 * k; para.forEach((m, i) => { const v = (u * 3 + i / 4) % 1; m.visible = u < 0.98; m.position.set(1.6 + v, 3.1 + v * 2, 0); m.scale.setScalar(0.4 + v * 1.2); }); };
    },
    toster: (g, dio, oko) => {
      stalak(g); dio.position.y = 1.42;
      D(dio, K(2.1, 1.4, 1.2, 0.45), 0xff7a59, 0, 0.75, 0); [-0.4, 0.4].forEach(x => oko(dio, x, 0.8, 0.64, 0.13));
      const kruh = [-0.45, 0.45].map(x => { const k = new T.Group(); k.position.set(x, 1.45, 0); dio.add(k); D(k, K(0.75, 0.9, 0.3, 0.14), 0xd9953f, 0, 0, 0); D(k, K(0.52, 0.66, 0.34, 0.1), 0xffe0a3, 0, 0, 0, { obrub: 0 }); return { k, x }; });
      return u => { const k = Math.sin(u * Math.PI); kruh.forEach(a => { a.k.position.y = 1.45 + k * 2.4; a.k.rotation.z = a.x * k * 3; }); dio.scale.y = 1 - Math.abs(Math.sin(u * 20)) * 0.1 * k; };
    }
  });

  N.kuhinja = soba => {
    const g = (x, z, ry) => { const o = new T.Group(); o.position.set(x, 0, z); o.rotation.y = ry || 0; soba.add(o); return o; };

    /* radni pult sa sudoperom i peci */
    const p = g(-5.5, -11.4);
    D(p, K(17, 2.4, 2.2, 0.2), 0x3fa9a0, 0, 1.2, 0); D(p, K(17.4, 0.35, 2.6, 0.14), 0xf3e2c0, 0, 2.55, 0.1);
    for (let i = 0; i < 6; i++) { const x = -7 + i * 2.8; D(p, K(2.4, 1.7, 0.2, 0.08), 0x4fc1b7, x, 1.15, 1.15); D(p, S(0.15), 0xffd23f, x + 0.7, 1.5, 1.32); }
    D(p, K(3, 0.3, 1.8, 0.1), METAL, -5, 2.72, 0); D(p, N.cijev([[-5, 2.7, -0.7], [-5, 4, -0.6], [-5, 3.8, 0.2]], 0.14), METAL);
    D(p, K(3.6, 0.2, 2, 0.08), TAMNO, 3.5, 2.8, 0);
    [[2.7, -0.4], [4.3, -0.4], [2.7, 0.55], [4.3, 0.55]].forEach(([x, z]) => D(p, V(0.45, 0.45, 0.1), 0xff5a3c, x, 2.93, z, { obrub: 0 }));
    D(p, V(0.8, 0.7, 1), 0xe63d5a, 3.5, 3.5, -0.2); D(p, V(0.88, 0.88, 0.16), METAL, 3.5, 4.06, -0.2);

    /* viseci ormarici i prozor */
    [-11.5, -8.3, -1.4, 1.8].forEach(x => { const o = g(x, -12.2); D(o, K(2.9, 2.2, 1, 0.18), 0x3fa9a0, 0, 4.9, 0); D(o, S(0.16), 0xffd23f, 0.8, 4.4, 0.58); });
    const pr = g(-4.9, -12.5);
    D(pr, K(3.4, 2.8, 0.3, 0.14), 0xf3e2c0, 0, 4.6, 0.1); D(pr, new T.BoxGeometry(2.9, 2.3, 0.1), 0x35408a, 0, 4.6, 0.25, { obrub: 0 });
    D(pr, S(0.45), 0xfff2b0, 0.7, 5.1, 0.3, { s: [1, 1, 0.2], obrub: 0 });

    /* frizider = cilj */
    const f = g(11, -11.2);
    D(f, K(4.4, 7.4, 2.4, 0.4), 0xe8eefc, 0, 3.7, -0.1);
    D(f, K(3.8, 4.4, 0.2, 0.1), 0xfff2b0, 0, 2.55, 1.05, { obrub: 0 });
    [1, 2.4, 3.8].forEach(y => { D(f, K(3.6, 0.14, 0.6, 0.05), METAL, 0, y, 1.2, { obrub: 0 }); [[-1.1, 0xff5d5d], [0, 0x5fd97a], [1.1, 0xffd23f]].forEach(([x, b]) => D(f, S(0.36), b, x, y + 0.42, 1.2)); });
    D(f, K(4.2, 2.3, 0.45, 0.2), 0xf7faff, 0, 6.15, 1.3); D(f, K(0.25, 1.2, 0.25, 0.1), TAMNO, 1.6, 5.9, 1.65);
    const vrata = new T.Group(); vrata.position.set(-2.1, 0, 1.3); f.add(vrata);
    D(vrata, K(4.2, 4.7, 0.45, 0.2), 0xf7faff, 2.1, 2.55, 0.05); D(vrata, K(0.25, 1.8, 0.25, 0.1), TAMNO, 3.7, 3.2, 0.4);
    [[1.2, 3.6, 0xff5d5d], [2.1, 2.7, 0x4db3ff], [1.3, 1.8, 0xffd23f]].forEach(([x, y, b]) => D(vrata, K(0.6, 0.6, 0.12, 0.05), b, x, y, 0.34));
    N.frizider = vrata;

    /* stol sa stolicama i vocem */
    const s = g(4, -4.8);
    D(s, V(2.4, 2.4, 0.25), 0xb97046, 0, 1.9, 0); D(s, V(0.3, 0.6, 1.8), 0x8a4b2a, 0, 0.95, 0);
    D(s, N.tokar([[0.01, 0], [0.5, 0], [1, 0.5], [0.01, 0.45]]), 0x4db3ff, 0, 2.05, 0);
    [[-0.35, 0xff5d5d], [0.3, 0xffd23f], [0, 0x5fd97a]].forEach(([x, b], i) => D(s, S(0.34), b, x, 2.65 + (i === 2 ? 0.3 : 0), 0));
    [-3.1, 3.1].forEach(x => { D(s, K(1.5, 0.3, 1.5, 0.14), 0xffd23f, x, 1.1, 0); D(s, K(0.3, 1.8, 1.5, 0.14), 0xffd23f, x + Math.sign(x) * 0.65, 2, 0); D(s, V(0.3, 0.4, 1), 0x8a4b2a, x, 0.5, 0); });

    /* kanta i zdjelica */
    D(g(-15, -7.5), V(0.9, 0.75, 2), METAL, 0, 1, 0);
    D(g(-14, 10), N.tokar([[0.01, 0], [0.9, 0], [0.65, 0.5], [0.01, 0.4]]), 0xe63d5a);
  };
})(window.NBT);
