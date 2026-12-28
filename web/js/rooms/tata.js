/* Tatina soba: centralna prostorija. */
(function (N) {
  const T = THREE, D = N.dio, K = N.kutija, S = N.kugla, V = N.valjak;
  const W = 34, H = 26, ZID = 6.5, SIRINA_VRATA = 4.4;

  function ikona(g, ime) {
    g.lineWidth = 7; g.strokeStyle = '#2a1530'; g.lineJoin = g.lineCap = 'round';
    const elipsa = (x, y, a, b, boja) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fillStyle = boja; g.fill(); g.stroke(); };
    const put = (t, boja) => { g.beginPath(); t.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); g.fillStyle = boja; g.fill(); g.stroke(); };
    if (N.ikone && N.ikone[ime]) N.ikone[ime](elipsa, put, g);
    if (ime === 'macka') { put([[76, 112], [82, 48], [116, 88]], '#ff9f43'); put([[180, 112], [174, 48], [140, 88]], '#ff9f43'); elipsa(128, 130, 62, 52, '#ff9f43'); elipsa(104, 122, 9, 13, '#2a1530'); elipsa(152, 122, 9, 13, '#2a1530'); elipsa(128, 148, 9, 6, '#ff5f8f'); g.beginPath(); [[-1, 0], [-1, 1], [1, 0], [1, 1]].forEach(([s, k]) => { g.moveTo(128 + s * 24, 152 + k * 8); g.lineTo(128 + s * 82, 142 + k * 24); }); g.stroke(); }
    if (ime === 'kukavica') { put([[70, 108], [186, 108], [180, 204], [76, 204]], '#a9693f'); put([[54, 112], [128, 44], [202, 112]], '#e63d5a'); elipsa(128, 156, 34, 34, '#fff3d6'); g.beginPath(); g.moveTo(128, 134); g.lineTo(128, 156); g.lineTo(146, 164); g.stroke(); elipsa(128, 96, 17, 15, '#ffd23f'); }
    if (ime === 'papagaj') { put([[104, 150], [88, 212], [128, 176]], '#4db3ff'); elipsa(128, 130, 44, 62, '#3fae5a'); elipsa(134, 86, 36, 34, '#ff5d5d'); put([[160, 78], [200, 96], [164, 110]], '#ffd23f'); elipsa(142, 78, 6, 6, '#2a1530'); elipsa(116, 142, 18, 36, '#ffd23f'); }
    if (ime === 'pas') { elipsa(70, 128, 24, 56, '#7a4a2a'); elipsa(186, 128, 24, 56, '#7a4a2a'); elipsa(128, 122, 60, 60, '#c98a4b'); elipsa(128, 152, 36, 28, '#f3d9ae'); elipsa(106, 108, 9, 12, '#2a1530'); elipsa(150, 108, 9, 12, '#2a1530'); elipsa(128, 140, 14, 10, '#2a1530'); put([[118, 162], [138, 162], [128, 192]], '#ff5f8f'); }
    if (ime === 'tv') { put([[52, 84], [204, 84], [204, 196], [52, 196]], '#e63d5a'); put([[70, 102], [164, 102], [164, 178], [70, 178]], '#dff6ff'); elipsa(184, 118, 9, 9, '#ffd23f'); elipsa(184, 148, 9, 9, '#ffd23f'); g.beginPath(); g.moveTo(96, 40); g.lineTo(128, 84); g.lineTo(164, 40); g.stroke(); }
    if (ime === 'radio') { put([[50, 100], [206, 100], [206, 188], [50, 188]], '#ffa23f'); elipsa(96, 144, 28, 28, '#3a3350'); elipsa(170, 126, 11, 11, '#fff3d6'); elipsa(170, 162, 11, 11, '#fff3d6'); g.beginPath(); g.moveTo(150, 100); g.lineTo(196, 46); g.stroke(); }
    if (ime === 'vaza') { put([[104, 56], [152, 56], [144, 90], [182, 140], [160, 200], [96, 200], [74, 140], [112, 90]], '#4db3ff'); g.beginPath(); g.moveTo(130, 92); g.lineTo(114, 126); g.lineTo(140, 148); g.lineTo(122, 190); g.stroke(); }
  }

  /* veliki predmet pored polja; anim(u) ide od 0 do 1 kad neko stane na polje */
  function predmet(ime) {
    const g = new T.Group(), dio = new T.Group(); g.add(dio);
    const oko = (kam, x, y, z, r) => D(kam, S(r || 0.1), 0x2a1530, x, y, z, { obrub: 0 });
    D(g, V(1.5, 1.65, 0.2), 0xf3e2c0, 0, 0.1, 0);
    let anim;
    if (N.predmeti && N.predmeti[ime]) anim = N.predmeti[ime](g, dio, oko);
    if (ime === 'macka') {
      D(dio, S(0.9), 0xff9f43, 0, 0.95, -0.2, { s: [1, 0.95, 1.2] });
      const gl = new T.Group(); gl.position.set(0, 2, 0.45); dio.add(gl);
      D(gl, S(0.75), 0xff9f43, 0, 0, 0, { s: [1.1, 0.95, 1] });
      [-0.45, 0.45].forEach(x => { D(gl, N.tokar([[0.32, 0], [0.01, 0.6]]), 0xff9f43, x, 0.45, 0, { r: [0, 0, -x * 0.6] }); oko(gl, x * 0.6, 0.12, 0.68, 0.11); D(dio, S(0.3), 0xfff4e6, x * 1.1, 0.35, 0.75); });
      D(gl, S(0.3), 0xfff4e6, 0, -0.22, 0.58, { s: [1.3, 0.8, 1] }); D(gl, S(0.1), 0xff5f8f, 0, -0.1, 0.9, { obrub: 0 });
      const rep = new T.Group(); rep.position.set(0, 0.6, -1.1); dio.add(rep);
      D(rep, N.cijev([[0, 0, 0], [0.8, 0.2, -0.3], [1.2, 1.2, -0.2], [0.9, 2, 0]], 0.2), 0xe8842c); D(rep, S(0.24), 0xfff4e6, 0.9, 2, 0);
      anim = u => { const k = Math.sin(u * Math.PI); dio.position.y = k * 1.6; dio.scale.y = 1 + k * 0.25; rep.rotation.z = Math.sin(u * 30) * 0.5 * k; };
    }
    if (ime === 'kukavica') {
      D(dio, K(1.8, 2.6, 1, 0.2), 0x9a5a36, 0, 1.5, 0);
      [-0.55, 0.55].forEach(x => D(dio, K(1.6, 0.3, 1.3, 0.14), 0xe63d5a, x, 3.15, 0, { r: [0, 0, x > 0 ? -0.7 : 0.7] }));
      D(dio, V(0.65, 0.65, 0.15), 0xfff4e6, 0, 1.3, 0.55, { r: [Math.PI / 2, 0, 0] });
      D(dio, K(0.08, 0.45, 0.06, 0.02), 0x2a1530, 0, 1.48, 0.68, { obrub: 0 }); D(dio, K(0.35, 0.08, 0.06, 0.02), 0x2a1530, 0.15, 1.3, 0.68, { obrub: 0 });
      D(dio, V(0.4, 0.4, 0.1), 0x3b2030, 0, 2.45, 0.52, { r: [Math.PI / 2, 0, 0] });
      const pt = new T.Group(); pt.position.set(0, 2.45, 0.3); dio.add(pt);
      D(pt, S(0.34), 0xffd23f, 0, 0, 0); D(pt, N.tokar([[0.14, 0], [0.01, 0.35]]), 0xff8c2a, 0, 0, 0.3, { r: [Math.PI / 2, 0, 0] }); oko(pt, -0.13, 0.1, 0.3, 0.06); oko(pt, 0.13, 0.1, 0.3, 0.06);
      anim = u => { pt.position.z = 0.3 + Math.max(0, Math.sin(u * Math.PI * 4)) * 1.1; dio.rotation.z = Math.sin(u * 40) * 0.05 * Math.sin(u * Math.PI); };
    }
    if (ime === 'papagaj') {
      D(g, V(0.14, 0.14, 1.8), 0x8a4b2a, 0, 1, 0); D(g, V(0.12, 0.12, 2), 0x8a4b2a, 0, 1.9, 0, { r: [0, 0, Math.PI / 2] });
      dio.position.y = 1.9;
      D(dio, S(0.6), 0x3fae5a, 0, 0.75, 0, { s: [0.95, 1.3, 0.9] }); D(dio, S(0.52), 0xff5d5d, 0, 1.75, 0.1);
      D(dio, N.tokar([[0.24, 0], [0.16, 0.25], [0.01, 0.55]]), 0xffd23f, 0, 1.68, 0.5, { r: [2.0, 0, 0] });
      [-0.22, 0.22].forEach(x => { D(dio, S(0.16), 0xffffff, x, 1.9, 0.47); oko(dio, x, 1.9, 0.63, 0.07); });
      const krila = [-1, 1].map(x => { const k = new T.Group(); k.position.set(x * 0.5, 1.15, 0); dio.add(k); D(k, S(0.45), 0x4db3ff, x * 0.12, -0.45, 0, { s: [0.45, 1.3, 0.9] }); return { k, x }; });
      D(dio, N.cijev([[0, 0.3, -0.3], [0, -0.3, -0.7], [0, -1, -0.8]], 0.17), 0x4db3ff);
      anim = u => { const k = Math.sin(u * Math.PI); krila.forEach(w => { w.k.rotation.z = w.x * k * (1.3 + Math.sin(u * 45) * 0.8); }); dio.position.y = 1.9 + k * 0.9; };
    }
    if (ime === 'vaza') {
      D(g, V(1, 1.1, 0.25), 0xb97046, 0, 1.45, 0); D(g, V(0.22, 0.3, 1.3), 0x9a5a36, 0, 0.75, 0);
      dio.position.y = 1.58;
      D(dio, N.tokar([[0.01, 0], [0.5, 0], [0.85, 0.6], [0.7, 1.1], [0.3, 1.5], [0.45, 1.9], [0.01, 1.85]]), 0x4db3ff);
      [[-0.45, 2.6, 0xff5d5d], [0.1, 2.95, 0xffd23f], [0.55, 2.5, 0xc084fc]].forEach(([x, y, b]) => { D(dio, N.cijev([[0, 1.6, 0], [x * 0.5, 2.1, 0], [x, y, 0]], 0.06), 0x3fae5a, 0, 0, 0, { obrub: 0 }); D(dio, S(0.3), b, x, y, 0); D(dio, S(0.12), 0xfff4d6, x, y, 0.27, { obrub: 0 }); });
      anim = u => { const k = Math.sin(u * Math.PI); dio.rotation.z = Math.sin(u * 22) * 0.6 * k; dio.position.y = 1.58 + Math.abs(Math.sin(u * 22)) * 0.2 * k; };
    }
    if (ime === 'pas') {
      D(dio, S(0.85), 0xc98a4b, 0, 0.9, -0.3, { s: [1, 0.95, 1.25] });
      const gl = new T.Group(); gl.position.set(0, 2, 0.45); dio.add(gl);
      D(gl, S(0.72), 0xc98a4b, 0, 0, 0); D(gl, S(0.42), 0xf3d9ae, 0, -0.2, 0.55, { s: [1.1, 0.85, 1] }); D(gl, S(0.15), 0x2a1530, 0, -0.02, 0.95, { obrub: 0 });
      const usi = [-1, 1].map(x => { const u = new T.Group(); u.position.set(x * 0.55, 0.45, 0); gl.add(u); D(u, S(0.34), 0x7a4a2a, x * 0.2, -0.4, 0, { s: [0.65, 1.5, 0.8] }); oko(gl, x * 0.26, 0.18, 0.65, 0.11); return { u, x }; });
      [-0.55, 0.55].forEach(x => D(dio, S(0.3), 0xf3d9ae, x, 0.35, 0.65));
      const rp = new T.Group(); rp.position.set(0, 1, -1.3); dio.add(rp); D(rp, N.cijev([[0, 0, 0], [0, 0.6, -0.5], [0, 1.2, -0.4]], 0.17), 0x7a4a2a);
      anim = u => { const k = Math.sin(u * Math.PI); dio.position.y = Math.abs(Math.sin(u * Math.PI * 3)) * 0.8; gl.rotation.x = -k * 0.4; usi.forEach(a => { a.u.rotation.z = a.x * k * 1.1; }); rp.rotation.z = Math.sin(u * 40) * 0.7 * k; };
    }
    if (ime === 'tv') {
      D(g, K(3.6, 0.9, 1.8, 0.25), 0x8a4b2a, 0, 0.6, 0);
      dio.position.y = 1.05;
      D(dio, K(3.2, 2.5, 1.3, 0.45), 0xe63d5a, 0, 1.3, 0);
      const slika = klaun => N.platno(256, 192, c => {
        c.fillStyle = klaun ? '#ffd23f' : '#1d2b4f'; c.fillRect(0, 0, 256, 192);
        if (!klaun) return;
        const kr = (x, y, r, b) => { c.fillStyle = b; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
        [[62, 70], [50, 110], [194, 70], [206, 110]].forEach(a => kr(a[0], a[1], 28, '#3fae5a'));
        kr(128, 104, 68, '#fff'); kr(104, 84, 9, '#2a1530'); kr(152, 84, 9, '#2a1530'); kr(128, 108, 19, '#ff3b4f');
        c.strokeStyle = '#c0143c'; c.lineWidth = 12; c.beginPath(); c.arc(128, 112, 38, 0.3, 2.84); c.stroke();
      });
      const tamno = slika(false), klaun = slika(true);
      const ekran = new T.Mesh(new T.PlaneGeometry(2.5, 1.85), new T.MeshBasicMaterial({ map: tamno })); ekran.position.set(0, 1.35, 0.67); dio.add(ekran);
      [-0.7, 0.7].forEach(x => { D(dio, V(0.06, 0.06, 1.3), 0xc9d3e6, x * 0.7, 3, 0, { r: [0, 0, -x * 0.7] }); D(dio, S(0.18), 0xffd23f, x * 1.3, 3.5, 0); });
      anim = u => { const ukljucen = u < 0.98; ekran.material.map = ukljucen ? klaun : tamno; const k = Math.sin(u * Math.PI); dio.rotation.z = Math.sin(u * 30) * 0.06 * k; dio.position.y = 1.05 + Math.abs(Math.sin(u * 18)) * 0.25 * k; };
    }
    if (ime === 'radio') {
      D(g, V(1.2, 1.2, 0.25), 0xb97046, 0, 1.3, 0); D(g, V(0.22, 0.32, 1.2), 0x9a5a36, 0, 0.7, 0);
      dio.position.y = 1.42;
      D(dio, K(2.3, 1.5, 0.9, 0.4), 0xffa23f, 0, 0.8, 0);
      D(dio, V(0.48, 0.48, 0.12), 0x3a3350, -0.5, 0.75, 0.45, { r: [Math.PI / 2, 0, 0] });
      [1.05, 0.55].forEach(y => D(dio, S(0.17), 0xfff4e6, 0.6, y, 0.48));
      D(dio, V(0.05, 0.05, 1.5), 0xc9d3e6, 0.8, 2.1, 0, { r: [0, 0, -0.45] });
      const nt = N.platno(128, 128, c => { c.font = 'bold 110px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = '#2a1530'; c.strokeText('\u266B', 64, 68); c.fillStyle = '#ffd23f'; c.fillText('\u266B', 64, 68); });
      const note = [0, 1, 2].map(() => { const n = new T.Sprite(new T.SpriteMaterial({ map: nt, transparent: true, depthWrite: false })); n.visible = false; g.add(n); return n; });
      anim = u => { const k = Math.sin(u * Math.PI); dio.scale.set(1 + Math.abs(Math.sin(u * 25)) * 0.2 * k, 1 - Math.abs(Math.sin(u * 25)) * 0.1 * k, 1); note.forEach((n, i) => { const v = (u * 2 + i / 3) % 1; n.visible = u < 0.98; n.position.set((i - 1) * 1.2 + Math.sin(v * 7) * 0.3, 2.8 + v * 2.5, 0); n.scale.set(1.2, 1.2, 1); n.material.opacity = k; }); };
    }
    return { g, anim };
  }

  /* jedno polje puta; boja ide redom kroz cijelu kucu */
  function polje(kam, i, x, z, kut, buka) {
    const oblik = new T.Shape(), tocke = [];
    for (let k = 0; k < 9; k++) {
      const a = k / 9 * Math.PI * 2, r = 0.86 + N.slucaj() * 0.2;
      tocke.push(new T.Vector2(Math.cos(a) * r, Math.sin(a) * r * 0.82));
    }
    oblik.moveTo(tocke[0].x, tocke[0].y);
    oblik.splineThru(tocke.slice(1).concat(tocke[0]));
    const geo = new T.ExtrudeGeometry(oblik, { depth: 0.14, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.09, bevelSegments: 3 });
    geo.rotateX(-Math.PI / 2);
    D(kam, geo, 0xfff4d6, x, 0.12, z, { r: [0, kut, 0], s: [1.75, 0.9, 1.75], obrub: 0.07 });
    D(kam, geo, N.BOJE[i % N.BOJE.length], x, 0.2, z, { r: [0, kut, 0], s: [1.42, 1, 1.42], obrub: 0 });
    if (!buka) return;
    const tex = N.platno(256, 256, g => {
      g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill();
      g.save(); g.translate(128, 122); g.scale(0.92, 0.92); g.translate(-128, -128); ikona(g, buka[0]); g.restore();
      g.fillStyle = '#2a1530'; g.beginPath(); g.arc(204, 204, 46, 0, 7); g.fill();
      g.fillStyle = '#ffe14a'; g.font = 'bold 62px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(buka[1], 204, 207);
    });
    const zn = new T.Mesh(new T.PlaneGeometry(1.7, 1.7), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, color: 0xf2ead8 }));
    zn.rotation.x = -Math.PI / 2; zn.position.set(x, 0.47, z); kam.add(zn);
  }

  /* hodnik (staza) izmedju dvije sobe */
  function hodnik(scena, x, z, vodoravno) {
    const kam = new T.Group(), d = vodoravno ? 4 : 8; kam.position.set(x, 0, z); if (vodoravno) kam.rotation.y = Math.PI / 2; scena.add(kam);
    D(kam, K(5.6, 1, d, 0.25), 0x8a5a3c, 0, -0.55, 0, { sjena: false, obrub: 0.1 });
    D(kam, K(3.8, 0.12, d + 0.1, 0.05), 0xc0436a, 0, -0.02, 0, { sjena: false, obrub: 0 });
    [-2.6, 2.6].forEach(dx => (vodoravno ? [-1.2, 1.2] : [-3, 0, 3]).forEach(dz => { D(kam, V(0.16, 0.2, 1.3), 0x6d3f27, dx, 0.6, dz); D(kam, S(0.28), 0xffd23f, dx, 1.4, dz); }));
  }

  /* strelice na podu pokazuju smjer izmedju polja */
  function strelice(scena, polja) {
    const tex = N.platno(128, 128, c => {
      c.lineJoin = c.lineCap = 'round';
      const v = () => { c.beginPath(); c.moveTo(28, 84); c.lineTo(64, 44); c.lineTo(100, 84); c.stroke(); };
      c.strokeStyle = '#2a1530'; c.lineWidth = 34; v(); c.strokeStyle = '#fff4d6'; c.lineWidth = 18; v();
    });
    const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.85, color: 0xe8dfc8 });
    const geo = new T.PlaneGeometry(1.5, 1.5);
    for (let i = 0; i < polja.length - 1; i++) {
      const a = polja[i], b = polja[i + 1], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
      const n = Math.max(1, Math.floor((d - 3.6) / 1.7) + 1);
      for (let k = 0; k < n; k++) {
        const u = n === 1 ? 0.5 : (2 + (d - 4) * k / (n - 1)) / d;
        const g = new T.Group(); g.position.set(a.x + dx * u, a.y + (b.y - a.y) * u - 0.33, a.z + dz * u); g.rotation.y = Math.atan2(-dx, -dz); scena.add(g);
        const m = new T.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; g.add(m);
      }
    }
  }

  /* velika startna ploha sa 7 mjesta */
  function startPloha(scena, p) {
    D(scena, K(8.2, 0.44, 5.8, 0.2), 0x3fd16a, p.x + 1.6, 0.22, p.z, { obrub: 0.09 });
    const geo = new T.CircleGeometry(0.75, 28), mat = new T.MeshBasicMaterial({ color: 0xfff4d6 });
    N.START.forEach(([x, z]) => { const m = new T.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.set(p.x + x, 0.455, p.z + z); scena.add(m); });
  }

  /* veliki natpis za START i CILJ */
  function oznaka(scena, p, tekst, boja) {
    if (tekst === 'START') startPloha(scena, p);
    else {
      const prsten = new T.Mesh(new T.RingGeometry(2, 2.6, 40), new T.MeshBasicMaterial({ color: boja }));
      prsten.rotation.x = -Math.PI / 2; prsten.position.set(p.x, 0.11, p.z); scena.add(prsten);
    }
    const tex = N.platno(384, 160, c => {
      c.fillStyle = '#2a1530'; c.fillRect(0, 0, 384, 160);
      c.fillStyle = boja; c.fillRect(12, 12, 360, 136);
      if (tekst === 'CILJ') for (let i = 0; i < 24; i++) { c.fillStyle = i % 2 ? '#fff' : '#2a1530'; c.fillRect(12 + i * 15, 12, 15, 15); c.fillStyle = i % 2 ? '#2a1530' : '#fff'; c.fillRect(12 + i * 15, 133, 15, 15); }
      c.fillStyle = '#2a1530'; c.font = 'bold 88px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tekst, 192, 82);
    });
    const s = new T.Sprite(new T.SpriteMaterial({ map: tex, depthTest: false }));
    s.position.set(tekst === 'CILJ' ? p.x : p.x + 1.4, tekst === 'CILJ' ? 9 : 4.5, tekst === 'CILJ' ? p.z : p.z - 3.8); s.scale.set(5.4, 2.25, 1); s.renderOrder = 5; scena.add(s);
  }

  /* cijeli put kroz kucu: polja i predmeti u mjerama kuce; staza nosi i tocke hodnika za strelice */
  function put(scena) {
    const polja = [], predmeti = {}, buke = {}, staza = [];
    /* stalan slucaj: put je isti pri svakom otvaranju i na svakom uredjaju */
    let sj = 20261226; const rnd = () => (sj = (sj * 16807) % 2147483647) / 2147483647;
    const dodaj = (x, z, kut, buka, y) => {
      const i = polja.length, v = new T.Vector3(x, y || 0.42, z);
      const g = new T.Group(); g.position.y = (y || 0.42) - 0.42; scena.add(g);
      polje(g, i, x, z, kut, buka);
      polja.push(v); staza.push(v);
      if (!buka) return;
      buke[i] = buka;
      const pr = predmet(buka[0]); pr.g.position.set(buka[3], 0, buka[4]); scena.add(pr.g); predmeti[i] = pr;
    };
    N.OBILAZAK.forEach((korak, rb) => {
      if (typeof korak !== 'string') { hodnik(scena, korak[0], korak[1], korak[2]); staza.push(new T.Vector3(korak[0], 0.42, korak[1])); return; }
      const o = N.SOBE[korak];
      const kriva = new T.CatmullRomCurve3(o.put.map(p => new T.Vector3(p[0] + o.x, 0, p[1] + o.z)));
      if (rb === 0) { const p = kriva.getPointAt(0); dodaj(p.x, p.z, 0); }
      o.polja.forEach((m, j) => {
        const b = o.buka[j], buka = b && [b[0], b[1], 0, b[2][0] + o.x, b[2][1] + o.z];
        if (typeof m === 'number') { const p = kriva.getPointAt(m), t = kriva.getTangentAt(m); dodaj(p.x, p.z, Math.atan2(-t.z, t.x), buka); }
        else dodaj(m[0] + o.x, m[1] + o.z, rnd() * 6.28, buka, m[2]);
      });
      if (rb === N.OBILAZAK.length - 1) { const p = kriva.getPointAt(1); dodaj(p.x, p.z, 0); }
    });
    strelice(scena, staza);
    oznaka(scena, polja[0], 'START', '#3fd16a');
    oznaka(scena, polja[polja.length - 1], 'CILJ', '#ffd23f');
    return { polja, predmeti, buke };
  }

  function podIZidovi(soba, stil) {
    const pod = N.platno(512, 512, g => {
      for (let r = 0; r < 8; r++) for (let x = -(r % 3) * 90; x < 512; x += 256) {
        g.fillStyle = stil.pod[Math.floor(N.slucaj() * 4)];
        g.fillRect(x, r * 64, 256, 64);
        g.strokeStyle = '#6d3f27'; g.lineWidth = 4; g.strokeRect(x, r * 64, 256, 64);
        g.strokeStyle = 'rgba(80,40,20,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 20, r * 64 + 20); g.bezierCurveTo(x + 90, r * 64 + 8, x + 140, r * 64 + 40, x + 230, r * 64 + 24); g.stroke();
      }
    }, [4, 3]);
    D(soba, new T.BoxGeometry(W, 1, H), N.mat(0xffffff, { map: pod }), 0, -0.5, 0, { obrub: 0.12, sjena: false });
    const tapeta = N.platno(256, 256, g => {
      g.fillStyle = stil.tapeta[0]; g.fillRect(0, 0, 256, 256);
      g.fillStyle = stil.tapeta[1]; g.fillRect(0, 0, 64, 256); g.fillRect(128, 0, 64, 256);
      g.fillStyle = '#ffe9a3';
      [[32, 50], [96, 180], [160, 90], [224, 215]].forEach(([x, y]) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 7 - 1.57, r = i % 2 ? 6 : 15; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); });
    }, [1, 1]);
    const zid = (duz, x, z, ry) => {
      if (duz < 0.5) return;
      const m = tapeta.clone(); m.needsUpdate = true; m.repeat.set(duz / 5, ZID / 5);
      D(soba, new T.BoxGeometry(duz, ZID, 0.7), N.mat(0xffffff, { map: m }), x, ZID / 2, z, { r: [0, ry, 0], obrub: 0.09 });
      D(soba, K(duz + 0.1, 0.7, 0.95, 0.2), 0xf3e2c0, x, 0.35, z, { r: [0, ry, 0] });
      D(soba, K(duz + 0.2, 0.45, 1, 0.2), 0xf3e2c0, x, ZID, z, { r: [0, ry, 0] });
    };
    const okvirVrata = 0x8a4b2a;
    /* zadnji zid, po potrebi s otvorom na mjestu x = stil.gore */
    if (stil.gore === undefined) zid(W, 0, -H / 2, 0);
    else {
      const a = stil.gore - SIRINA_VRATA / 2, b = stil.gore + SIRINA_VRATA / 2;
      zid(a + W / 2, (-W / 2 + a) / 2, -H / 2, 0); zid(W / 2 - b, (b + W / 2) / 2, -H / 2, 0);
      [a, b].forEach(x => D(soba, K(0.55, ZID + 0.4, 1.1), okvirVrata, x, ZID / 2, -H / 2));
      D(soba, K(5, 0.6, 1.1), okvirVrata, stil.gore, ZID, -H / 2);
    }
    /* bocni zidovi: broj = vrata na tom z */
    [[-W / 2, stil.lijevo], [W / 2, stil.desno]].forEach(([x, v]) => {
      if (v === undefined) return zid(H, x, 0, Math.PI / 2);
      const a = v - SIRINA_VRATA / 2, b = v + SIRINA_VRATA / 2;
      zid(a + H / 2, x, (-H / 2 + a) / 2, Math.PI / 2);
      zid(H / 2 - b, x, (b + H / 2) / 2, Math.PI / 2);
      [a, b].forEach(z => D(soba, K(1.1, ZID + 0.4, 0.55), okvirVrata, x, ZID / 2, z));
      D(soba, K(1.1, 0.6, 5), okvirVrata, x, ZID, v);
      const kr = new T.Group(); kr.position.set(x + (x < 0 ? 0.3 : -0.3), 0, a + 0.3); kr.rotation.y = x < 0 ? 2.75 : -2.75; soba.add(kr);
      D(kr, K(0.3, 5.6, 3.8, 0.12), 0xc0764a, 0, 2.9, 1.9);
      [4.1, 1.6].forEach(y => D(kr, K(0.45, 1.9, 2.8, 0.15), 0xd48a58, 0, y, 1.9));
      D(kr, S(0.22), 0xffd23f, 0.35, 2.9, 3.3); D(kr, S(0.22), 0xffd23f, -0.35, 2.9, 3.3);
    });
  }

  function namjestaj(soba) {
    const g = (x, z, ry) => { const o = new T.Group(); o.position.set(x, 0, z); o.rotation.y = ry || 0; soba.add(o); return o; };
    const tepih = N.platno(512, 384, c => {
      ['#7c2d57', '#ffd98a', '#c0436a', '#ffd98a', '#e0607a'].forEach((b, i) => { c.fillStyle = b; c.beginPath(); c.ellipse(256, 192, 254 - i * 26, 190 - i * 22, 0, 0, 7); c.fill(); });
    });
    const tp = new T.Mesh(new T.PlaneGeometry(15, 13), new T.MeshToonMaterial({ map: tepih, transparent: true }));
    tp.rotation.x = -Math.PI / 2; tp.position.set(0, 0.03, 1.5); tp.receiveShadow = true; soba.add(tp);

    /* prozor s mjesecom */
    const pr = g(9, -12.55);
    const nebo = N.platno(256, 256, c => {
      const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0d1238'); gr.addColorStop(1, '#35408a'); c.fillStyle = gr; c.fillRect(0, 0, 256, 256);
      c.fillStyle = '#fff'; for (let i = 0; i < 50; i++) c.fillRect(N.slucaj() * 256, N.slucaj() * 200, 3, 3);
      c.fillStyle = '#fff2b0'; c.beginPath(); c.arc(170, 80, 40, 0, 7); c.fill();
      c.fillStyle = '#1b2158'; c.beginPath(); c.arc(152, 68, 36, 0, 7); c.fill();
    });
    const st = new T.Mesh(new T.PlaneGeometry(4.6, 3.8), new T.MeshBasicMaterial({ map: nebo })); st.position.set(0, 3.7, 0.4); pr.add(st);
    [[0, 5.75, 5.2, 0.4], [0, 1.65, 5.4, 0.45], [0, 3.7, 4.8, 0.18], [-2.45, 3.7, 0.4, 4.2], [2.45, 3.7, 0.4, 4.2], [0, 3.7, 0.18, 4]].forEach(a => D(pr, K(a[2], a[3], 0.45, 0.09), 0xf3e2c0, a[0], a[1], 0.2));
    [-3.3, 3.3].forEach(x => { for (let i = 0; i < 3; i++) D(pr, N.tokar([[0.01, 0], [0.45, 0.2], [0.28, 2.2], [0.36, 4.6], [0.01, 4.8]]), 0xff7a8a, x + (i - 1) * 0.42, 1.1, 0.45); D(pr, S(0.3), 0xffd23f, x, 3.1, 0.9); });
    D(pr, N.cijev([[-4.4, 6.0, 0.5], [0, 6.2, 0.5], [4.4, 6.0, 0.5]], 0.13), 0xffd23f);

    /* ormar */
    const o = g(-10.5, -11.2);
    D(o, K(6, 5.8, 2.6, 0.3), 0x9a5a36, 0, 3.1, 0);
    D(o, K(6.5, 0.5, 3, 0.22), 0xb97046, 0, 6.15, 0);
    [-1.45, 1.45].forEach(x => { D(o, K(2.65, 4.9, 0.3, 0.15), 0xb97046, x, 3.15, 1.3); D(o, K(1.8, 3.9, 0.2, 0.1), 0xc98255, x, 3.15, 1.46); D(o, S(0.2), 0xffd23f, x > 0 ? 0.45 : -0.45, 3.1, 1.65); });
    [-2.5, 2.5].forEach(x => D(o, S(0.45), 0x6d3f27, x, 0.25, 0.9));
    D(o, K(2.2, 0.9, 1.6, 0.3), 0x4db3ff, -1.2, 6.85, 0); D(o, K(1.5, 0.8, 1.3, 0.3), 0xffd23f, 1.4, 6.8, 0.2);

    /* slike na zidu */
    [[0.2, 4.6, 0xffb3c1], [15, 4.2, 0xa8e6cf]].forEach(([x, y, b]) => {
      const s = g(x, -12.5);
      D(s, K(2.4, 2, 0.3, 0.14), 0xffc94d, 0, y, 0.1); D(s, new T.BoxGeometry(1.9, 1.5, 0.1), b, 0, y, 0.25, { obrub: 0 });
      D(s, S(0.34), 0xffd9b3, 0, y + 0.15, 0.33, { s: [1, 1, 0.3], obrub: 0.04 }); D(s, S(0.55), 0x4a4f96, 0, y - 0.55, 0.3, { s: [1, 0.55, 0.3], obrub: 0 });
    });

    /* nocni ormaric, lampa i budilnik */
    const n = g(9.3, -10.4);
    D(n, K(2.8, 2.2, 2.4, 0.25), 0x9a5a36, 0, 1.25, 0); D(n, K(3.1, 0.3, 2.7, 0.15), 0xb97046, 0, 2.45, 0);
    D(n, K(2.2, 0.8, 0.2, 0.1), 0xc98255, 0, 1.6, 1.22); D(n, S(0.17), 0xffd23f, 0, 1.6, 1.42);
    D(n, N.tokar([[0.01, 0], [0.55, 0], [0.2, 0.25], [0.42, 0.7], [0.12, 1.2], [0.1, 1.6], [0.01, 1.6]]), 0x3fc1c9, -0.7, 2.6, -0.4);
    D(n, N.tokar([[1.0, 0], [0.55, 1.1], [0.01, 1.12]]), N.mat(0xffe3a0, { emissive: 0xc98a20, side: T.DoubleSide }), -0.7, 3.9, -0.4, { sjena: false });
    const sat = new T.Group(); sat.position.set(0.7, 3.2, 0.4); n.add(sat);
    D(sat, V(0.6, 0.6, 0.45), 0xe63d5a, 0, 0, 0, { r: [Math.PI / 2, 0, 0] });
    D(sat, V(0.46, 0.46, 0.1), 0xfffaf0, 0, 0, 0.25, { r: [Math.PI / 2, 0, 0], obrub: 0 });
    D(sat, K(0.07, 0.34, 0.06, 0.02), 0x2a1530, 0, 0.14, 0.33, { obrub: 0 }); D(sat, K(0.26, 0.07, 0.06, 0.02), 0x2a1530, 0.11, 0, 0.33, { obrub: 0 });
    [-0.42, 0.42].forEach(x => { D(sat, S(0.27), 0xffd23f, x, 0.62, 0, { s: [1, 0.75, 1] }); D(sat, V(0.08, 0.08, 0.3), 0x6d3f27, x * 0.9, -0.65, 0, { r: [0, 0, x] }); });
    D(sat, S(0.13), 0x6d3f27, 0, 0.78, 0);

    /* fotelja s medom */
    const f = g(-13.6, -3.5, 1.2);
    D(f, K(3.6, 1.3, 3, 0.55), 0x2fa58a, 0, 0.95, 0); D(f, K(3.6, 3, 1, 0.5), 0x2fa58a, 0, 2.4, -1.3);
    [-1.8, 1.8].forEach(x => D(f, K(0.9, 1.9, 3.1, 0.42), 0x3cbfa1, x, 1.4, 0));
    D(f, S(0.7), 0xc98a4b, 0, 2.3, 0.1, { s: [1, 1.1, 0.9] }); D(f, S(0.55), 0xc98a4b, 0, 3.35, 0.2);
    [-0.4, 0.4].forEach(x => { D(f, S(0.2), 0xc98a4b, x, 3.82, 0.15); D(f, S(0.28), 0xc98a4b, x * 1.7, 2.5, 0.55); D(f, S(0.3), 0xc98a4b, x * 1.3, 1.75, 0.8); D(f, S(0.07), 0x2a1530, x * 0.5, 3.45, 0.72, { obrub: 0 }); });
    D(f, S(0.24), 0xf3d9ae, 0, 3.18, 0.68); D(f, S(0.09), 0x2a1530, 0, 3.25, 0.92, { obrub: 0 });

    /* kutija s igrackama, kocke, papuce, biljka, carape */
    const k = g(14.2, 9, -0.4);
    D(k, K(3.4, 1.8, 2.4, 0.3), 0xff7a59, 0, 0.95, 0); D(k, K(3.7, 0.35, 2.7, 0.15), 0xffd23f, 0, 1.95, 0);
    D(k, S(0.75), 0x4db3ff, -0.8, 2.5, 0); D(k, N.tokar([[0.01, 0], [0.6, 0.1], [0.3, 1.2], [0.01, 1.7]]), 0x5fd97a, 0.8, 1.9, 0.2); D(k, S(0.4), 0xc084fc, 0.1, 2.3, -0.5);
    [[-13, 10.2, 0xff5d5d, 0.3], [-11.6, 10.7, 0x5fd97a, -0.5], [-12.4, 10.4, 0x4db3ff, 0.9]].forEach((b, i) => D(g(b[0], b[1], b[3]), K(1.1, 1.1, 1.1, 0.16), b[2], 0, i === 2 ? 1.65 : 0.55, 0));
    [-0.6, 0.6].forEach(x => { const p = g(5.6 + x, 2.6, x * 0.3); D(p, K(0.9, 0.35, 1.7, 0.17), 0x8a5cd0, 0, 0.2, 0); D(p, S(0.55), 0xa77bea, 0, 0.45, 0.35, { s: [0.9, 0.75, 1] }); D(p, S(0.2), 0xfff4d6, 0, 0.85, 0.65); });
    const b = g(14.6, -11);
    D(b, N.tokar([[0.01, 0], [0.8, 0], [1.1, 1.5], [1.25, 1.6], [1.1, 1.75], [0.01, 1.7]]), 0xd9653b);
    for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.5 + (i % 3) * 0.3; D(b, S(0.55), i % 2 ? 0x3fae5a : 0x5fd97a, Math.cos(a) * r, 2.4 + i * 0.2, Math.sin(a) * r, { s: [0.7, 1.4, 0.45], r: [Math.sin(a) * 0.6, a, -Math.cos(a) * 0.6] }); }
    D(soba, N.cijev([[4.5, 0.2, 10.6], [5.5, 0.2, 11.2], [6.4, 0.2, 10.8], [6.5, 0.2, 10.1]], 0.3), 0xfff4d6);
    D(soba, N.cijev([[4.5, 0.21, 10.6], [5.1, 0.21, 10.95]], 0.32), 0xff5d5d, 0, 0, 0, { obrub: 0 });
  }

  /* krevet i tata; vraca dijelove koji se animiraju */
  function tata(soba) {
    const k = new T.Group(); k.position.set(0, 0, -1); soba.add(k);
    const DRVO = 0x8a4b2a, KOZA = 0xf7bf92, KOSA = 0x4a2c1d;
    D(k, K(7, 1.2, 9, 0.3), DRVO, 0, 0.9, 0);
    D(k, K(6.6, 0.9, 8.6, 0.4), 0xfff4e6, 0, 1.75, 0);
    D(k, K(7.4, 4, 0.8, 0.4), DRVO, 0, 2.3, -4.6); D(k, K(7.4, 2.2, 0.7, 0.33), DRVO, 0, 1.4, 4.6);
    D(k, N.cijev([[-3.5, 4.2, -4.6], [-1.8, 4.9, -4.6], [0, 5.2, -4.6], [1.8, 4.9, -4.6], [3.5, 4.2, -4.6]], 0.3), 0xa85f37);
    [-3.7, 3.7].forEach(x => [-4.6, 4.6].forEach(z => { D(k, V(0.35, 0.42, z < 0 ? 4.6 : 3), DRVO, x, z < 0 ? 2.3 : 1.5, z); D(k, S(0.5), 0xa85f37, x, z < 0 ? 4.8 : 3.2, z); }));
    D(k, K(4.6, 0.8, 2.1, 0.4), 0xd9f0ff, 0, 2.45, -3);

    const tijelo = new T.Group(); tijelo.position.set(0, 2.2, -1.6); k.add(tijelo);
    const prekrivac = N.platno(256, 256, c => {
      const b = ['#4db3ff', '#ffd23f', '#ff7a8a', '#5fd97a', '#c084fc'];
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
        c.fillStyle = b[(x + y * 2) % 5]; c.fillRect(x * 64, y * 64, 64, 64);
        c.strokeStyle = '#fff4d6'; c.lineWidth = 3; c.setLineDash([7, 6]); c.strokeRect(x * 64 + 6, y * 64 + 6, 52, 52);
      }
    });
    const deka = N.mat(0xffffff, { map: prekrivac });
    const trbuh = new T.Group(); tijelo.add(trbuh);
    /* jorgan: jedna mekana povrsina s ispupcenjima za trbuh i stopala */
    const jg = new T.PlaneGeometry(7.1, 5.8, 56, 48); jg.rotateX(-Math.PI / 2);
    const jp = jg.attributes.position, brdo = (x, z, a, b, h) => h * Math.exp(-((x / a) ** 2 + (z / b) ** 2));
    for (let i = 0; i < jp.count; i++) {
      const x = jp.getX(i), z = jp.getZ(i);
      const rub = Math.min(1, (3.55 - Math.abs(x)) / 0.55, (2.9 - z) / 0.45);
      const visina = 0.45 + brdo(x, z + 0.9, 2, 1.7, 1.3) + brdo(x - 1, z - 2, 0.6, 0.7, 0.75) + brdo(x + 1, z - 2, 0.6, 0.7, 0.75) + Math.sin(x * 2.3 + z) * 0.05;
      jp.setY(i, -0.55 + (visina + 0.55) * Math.sin(Math.max(0, rub) * Math.PI / 2));
    }
    jg.computeVertexNormals();
    D(trbuh, jg, N.mat(0xffffff, { map: prekrivac, side: T.DoubleSide }), 0, 0, 3.1, { obrub: 0 });
    D(trbuh, K(7.2, 0.55, 0.9, 0.27), 0xfff4e6, 0, 0.75, 0.35);

    const gornji = new T.Group(); tijelo.add(gornji);
    const pruge = N.mat(0xffffff, { map: N.platno(256, 256, c => {
      c.fillStyle = '#6f8fe0'; c.fillRect(0, 0, 256, 256);
      for (let x = 0; x < 256; x += 42) { c.fillStyle = '#dfe8ff'; c.fillRect(x, 0, 14, 256); c.fillStyle = '#3d57a8'; c.fillRect(x + 20, 0, 5, 256); }
    }) });
    D(gornji, K(4, 1.1, 2.6, 0.55), pruge, 0, 0.1, 0.5);
    [-0.5, 0.3, 1.1].forEach(z => D(gornji, S(0.17), 0xffd23f, 0, 0.7, z, { s: [1, 0.5, 1] }));
    [-1, 1].forEach(x => {
      D(gornji, S(0.5), 0xfff4e6, x * 1.24, 1.37, 2.12, { s: [1, 1, 0.5] });
      D(gornji, S(0.23), KOZA, x * 0.68, 1.62, 2.5);
      [0.82, 1.12, 1.42].forEach(dx => D(gornji, S(0.2), KOZA, x * dx, 1.5, 2.8, { s: [1, 1, 1.3] }));
    });
    [-1, 1].forEach(x => { D(gornji, N.cijev([[x * 2, 0.55, -0.1], [x * 2.55, 1.05, 1.1], [x * 1.25, 1.35, 2.2]], 0.42), 0x6f8fe0); D(gornji, S(0.55), KOZA, x * 1.1, 1.45, 2.3); });

    const glava = new T.Group(); glava.position.set(0, 1.3, -0.9); gornji.add(glava);
    D(glava, S(1.5), KOZA, 0, 0, 0, { s: [1.05, 1, 0.98] });
    [-1.55, 1.55].forEach(x => D(glava, S(0.38), KOZA, x, 0, 0, { s: [0.6, 1, 0.8] }));
    /* lice gleda gore prema kameri */
    const lice = new T.Group(); lice.rotation.x = -0.95; glava.add(lice);
    D(lice, S(0.5), 0xf29f7c, 0, -0.1, 1.55, { s: [1, 0.95, 1.1] });
    [-1, 1].forEach(x => {
      D(lice, N.cijev([[0, -0.52, 1.68], [x * 0.55, -0.42, 1.62], [x * 1.05, -0.65, 1.28]], 0.2), KOSA, 0, 0, 0, { obrub: 0.04 });
      D(lice, S(0.26), 0xff9d8a, x * 0.95, -0.2, 1.05, { s: [1, 0.7, 0.4], obrub: 0 });
    });
    const zatv = new T.Group(), otv = new T.Group(); lice.add(zatv, otv); otv.visible = false;
    [-0.6, 0.6].forEach(x => {
      D(zatv, N.cijev([[x - 0.3, 0.45, 1.36], [x, 0.27, 1.46], [x + 0.3, 0.45, 1.36]], 0.075), 0x2a1530, 0, 0, 0, { obrub: 0 });
      const oko = new T.Group(); otv.add(oko);
      D(oko, S(0.5), 0xffffff, x * 1.05, 0.5, 1.2, { s: [0.95, 1.15, 0.6] });
      D(oko, S(0.27), 0x7a3b1d, x * 0.98, 0.47, 1.5, { s: [1, 1.2, 0.4], obrub: 0 });
      D(oko, S(0.15), 0x1c0f21, x * 0.98, 0.46, 1.59, { s: [1, 1.2, 0.4], obrub: 0 });
      D(oko, S(0.085), 0xffffff, x * 0.98 - 0.09, 0.6, 1.65, { obrub: 0 });
      D(zatv, N.cijev([[x - 0.35, 0.82, 1.22], [x, 0.9, 1.3], [x + 0.35, 0.82, 1.22]], 0.11), KOSA, 0, 0, 0, { obrub: 0 });
      D(otv, N.cijev([[x * 0.35, 0.92, 1.3], [x * 1.6, 1.2, 1.05]], 0.13), KOSA, 0, 0, 0, { obrub: 0 });
    });
    const usta = D(lice, S(0.34), 0x6b1f33, 0, -0.85, 1.25, { s: [1, 0.55, 0.5] });
    const kapa = new T.Group(); kapa.position.set(0, 0.95, -0.75); kapa.rotation.set(-1.15, 0, 0); glava.add(kapa);
    D(kapa, V(1.28, 1.28, 0.3), 0xfff4d6, 0, 0, 0);
    D(kapa, N.tokar([[1.22, 0], [0.95, 0.7], [0.4, 1.5], [0.05, 2]]), 0xe63d5a, 0, 0.1, 0);
    D(kapa, S(0.42), 0xfff4d6, 0, 2.15, 0);

    const zz = [];
    const tz = N.platno(128, 128, c => { c.font = 'bold 110px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = '#2a1530'; c.strokeText('Z', 64, 68); c.fillStyle = '#fff4d6'; c.fillText('Z', 64, 68); });
    const tu = N.platno(128, 128, c => { c.font = 'bold 120px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 14; c.strokeStyle = '#2a1530'; c.strokeText('!', 64, 68); c.fillStyle = '#ffd23f'; c.fillText('!', 64, 68); });
    for (let i = 0; i < 4; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: tz, transparent: true, depthWrite: false })); k.add(s); zz.push(s); }
    const usk = new T.Sprite(new T.SpriteMaterial({ map: tu, transparent: true, depthTest: false })); usk.position.set(0, 9, -2); usk.scale.set(3.4, 3.4, 1); usk.visible = false; k.add(usk);
    /* NBT-ANIME: kosa, balon iz nosa, aura i zilica */
    [[-1.3, 0.7, 0.1, 0.8], [1.3, 0.7, 0.1, -0.8], [-1.45, 0, -0.5, 1.5], [1.45, 0, -0.5, -1.5]].forEach(([x, y, z, r]) => D(glava, N.tokar([[0.42, 0], [0.22, 0.5], [0.01, 1.05]]), KOSA, x, y, z, { r: [0, 0, r] }));
    const sprajt = (crtaj, x, y, z, v, kamo) => {
      const s = new T.Sprite(new T.SpriteMaterial({ map: N.platno(256, 256, crtaj), transparent: true, depthWrite: false }));
      s.position.set(x, y, z); s.scale.set(v, v, 1); kamo.add(s); return s;
    };
    const balon = sprajt(c => {
      c.fillStyle = 'rgba(170,225,255,.7)'; c.strokeStyle = '#2a1530'; c.lineWidth = 8;
      c.beginPath(); c.arc(128, 128, 112, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(88, 84, 24, 0, 7); c.fill();
    }, 0.65, -0.55, 2.3, 1, lice);
    const aura = sprajt(c => {
      const g = c.createRadialGradient(128, 128, 50, 128, 128, 128);
      g.addColorStop(0, 'rgba(255,30,20,.95)'); g.addColorStop(1, 'rgba(255,30,20,0)');
      c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    }, 0, 0, 0, 7, glava);
    const zila = sprajt(c => {
      c.strokeStyle = '#e8102a'; c.lineWidth = 30; c.lineCap = 'round';
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, y]) => { c.beginPath(); c.moveTo(128 + x * 100, 128 + y * 34); c.quadraticCurveTo(128 + x * 32, 128 + y * 32, 128 + x * 34, 128 + y * 100); c.stroke(); });
    }, 1.5, 1.4, 0.8, 1.2, glava);
    aura.visible = zila.visible = false;
    let spavao = true, puk = 0;
    const anime = (b, vire, dah) => {
      const budan = b > 0.2, jedno = !budan && vire > 0, t = performance.now();
      otv.visible = budan || jedno; zatv.visible = !budan;
      zatv.children[2].visible = !jedno;
      [0, 1, 3].forEach(i => { otv.children[i].visible = !jedno; });
      if (budan && spavao) puk = t;
      spavao = !budan;
      const prasak = budan && t - puk < 250;
      balon.visible = prasak || (!budan && !jedno);
      const v = prasak ? 1.2 + (t - puk) / 120 : 0.45 + dah * 0.7;
      balon.scale.set(v, v, 1); balon.material.opacity = prasak ? 1 - (t - puk) / 250 : 1;
      aura.visible = zila.visible = budan;
      if (budan) { const a = 7 + Math.sin(t / 60) * 0.6; aura.scale.set(a, a, 1); }
    };
    return { gornji, trbuh, glava, zatv, otv, usta, zz, usk, anime };
  }

  function figurica(boja) {
    const g = new T.Group();
    D(g, N.tokar([[0.01, 0], [0.62, 0], [0.5, 0.25], [0.28, 0.9], [0.2, 1.15], [0.01, 1.15]]), boja);
    D(g, S(0.42), 0xffd9b3, 0, 1.45, 0);
    D(g, new T.SphereGeometry(0.46, 24, 14, 0, Math.PI * 2, 0, 1.5), boja, 0, 1.53, -0.05);
    [-0.14, 0.14].forEach(x => D(g, S(0.055), 0x2a1530, x, 1.45, 0.4, { obrub: 0 }));
    return g;
  }

  const soba = (scena, ime, stil) => {
    const g = new T.Group(), o = N.SOBE[ime]; g.position.set(o.x, 0, o.z); scena.add(g);
    podIZidovi(g, stil); return g;
  };
  N.alati = { soba, ikona, predmet, W, H };

  N.kuca = scena => {
    const t = soba(scena, 'tata', { gore: -5, pod: ['#a9693f', '#b57446', '#9d603a', '#b06f43'], tapeta: ['#4a4f96', '#545aa6'] });
    namjestaj(t); const dijelovi = tata(t);
    N.boravak(soba(scena, 'boravak', { gore: -10, lijevo: 5, pod: ['#c99560', '#d2a06a', '#bd8a57', '#c6925f'], tapeta: ['#2f7f7a', '#388d87'] }));
    N.djecija(soba(scena, 'djecija', { desno: 5, pod: ['#d9a86c', '#e3b67a', '#cf9d62', '#dcae72'], tapeta: ['#8a5bb5', '#9a6bc4'] }));
    N.kuhinja(soba(scena, 'kuhinja', { pod: ['#e9e2d0', '#7fb8b0', '#dcd4c0', '#8cc4bb'], tapeta: ['#d9803f', '#e28f4d'] }));
    const p = put(scena);
    const figure = [0xff4f6d, 0x2f9bff, 0x3fd16a, 0xffd23f].map((b, i) => { const f = figurica(b); f.scale.setScalar(0.8); f.position.copy(p.polja[0]); f.position.x += i % 2 ? 0.6 : -0.6; f.position.z += i < 2 ? -0.5 : 0.5; scena.add(f); return f; });
    return Object.assign(p, { figure, tata: dijelovi, granice: { x0: -36, x1: 36, z0: -44, z1: 46 } });
  };
})(window.NBT);
