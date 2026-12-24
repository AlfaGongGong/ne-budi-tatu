/* Dnevni boravak (dolje desno): kamin, kauc, police, stojeca lampa. */
(function (N) {
  const T = THREE, D = N.dio, K = N.kutija, S = N.kugla, V = N.valjak;
  N.plamen = [];
  N.boravak = soba => {
    const g = (x, z, ry) => { const o = new T.Group(); o.position.set(x, 0, z); o.rotation.y = ry || 0; soba.add(o); return o; };

    const tepih = N.platno(512, 384, c => {
      ['#8c2f39', '#f2c14e', '#d9594c', '#fff0c2', '#d9594c'].forEach((b, i) => { c.fillStyle = b; const m = i * 24; c.fillRect(m, m, 512 - 2 * m, 384 - 2 * m); });
    });
    const tp = new T.Mesh(new T.PlaneGeometry(15, 9), new T.MeshToonMaterial({ map: tepih }));
    tp.rotation.x = -Math.PI / 2; tp.position.set(1, 0.03, 3.8); tp.receiveShadow = true; soba.add(tp);

    /* slika sa strelicom prema vratima */
    const slika = N.platno(256, 256, c => {
      c.fillStyle = '#fff4d6'; c.fillRect(0, 0, 256, 256);
      c.fillStyle = '#e63d5a'; c.strokeStyle = '#2a1530'; c.lineWidth = 9; c.lineJoin = 'round'; c.beginPath();
      [[128, 26], [218, 122], [166, 122], [166, 228], [90, 228], [90, 122], [38, 122]].forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1]));
      c.closePath(); c.fill(); c.stroke();
    });
    const ok = g(-5.6, -12.5);
    D(ok, K(3, 3, 0.3, 0.14), 0xffc94d, 0, 4.2, 0.1);
    const sl = new T.Mesh(new T.PlaneGeometry(2.5, 2.5), new T.MeshBasicMaterial({ map: slika, color: 0xe8e0d0 })); sl.position.set(0, 4.2, 0.27); ok.add(sl);

    /* kamin s vatrom i carapama */
    const k = g(1.5, -11.9);
    D(k, K(7.4, 4.4, 1.6, 0.25), 0xc4574a, 0, 2.2, 0);
    D(k, K(8.2, 0.5, 2.2, 0.2), 0xf3e2c0, 0, 4.6, 0.2); D(k, K(8, 0.45, 2.6, 0.2), 0xf3e2c0, 0, 0.23, 0.4);
    D(k, K(4.4, 2.8, 0.3, 0.14), 0x2a1530, 0, 1.8, 0.75);
    [-0.35, 0.35].forEach(r => D(k, V(0.28, 0.28, 3), 0x7a4a2a, 0, 0.75, 1.15, { r: [0, r, Math.PI / 2] }));
    [[-0.9, 0.8, 0xff5a3c], [0, 1.25, 0xffa23f], [0.9, 0.9, 0xff7a3c], [0, 0.75, 0xffe14a]].forEach(([x, h, b], i) => {
      const f = D(k, N.tokar([[0.01, 0], [0.55 * h, 0.35], [0.01, 1.8 * h]]), new T.MeshBasicMaterial({ color: b }), x, 0.8, i === 3 ? 1.5 : 1.1, { obrub: 0, sjena: false });
      N.plamen.push(f);
    });
    for (let i = 0; i < 2; i++) { const x = i ? 2.9 : -2.9; D(k, K(0.6, 1.4, 0.35, 0.16), i ? 0x3fae5a : 0xe63d5a, x, 3.6, 1.15); D(k, K(1, 0.55, 0.4, 0.2), i ? 0x3fae5a : 0xe63d5a, x + 0.22, 2.9, 1.15); D(k, K(0.75, 0.3, 0.45, 0.14), 0xfff4e6, x, 4.3, 1.15); }
    [-2.6, 0, 2.6].forEach((x, i) => { D(k, K(1.3, 1.5, 0.25, 0.1), 0xffc94d, x, 5.65, -0.2); D(k, K(0.95, 1.15, 0.1, 0.05), [0xa8e6cf, 0xffb3c1, 0xbde0fe][i], x, 5.65, -0.04, { obrub: 0 }); D(k, S(0.25), 0xffd9b3, x, 5.75, 0.05, { s: [1, 1, 0.3] }); });
    const svjetlo = new T.PointLight(0xff8a3c, 0.8, 18, 1.6); svjetlo.position.set(0, 2.5, 3); k.add(svjetlo); N.kamin = svjetlo;

    /* police s knjigama */
    const p = g(12.5, -11.6);
    D(p, K(5.6, 6, 1.4, 0.18), 0x9a5a36, 0, 3, -0.3);
    for (let r = 0; r < 3; r++) {
      D(p, K(5.2, 0.25, 1.7, 0.1), 0xb97046, 0, 0.5 + r * 1.85, 0.05);
      for (let x = -2.3; x < 2.2;) { const s = 0.3 + N.slucaj() * 0.3, h = 1 + N.slucaj() * 0.45; D(p, K(s, h, 0.9, 0.08), N.BOJE[Math.floor(N.slucaj() * 5)], x + s / 2, 0.62 + r * 1.85 + h / 2, 0.35, { obrub: 0.035 }); x += s + 0.06; }
    }

    /* kauc i stolic, okrenuti kaminu */
    const s = g(12.8, 4, -Math.PI / 2);
    D(s, K(8, 1.2, 3.2, 0.55), 0xd9594c, 0, 0.9, 0); D(s, K(8, 2.6, 1, 0.5), 0xd9594c, 0, 2.1, -1.4);
    [-4, 4].forEach(x => D(s, K(1, 2, 3.3, 0.45), 0xe57766, x, 1.3, 0));
    [-2, 2].forEach(x => D(s, K(3.7, 0.6, 2.4, 0.3), 0xe57766, x, 1.65, 0.25));
    D(s, K(1.8, 1.8, 0.6, 0.3), 0xffd23f, -2.6, 2.5, -0.6, { r: [-0.25, 0, 0.2] }); D(s, K(1.8, 1.8, 0.6, 0.3), 0x4db3ff, 2.4, 2.5, -0.6, { r: [-0.25, 0, -0.25] });
    const st = g(2.5, -6);
    D(st, K(5, 0.35, 2.6, 0.17), 0xb97046, 0, 1.3, 0); [-2.1, 2.1].forEach(x => [-0.9, 0.9].forEach(z => D(st, V(0.18, 0.14, 1.2), 0x8a4b2a, x, 0.6, z)));
    D(st, N.tokar([[0.01, 0], [0.4, 0], [0.55, 0.9], [0.01, 0.85]]), 0x4db3ff, -1.2, 1.48, 0);
    D(st, V(0.8, 0.8, 0.1), 0xfff4e6, 0.9, 1.55, 0); [-0.3, 0.3, 0].forEach((x, i) => D(st, S(0.28), 0xc98a4b, 0.9 + x, 1.72, i === 2 ? 0.3 : -0.1, { s: [1, 0.5, 1] }));

    /* stojeca lampa i biljka */
    const l = g(-14.2, -10.6);
    D(l, V(0.9, 1, 0.3), 0x6d3f27, 0, 0.15, 0); D(l, V(0.13, 0.13, 5), 0x6d3f27, 0, 2.7, 0);
    D(l, N.tokar([[1.4, 0], [0.7, 1.4], [0.01, 1.42]]), N.mat(0xffe3a0, { emissive: 0xc98a20, side: T.DoubleSide }), 0, 4.8, 0, { sjena: false });
    const b = g(14.5, 10.5);
    D(b, N.tokar([[0.01, 0], [0.8, 0], [1.1, 1.5], [1.25, 1.6], [0.01, 1.65]]), 0xd9653b);
    for (let i = 0; i < 9; i++) { const a = i * 2.4; D(b, S(0.55), i % 2 ? 0x3fae5a : 0x5fd97a, Math.cos(a) * 0.6, 2.3 + i * 0.22, Math.sin(a) * 0.6, { s: [0.7, 1.4, 0.45], r: [Math.sin(a) * 0.6, a, -Math.cos(a) * 0.6] }); }
    [[-12.5, 10.5, 0xff5d5d], [-9.5, 11.2, 0x4db3ff]].forEach(a => D(g(a[0], a[1]), S(0.6), a[2], 0, 0.6, 0));
  };
})(window.NBT);
