/* Djecija soba (dolje lijevo, start): krevet, police, kucica za lutke, sator, konjic; bubanj, robot i patka. */
(function (N) {
  const T = THREE, D = N.dio, K = N.kutija, S = N.kugla, V = N.valjak;

  /* oznake na poljima */
  N.ikone = {
    bubanj: (elipsa, put, g) => { put([[68, 110], [188, 110], [178, 182], [78, 182]], '#e63d5a'); elipsa(128, 110, 60, 20, '#fff3d6'); g.beginPath(); g.moveTo(70, 52); g.lineTo(118, 104); g.moveTo(186, 52); g.lineTo(138, 104); g.stroke(); elipsa(68, 50, 10, 10, '#ffd23f'); elipsa(188, 50, 10, 10, '#ffd23f'); },
    robot: (elipsa, put, g) => { g.beginPath(); g.moveTo(128, 74); g.lineTo(128, 48); g.stroke(); elipsa(128, 44, 11, 11, '#ff5d5d'); put([[70, 74], [186, 74], [186, 182], [70, 182]], '#c9d3e6'); elipsa(102, 112, 16, 16, '#ffd23f'); elipsa(154, 112, 16, 16, '#ffd23f'); put([[96, 148], [160, 148], [160, 164], [96, 164]], '#3a3350'); },
    patka: (elipsa, put) => { elipsa(128, 150, 58, 38, '#ffe14a'); elipsa(160, 100, 32, 32, '#ffe14a'); put([[186, 98], [220, 108], [186, 118]], '#ff8c2a'); elipsa(166, 92, 5, 5, '#2a1530'); }
  };

  /* veliki predmeti; vracaju anim(u), u od 0 do 1 */
  N.predmeti = {
    bubanj: (g, dio) => {
      D(dio, V(1.3, 1.3, 1.6), 0xe63d5a, 0, 1.05, 0);
      [0.3, 1.85].forEach(y => D(dio, V(1.4, 1.4, 0.2), 0xffd23f, 0, y, 0));
      D(dio, V(1.22, 1.22, 0.08), 0xfff4e6, 0, 1.98, 0, { obrub: 0 });
      const palice = [-1, 1].map(x => { const p = new T.Group(); p.position.set(x * 1.3, 2.9, 0); g.add(p); D(p, V(0.08, 0.08, 1.5), 0xc98a4b, -x * 0.5, -0.1, 0, { r: [0, 0, x * 1.1] }); D(p, S(0.2), 0xfff4d6, -x * 1.15, -0.42, 0); return { p, x }; });
      return u => { const k = Math.sin(u * Math.PI); palice.forEach(a => { a.p.rotation.z = a.x * Math.max(0, Math.sin(u * 40 + (a.x > 0 ? 0 : Math.PI))) * 0.7 * k; }); dio.scale.y = 1 - Math.abs(Math.sin(u * 40)) * 0.08 * k; };
    },
    robot: (g, dio, oko) => {
      [-0.45, 0.45].forEach(x => D(dio, K(0.55, 0.8, 0.8, 0.18), 0x6f8fe0, x, 0.55, 0));
      D(dio, K(1.7, 1.5, 1.1, 0.3), 0xc9d3e6, 0, 1.7, 0);
      D(dio, S(0.2), 0xff5d5d, 0, 1.75, 0.58);
      const gl = new T.Group(); gl.position.set(0, 3.1, 0); dio.add(gl);
      D(gl, K(1.5, 1.15, 1.1, 0.3), 0xc9d3e6, 0, 0, 0);
      [-0.36, 0.36].forEach(x => { D(gl, S(0.24), 0xffd23f, x, 0.1, 0.55); oko(gl, x, 0.1, 0.78, 0.08); });
      D(gl, K(0.7, 0.14, 0.1, 0.04), 0x3a3350, 0, -0.3, 0.57, { obrub: 0 });
      D(gl, V(0.06, 0.06, 0.55), 0x6d3f27, 0, 0.8, 0); D(gl, S(0.18), 0xff5d5d, 0, 1.1, 0);
      const ruke = [-1, 1].map(x => { const r = new T.Group(); r.position.set(x * 1.05, 2.2, 0); dio.add(r); D(r, K(0.4, 1.2, 0.45, 0.18), 0x6f8fe0, x * 0.1, -0.5, 0); return { r, x }; });
      return u => { const k = Math.sin(u * Math.PI); gl.rotation.y = Math.sin(u * 18) * 0.8 * k; ruke.forEach(a => { a.r.rotation.z = a.x * k * 2.2; }); dio.position.y = Math.abs(Math.sin(u * 14)) * 0.45 * k; };
    },
    patka: (g, dio, oko) => {
      D(dio, S(1), 0xffe14a, 0, 1.05, -0.1, { s: [1.05, 0.85, 1.25] });
      D(dio, N.tokar([[0.4, 0], [0.01, 0.8]]), 0xffe14a, 0, 1.3, -1.1, { r: [-0.9, 0, 0] });
      const gl = new T.Group(); gl.position.set(0, 2.25, 0.55); dio.add(gl);
      D(gl, S(0.65), 0xffe14a, 0, 0, 0);
      D(gl, S(0.34), 0xff8c2a, 0, -0.12, 0.68, { s: [1.2, 0.45, 1.1] });
      [-0.25, 0.25].forEach(x => oko(gl, x, 0.18, 0.58, 0.1));
      [-1, 1].forEach(x => D(dio, S(0.5), 0xffc93c, x * 1.0, 1.15, -0.2, { s: [0.35, 0.75, 1.2] }));
      return u => { const k = Math.sin(u * Math.PI); const s = Math.abs(Math.sin(u * Math.PI * 3)) * k; dio.scale.set(1 + s * 0.25, 1 - s * 0.35, 1 + s * 0.25); gl.rotation.z = Math.sin(u * 20) * 0.3 * k; };
    }
  };

  N.djecija = soba => {
    const g = (x, z, ry) => { const o = new T.Group(); o.position.set(x, 0, z); o.rotation.y = ry || 0; soba.add(o); return o; };

    /* tepih kao igraliste */
    const tepih = N.platno(512, 384, c => {
      const kr = (x, y, r, b) => { c.fillStyle = b; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
      c.fillStyle = '#7ccf6b'; c.fillRect(0, 0, 512, 384);
      c.strokeStyle = '#8a8fa8'; c.lineWidth = 46; c.strokeRect(60, 56, 392, 272);
      c.strokeStyle = '#fff4d6'; c.lineWidth = 5; c.setLineDash([18, 16]); c.strokeRect(60, 56, 392, 272);
      kr(256, 192, 66, '#4db3ff'); kr(256, 192, 34, '#bde0fe');
      c.fillStyle = '#ffd23f'; c.strokeStyle = '#2a1530'; c.lineWidth = 6; c.beginPath();
      [[345, 172], [405, 172], [405, 145], [470, 192], [405, 239], [405, 212], [345, 212]].forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1]));
      c.closePath(); c.fill(); c.stroke();
      [[150, 130], [370, 140], [140, 260], [360, 255]].forEach(([x, y]) => { kr(x, y, 26, '#3fae5a'); kr(x, y - 8, 14, '#5fd97a'); });
    });
    const tp = new T.Mesh(new T.PlaneGeometry(17, 12), new T.MeshToonMaterial({ map: tepih }));
    tp.rotation.x = -Math.PI / 2; tp.position.set(1, 0.03, 1); tp.receiveShadow = true; soba.add(tp);

    /* krevet s plisanim zekom */
    const k = g(-13.6, -8.2);
    D(k, K(5, 1, 7.6, 0.3), 0xff9ec4, 0, 0.8, 0);
    D(k, K(4.6, 0.8, 7.2, 0.4), 0xfff4e6, 0, 1.5, 0);
    D(k, K(4.8, 0.5, 4.6, 0.25), 0xc084fc, 0, 2.0, 1.3); D(k, K(4.85, 0.55, 0.8, 0.25), 0xfff4e6, 0, 2.05, -0.9);
    D(k, K(3.4, 0.7, 1.7, 0.35), 0xbde0fe, 0, 2.15, -2.5);
    D(k, K(5.4, 3.4, 0.6, 0.3), 0xff7aa8, 0, 1.9, -3.9); D(k, K(5.4, 1.8, 0.5, 0.25), 0xff7aa8, 0, 1.1, 3.9);
    D(k, S(0.6), 0xfff4e6, 0.9, 2.7, -1.9); D(k, S(0.45), 0xfff4e6, 0.9, 3.5, -1.8);
    [0.65, 1.15].forEach(x => { D(k, S(0.18), 0xfff4e6, x, 4.2, -1.85, { s: [0.8, 2.4, 0.7] }); D(k, S(0.06), 0x2a1530, x, 3.6, -1.38, { obrub: 0 }); });

    /* prozor sa zvijezdama i zavjesama */
    const pr = g(4, -12.55);
    const nebo = N.platno(256, 256, c => {
      const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0d1238'); gr.addColorStop(1, '#4a3f8f'); c.fillStyle = gr; c.fillRect(0, 0, 256, 256);
      c.fillStyle = '#fff'; for (let i = 0; i < 60; i++) c.fillRect(N.slucaj() * 256, N.slucaj() * 220, 3, 3);
      c.fillStyle = '#fff2b0'; c.beginPath(); c.arc(80, 80, 36, 0, 7); c.fill();
    });
    const st = new T.Mesh(new T.PlaneGeometry(4.6, 3.8), new T.MeshBasicMaterial({ map: nebo })); st.position.set(0, 3.7, 0.4); pr.add(st);
    [[0, 5.75, 5.2, 0.4], [0, 1.65, 5.4, 0.45], [-2.45, 3.7, 0.4, 4.2], [2.45, 3.7, 0.4, 4.2], [0, 3.7, 0.18, 4]].forEach(a => D(pr, K(a[2], a[3], 0.45, 0.09), 0xf3e2c0, a[0], a[1], 0.2));
    [-3.3, 3.3].forEach(x => { for (let i = 0; i < 3; i++) D(pr, N.tokar([[0.01, 0], [0.45, 0.2], [0.28, 2.2], [0.36, 4.6], [0.01, 4.8]]), 0xc084fc, x + (i - 1) * 0.42, 1.1, 0.45); D(pr, S(0.3), 0xffd23f, x, 3.1, 0.9); });

    /* polica s igrackama */
    const p = g(-5, -11.6);
    D(p, K(6.4, 4.8, 1.4, 0.18), 0xf3e2c0, 0, 2.4, -0.3);
    for (let r = 0; r < 3; r++) {
      D(p, K(6, 0.25, 1.7, 0.1), 0x4db3ff, 0, 0.4 + r * 1.55, 0.05);
      for (let i = 0; i < 4; i++) { const x = -2.25 + i * 1.5, b = N.BOJE[(i + r * 2) % 5]; if ((i + r) % 2) D(p, S(0.45), b, x, 1 + r * 1.55, 0.4); else D(p, K(0.85, 0.85, 0.85, 0.14), b, x, 0.98 + r * 1.55, 0.4); }
    }

    /* kucica za lutke */
    const h = g(12.6, -10.4);
    D(h, K(5, 3.6, 2.4, 0.15), 0xff9ec4, 0, 1.9, 0);
    D(h, N.tokar([[3.6, 0], [0.01, 2.4]]), 0xe63d5a, 0, 3.7, 0, { s: [1, 1, 0.55] });
    [-1.5, 1.5].forEach(x => [1.2, 2.8].forEach(y => D(h, K(1, 0.95, 0.12, 0.05), 0xfff2b0, x, y, 1.22)));
    D(h, K(1.1, 1.8, 0.14, 0.06), 0x8a4b2a, 0, 1, 1.23); D(h, S(0.12), 0xffd23f, 0.3, 1, 1.35);

    /* radni sto i stolica uz desni zid */
    const r = g(14.6, -2.6, -Math.PI / 2);
    D(r, K(5, 0.35, 2.6, 0.15), 0xb97046, 0, 2.1, 0); [-2.2, 2.2].forEach(x => [-1, 1].forEach(z => D(r, V(0.16, 0.14, 2), 0x8a4b2a, x, 1, z)));
    D(r, K(1.6, 0.14, 1.2, 0.05), 0xfff4e6, -0.6, 2.36, 0.2, { r: [0, 0.2, 0] });
    D(r, V(0.45, 0.4, 0.8), 0x3fc1c9, 1.6, 2.7, -0.4); [0xff5d5d, 0xffd23f, 0x5fd97a].forEach((b, i) => D(r, V(0.07, 0.07, 1), b, 1.4 + i * 0.2, 3.35, -0.4, { r: [0, 0, 0.25 - i * 0.25] }));
    D(r, K(1.8, 0.3, 1.8, 0.14), 0xff7a59, 0, 1.2, 2.2); D(r, K(1.8, 1.8, 0.3, 0.14), 0xff7a59, 0, 2.2, 3);

    /* sator */
    const s = g(-13.8, 9.6, 0.5);
    D(s, N.tokar([[2.6, 0], [0.01, 4.4]]), 0x4db3ff, 0, 0, 0);
    D(s, N.tokar([[1.2, 0], [0.01, 2.3]]), 0x2a1530, 0, 0.05, 1.5, { s: [1, 1, 0.35], obrub: 0 });
    D(s, V(0.07, 0.07, 1.4), 0x8a4b2a, 0, 4.8, 0); D(s, K(1.2, 0.7, 0.1, 0.04), 0xffd23f, 0.65, 5.2, 0);

    /* konjic za ljuljanje */
    const z = g(13.4, 10.4, -0.5);
    [-0.7, 0.7].forEach(d => D(z, N.cijev([[-2, 0.8, d], [-1, 0.25, d], [0, 0.15, d], [1, 0.25, d], [2, 0.8, d]], 0.16), 0xe63d5a));
    D(z, K(2.6, 1.1, 1, 0.45), 0xc98a4b, 0, 1.8, 0);
    [-0.9, 0.9].forEach(x => [-0.45, 0.45].forEach(d => D(z, V(0.18, 0.18, 1.3), 0xc98a4b, x, 0.85, d)));
    D(z, K(0.8, 1.6, 0.8, 0.35), 0xc98a4b, 1.2, 2.7, 0, { r: [0, 0, -0.4] }); D(z, K(1.3, 0.75, 0.8, 0.35), 0xc98a4b, 1.75, 3.4, 0);
    D(z, K(0.4, 1.5, 0.3, 0.14), 0x6d3f27, 0.85, 3, 0, { r: [0, 0, -0.4] }); D(z, K(1, 0.3, 1.1, 0.14), 0x3fae5a, -0.1, 2.45, 0);

    /* kocke i baloni */
    [[-4, 11.3, 0xff5d5d, 0.3, 0.55], [-2.7, 11.6, 0x5fd97a, -0.4, 0.55], [-3.3, 11.4, 0xffd23f, 0.8, 1.65]].forEach(a => D(g(a[0], a[1], a[3]), K(1.1, 1.1, 1.1, 0.16), a[2], 0, a[4], 0));
    [[9.2, 0xff5d5d, 5.6], [10.4, 0x4db3ff, 6.4], [8.4, 0x5fd97a, 6.6]].forEach(([x, b, y]) => { const o = g(x, -11.4); D(o, S(0.75), b, 0, y, 0, { s: [1, 1.2, 1] }); D(o, N.cijev([[0, y - 0.9, 0], [0.2, y - 2.5, 0.1], [9.4 - x, 0.2, 0.2]], 0.04), 0xfff4d6, 0, 0, 0, { obrub: 0 }); });
  };
})(window.NBT);
