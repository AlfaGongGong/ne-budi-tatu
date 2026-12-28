/* Figurice: 4 obicne (djeca u pidzami) i 3 osobne (Dani, Ira, Jasa). Lice gleda prema +z. */
(function (N) {
  const T = THREE, PI = Math.PI;
  const mat = (boja, o) => { const p = Object.assign({}, o); delete p.metalness; delete p.roughness; return N.mat(boja, p); };
  const stavi = (g, geo, boja, x, y, z, o) => {
    const m = new T.Mesh(geo, typeof boja === 'object' ? boja : mat(boja, o));
    m.position.set(x, y, z); m.castShadow = true; g.add(m); return m;
  };
  const kugla = (g, r, b, x, y, z, o) => stavi(g, new T.SphereGeometry(r, 20, 16), b, x, y, z, o);
  const kocka = (g, w, h, d, b, x, y, z, o) => stavi(g, new T.BoxGeometry(w, h, d), b, x, y, z, o);
  const valjak = (g, r1, r2, h, b, x, y, z, o) => stavi(g, new T.CylinderGeometry(r1, r2, h, 18), b, x, y, z, o);
  const prsten = (g, r, c, b, x, y, z, o, luk) => stavi(g, new T.TorusGeometry(r, c, 8, 28, luk || PI * 2), b, x, y, z, o);
  const platno = (w, h, crtaj) => { const c = document.createElement('canvas'); c.width = w; c.height = h; crtaj(c.getContext('2d')); return new T.CanvasTexture(c); };
  const KOZA = 0xffd3ae, TAMNA = 0x22182b, METAL = { metalness: 0.8, roughness: 0.3 };

  /* NBT-ANIME: chibi omjeri, obrub, nacrtano lice, treptanje */
  const obrubMat = new T.MeshBasicMaterial({ color: 0x1c0f21, side: T.BackSide });
  const lice = (iris, stanje, zena) => platno(256, 256, c => {
    const el = (x, y, a, b, boja) => { c.fillStyle = boja; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, PI * 2); c.fill(); };
    const crta = (x1, y1, cx, cy, x2, y2, w) => { c.strokeStyle = '#2a1530'; c.lineCap = 'round'; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx, cy, x2, y2); c.stroke(); };
    [-1, 1].forEach(d => {
      const x = 128 + d * 46, y = 100;
      crta(x - 20, 52, x, 42, x + 20, 52, 7);
      if (stanje) crta(x - 25, y, x, y + 22, x + 25, y, 9);
      else {
        el(x, y, 27, 34, '#ffffff'); el(x, y + 3, 21, 29, iris); el(x, y + 5, 11, 17, '#1c0f21');
        el(x - 8, y - 9, 9, 10, '#ffffff'); el(x + 9, y + 17, 4, 4, '#ffffff');
        crta(x - 29, y - 17, x, y - 52, x + 29, y - 17, 10);
      }
      if (zena) crta(x + d * 25, y - 18, x + d * 33, y - 22, x + d * 39, y - 32, 6);
      el(128 + d * 82, 142, 18, 10, 'rgba(255,100,125,.45)');
    });
    if (stanje === 2) { el(128, 176, 19, 25, '#6b1f33'); el(128, 188, 11, 9, '#ff7a8a'); }
    else crta(110, 166, 128, 186, 146, 166, 7);
  });
  function chibi(g, n) {
    const tj = new T.Group(), gl = new T.Group();
    tj.scale.y = 0.82; gl.position.y = 1.95 * 0.82; gl.scale.setScalar(1.4);
    g.children.slice().forEach(c => {
      if (c.userData.glava || c.position.y >= 1.97) { c.position.y -= 1.95; gl.add(c); } else tj.add(c);
    });
    g.add(tj, gl);
    const dijelovi = [];
    g.traverse(o => { if (o.isMesh) dijelovi.push(o); });
    dijelovi.forEach(m => {
      m.geometry.computeBoundingSphere();
      if (m.geometry.boundingSphere.radius < 0.2) return;
      const geo = m.geometry.clone(), p = geo.attributes.position, v = geo.attributes.normal;
      for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + v.getX(i) * 0.035, p.getY(i) + v.getY(i) * 0.035, p.getZ(i) + v.getZ(i) * 0.035);
      m.add(new T.Mesh(geo, obrubMat));
    });
    const iris = ['#8a4b1f', '#2f6fd0', '#2f9a55', '#b0701c', '#3d7a4a', '#7a3fc0', '#4a6b8a'][n];
    const lica = [0, 1, 2].map(s => lice(iris, s, n === 5));
    const m = new T.Mesh(new T.SphereGeometry(0.607, 24, 18, PI / 2 - 1.05, 2.1, PI * 0.28, PI * 0.54),
      N.mat(0xffffff, { map: lica[0], transparent: true, depthWrite: false }));
    m.position.y = 0.6; gl.add(m);
    /* NBT-VIDLJIVO: figure i lica svijetle da se vide u mraku */
    g.traverse(o => {
      const q = o.material;
      if (!q || !q.emissive || (q.emissive.getHex() && q.emissiveIntensity >= 0.2)) return;
      q.emissive.copy(q.color); q.emissiveIntensity = o === m ? 0.35 : 0.24;
      if (q.map) q.emissiveMap = q.map;
    });
    g.userData.anime = { m, gl, lica };
  }
  function ozivi(g, n) {
    const a = g.userData.anime;
    a.m.onBeforeRender = (r, s, k, geo, mat) => {
      const t = performance.now() / 1000 + n * 3.1;
      const x = a.izraz || a.lica[t % 23 < 1.3 ? 2 : t % 3.7 < 0.15 ? 1 : 0];
      if (mat.map !== x) mat.map = mat.emissiveMap = x;
      mat.color.setHex(a.boja || 0xffffff);
      if (!a.izraz) a.gl.rotation.z = Math.sin(t * 1.7) * 0.05;
    };
  }

  /* NBT-REAKCIJE: krivac se prepadne, rasplace, naljuti, pravi nevin, onesvijesti ili sakrije */
  const izraz = k => platno(256, 256, c => {
    c.lineCap = 'round'; c.strokeStyle = '#2a1530';
    const el = (x, y, a, b, boja) => { c.fillStyle = boja; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, PI * 2); c.fill(); };
    const put = (t, w, boja) => { c.strokeStyle = boja || '#2a1530'; c.lineWidth = w; c.beginPath(); t.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.stroke(); };
    [-1, 1].forEach(d => {
      const x = 128 + d * 46, y = 100;
      if (k === 0) { el(x, y, 34, 40, '#2a1530'); el(x, y, 28, 34, '#fff'); el(x, y, 7, 8, '#1c0f21'); put([[x - 22, 44], [x + 22, 44]], 8); }
      if (k === 1) { put([[x + d * 24, y - 18], [x - d * 14, y], [x + d * 24, y + 16]], 10); put([[x, 122], [x + d * 6, 210]], 20, '#4db3ff'); put([[x - d * 24, 50], [x + d * 24, 66]], 8); }
      if (k === 2) { el(x, y + 6, 25, 24, '#fff'); el(x - d * 6, y + 10, 12, 14, '#1c0f21'); put([[x + d * 32, 46], [x - d * 28, 86]], 15); }
      if (k === 3) { el(x, y, 28, 34, '#2a1530'); el(x, y, 24, 30, '#fff'); el(x + 8, y - 15, 12, 14, '#1c0f21'); put([[x - 20, 48], [x + 20, 48]], 7); }
      if (k === 4) { const t = []; for (let i = 0; i < 60; i++) { const a = i / 6, r = i * 0.52; t.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } put(t, 7); }
      if (k === 5) put([[x - 24, y + 8], [x, y - 14], [x + 24, y + 8]], 10);
    });
    if (k === 0) el(128, 176, 24, 34, '#6b1f33');
    if (k === 1) put([[98, 186], [113, 172], [128, 186], [143, 172], [158, 186]], 9);
    if (k === 2) put([[100, 188], [128, 166], [156, 188]], 11);
    if (k === 3) el(146, 176, 10, 11, '#6b1f33');
    if (k === 4) put([[104, 176], [116, 168], [128, 180], [140, 168], [152, 176]], 8);
    if (k === 5) put([[112, 178], [144, 178]], 8);
  });
  const znak = (g, v, crtaj) => {
    const s = new T.Sprite(new T.SpriteMaterial({ map: platno(128, 128, crtaj), transparent: true, depthTest: false }));
    s.scale.set(v, v, 1); s.renderOrder = 11; s.material.userData = { p: true, o: 1, d: false }; g.add(s); return s;
  };
  const krug = boja => c => { c.fillStyle = boja; c.strokeStyle = '#2a1530'; c.lineWidth = 7; c.beginPath(); c.arc(64, 64, 52, 0, PI * 2); c.fill(); c.stroke(); };
  const slovo = (t, boja) => c => { c.font = 'bold 108px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = '#2a1530'; c.strokeText(t, 64, 68); c.fillStyle = boja; c.fillText(t, 64, 68); };
  N.reakcija = (f, k, traje = 3.4) => {
    const g = f.children[0], a = g && g.userData.anime;
    if (!a || a.izraz) return;
    const tj = g.children[0], gl = a.gl, y0 = gl.position.y, fx = [];
    const dodaj = (n, v, crtaj) => { for (let i = 0; i < n; i++) fx.push(znak(g, v, crtaj)); };
    if (k === 0) dodaj(1, 1.3, c => { krug('rgba(235,245,255,.92)')(c); c.fillStyle = '#2a1530'; [44, 84].forEach(x => { c.beginPath(); c.arc(x, 52, 9, 0, 7); c.fill(); }); c.beginPath(); c.arc(64, 86, 13, 0, 7); c.fill(); });
    if (k === 1) dodaj(10, 0.42, krug('#4db3ff'));
    if (k === 2) { dodaj(1, 1.1, slovo('\u{1F4A2}', '#e8102a')); dodaj(6, 0.7, krug('rgba(255,255,255,.9)')); }
    if (k === 3) dodaj(3, 0.9, slovo('\u266B', '#ffd23f'));
    if (k === 4) dodaj(4, 0.7, slovo('\u2605', '#ffd23f'));
    if (k === 5) dodaj(1, 1, c => { c.fillStyle = '#fff4e6'; c.strokeStyle = '#2a1530'; c.lineWidth = 6; c.beginPath(); [[6, 34], [64, 46], [122, 34], [112, 70], [122, 106], [64, 96], [6, 106], [16, 70]].forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.closePath(); c.fill(); c.stroke(); });
    /* NBT-SITNE: 6 ples, 7 olaksanje, 8 zvijezda, 9 napuhani obrazi */
    if (k === 6) dodaj(5, 0.7, slovo('\u2605', '#ffd23f'));
    if (k === 7) { dodaj(1, 0.55, krug('#4db3ff')); dodaj(1, 1.3, slovo('\u270C', '#ffd23f')); }
    if (k === 8) dodaj(2, 0.55, slovo('\u2605', '#ffd23f'));
    if (k === 9) dodaj(2, 0.6, krug('#ff9d8a'));
    a.izraz = izraz([0, 1, 2, 3, 4, 5, 5, 5, 0, 2][k]); a.boja = k === 2 ? 0xff9a8a : 0xffffff; f.rotation.y = 0;
    if (N.zvuk && N.zvuk.reakcija) N.zvuk.reakcija(k);
    const od = performance.now();
    const korak = () => {
      const t = (performance.now() - od) / 1000;
      if (t > traje) {
        fx.forEach(s => g.remove(s)); tj.position.y = 0; gl.position.y = y0; gl.rotation.set(0, 0, 0); gl.scale.setScalar(1.4); g.rotation.z = 0;
        a.izraz = null; a.boja = 0; if (k === 6) f.rotation.y = 0; return;
      }
      if (k === 0) {
        const h = Math.abs(Math.sin(t * 6)) * Math.max(0, 1.2 - t * 0.5);
        tj.position.y = h; gl.position.y = y0 + h; gl.scale.setScalar(1.55);
        fx[0].position.set(Math.sin(t * 5) * 0.4, 2 + t * 0.9, 1.1); fx[0].material.opacity = Math.min(1, 3.4 - t);
      }
      if (k === 1) {
        gl.rotation.set(0, 0, Math.sin(t * 14) * 0.08);
        fx.forEach((s, i) => { const u = (t * 1.6 + i / fx.length) % 1, d = i % 2 ? 1 : -1; s.position.set(d * (0.4 + u * 1.5), 2.5 + u * 1.5 - u * u * 2.8, 1); });
      }
      if (k === 2) {
        const h = Math.abs(Math.sin(t * 13)) * 0.18; tj.position.y = h; gl.position.y = y0 + h; gl.rotation.set(0, 0, Math.sin(t * 30) * 0.07);
        fx[0].position.set(0.75, 3.35, 1); const v = 1 + Math.abs(Math.sin(t * 9)) * 0.4; fx[0].scale.set(v, v, 1);
        fx.slice(1).forEach((s, i) => { const u = (t * 1.3 + i / 6) % 1, d = i % 2 ? 1 : -1; s.position.set(d * (0.95 + u), 2.4 + u * 1.4, 0.4); s.material.opacity = 1 - u; });
      }
      if (k === 3) {
        gl.rotation.set(-0.28, Math.sin(t * 3) * 0.35, Math.sin(t * 2) * 0.1);
        fx.forEach((s, i) => { const u = (t * 0.7 + i / 3) % 1; s.position.set(0.8 + u * 1.2 + Math.sin(u * 8) * 0.2, 2.2 + u * 2, 1); s.material.opacity = 1 - u; });
      }
      if (k === 4) {
        g.rotation.z = t < 2.9 ? -Math.min(1, t * 1.8) * 1.15 : -(3.4 - t) * 2.3;
        fx.forEach((s, i) => { const u = t * 5 + i * PI / 2; s.position.set(Math.cos(u) * 1.15, 3.55 + Math.sin(u) * 0.22, Math.sin(u) * 0.8); });
      }
      if (k === 5) {
        const s = Math.min(1, t * 3, (3.4 - t) * 3), dr = Math.sin(t * 40) * 0.05;
        tj.position.y = -0.2 * s; gl.position.y = y0 - 0.75 * s;
        fx[0].scale.set(2.8 * s + 0.01, 2.8 * s + 0.01, 1); fx[0].position.set(dr, 1.05, 1.3);
      }
      if (k === 6) {
        const h = Math.abs(Math.sin(t * 7)) * 0.7; tj.position.y = h; gl.position.y = y0 + h; f.rotation.y = t * 6;
        fx.forEach((s, i) => { const u = t * 4 + i * PI * 0.4; s.position.set(Math.cos(u) * 1.5, 2.5 + Math.sin(u * 2) * 0.6, Math.sin(u) * 1.2); });
      }
      if (k === 7) {
        gl.rotation.set(0, 0, Math.sin(t * 5) * 0.12);
        fx[0].position.set(0.9, 3.1 - t * 0.45, 1); fx[1].position.set(-1.25, 2 + Math.abs(Math.sin(t * 8)) * 0.25, 0.9);
      }
      if (k === 8) {
        const v = 0.55 + Math.abs(Math.sin(t * 9)) * 0.3;
        fx.forEach((s, i) => { s.position.set(i ? 0.32 : -0.32, 2.47, 1); s.scale.set(v, v, 1); });
      }
      if (k === 9) {
        const v = 0.5 + Math.abs(Math.sin(t * 5)) * 0.3; gl.rotation.set(0, Math.sin(t * 9) * 0.15, 0);
        fx.forEach((s, i) => { s.position.set(i ? 0.6 : -0.6, 2.15, 0.95); s.scale.set(v, v, 1); });
      }
      requestAnimationFrame(korak);
    };
    korak();
  };

  /* zajednicko tijelo: postolje, noge, cipele, trup, ruke, glava s licem */
  function tijelo(o) {
    const g = new T.Group();
    valjak(g, 0.82, 0.92, 0.18, o.postolje, 0, 0.09, 0);
    prsten(g, 0.84, 0.05, 0xfff4d6, 0, 0.18, 0).rotation.x = PI / 2;
    [-1, 1].forEach(d => {
      valjak(g, o.nogavica || 0.17, o.nogavica || 0.15, 0.75, o.hlace, d * 0.24, 0.62, 0);
      kocka(g, 0.36, o.cizma || 0.22, 0.52, o.cipele, d * 0.25, 0.18 + (o.cizma || 0.22) / 2, 0.08);
      if (o.djon) kocka(g, 0.4, 0.08, 0.56, o.djon, d * 0.25, 0.21, 0.08);
      const ruka = new T.Group(); ruka.position.set(d * (o.sirina + 0.1), 1.72, 0); ruka.rotation.z = d * 0.28; g.add(ruka);
      valjak(ruka, 0.14, 0.12, 0.7, o.rukav || o.gornji, 0, -0.33, 0);
      kugla(ruka, 0.13, KOZA, 0, -0.74, 0);
    });
    valjak(g, o.sirina * 0.8, o.sirina, 0.9, o.gornji, 0, 1.4, 0);
    kugla(g, o.sirina * 0.8, o.gornji, 0, 1.83, 0).scale.y = 0.45;
    kugla(g, 0.6, KOZA, 0, 2.55, 0);
    [-1, 1].forEach(d => {
      kugla(g, 0.12, KOZA, d * 0.59, 2.52, 0);
    });
    return g;
  }
  const kosa = (g, boja, sirina) => {
    const k = stavi(g, new T.SphereGeometry(0.65, 24, 16, 0, PI * 2, 0, PI * 0.5), boja, 0, 2.6, -0.04); k.rotation.x = -0.32;
    kugla(g, 0.55, boja, 0, 2.5, -0.17).scale.x = sirina || 1;
  };

  /* obicne: pidzama, spavacka kapa i po jedna igracka */
  function obicna(b, n) {
    const g = tijelo({ postolje: b, hlace: b, gornji: b, cipele: 0xfff4d6, sirina: 0.46 });
    kosa(g, [0x7a4a24, 0x2e1d14, 0xd99a3d, 0xa8442a][n]);
    const kapa = new T.Group(); kapa.position.set(0, 3.02, -0.06); kapa.rotation.z = n % 2 ? 0.5 : -0.5; g.add(kapa);
    valjak(kapa, 0.03, 0.48, 0.8, b, 0, 0.3, 0); kugla(kapa, 0.16, 0xfff4d6, 0, 0.74, 0);
    prsten(kapa, 0.48, 0.09, 0xfff4d6, 0, -0.08, 0).rotation.x = PI / 2;
    [0, 1, 2].forEach(i => kugla(g, 0.055, 0xfff4d6, 0, 1.7 - i * 0.24, 0.39 + i * 0.03));
    if (n === 0) { kugla(g, 0.22, 0xb5793f, 0.62, 1.12, 0.34); kugla(g, 0.17, 0xb5793f, 0.62, 1.43, 0.34); [-1, 1].forEach(d => kugla(g, 0.07, 0x8a5528, 0.62 + d * 0.13, 1.57, 0.34)); }
    if (n === 1) kocka(g, 0.62, 0.46, 0.18, 0xffffff, -0.55, 1.14, 0.38).rotation.z = 0.3;
    if (n === 2) { kugla(g, 0.24, 0x2fae55, 0.62, 1.12, 0.36).scale.y = 0.75; [-1, 1].forEach(d => { kugla(g, 0.09, 0xffffff, 0.62 + d * 0.11, 1.3, 0.44); kugla(g, 0.04, TAMNA, 0.62 + d * 0.11, 1.31, 0.52); }); }
    if (n === 3) { valjak(g, 0.09, 0.09, 0.45, 0x555a75, 0.64, 1.1, 0.38).rotation.x = PI / 2; kugla(g, 0.12, 0xfff3a0, 0.64, 1.1, 0.64, { emissive: 0xffd23f }); }
    return g;
  }

  /* Dani: grunge, karirana kosulja, poderane traperice, cizme, kapa i slusalice */
  function dani() {
    const karo = platno(128, 128, c => {
      c.fillStyle = '#8c2b32'; c.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 128; i += 32) { c.fillStyle = 'rgba(20,10,20,.55)'; c.fillRect(i, 0, 14, 128); c.fillRect(0, i, 128, 14); c.fillStyle = 'rgba(255,220,150,.5)'; c.fillRect(i + 22, 0, 3, 128); c.fillRect(0, i + 22, 128, 3); }
    });
    karo.wrapS = karo.wrapT = T.RepeatWrapping; karo.repeat.set(2, 1);
    const flanel = mat(0xffffff, { map: karo });
    const g = tijelo({ postolje: 0x6f8040, hlace: 0x3f5a7a, gornji: flanel, rukav: flanel, cipele: 0x2a2024, cizma: 0.38, sirina: 0.48 });
    kocka(g, 0.34, 0.86, 0.1, 0x26232b, 0, 1.45, 0.41); kugla(g, 0.09, 0xd9d9d9, 0, 1.58, 0.47).scale.z = 0.2;
    prsten(g, 0.5, 0.11, flanel, 0, 0.98, 0).rotation.x = PI / 2;
    kocka(g, 0.2, 0.1, 0.05, KOZA, -0.24, 0.72, 0.16); kocka(g, 0.18, 0.06, 0.05, 0xdfe6ee, 0.24, 0.55, 0.16);
    kosa(g, 0x5a3b22, 1.12);
    [-1, 1].forEach(d => [0, 1, 2].forEach(i => kugla(g, 0.17, 0x5a3b22, d * (0.52 + i * 0.03), 2.6 - i * 0.22, -0.04 - i * 0.08)));
    [-0.32, -0.08, 0.18].forEach((x, i) => kugla(g, 0.17, 0x5a3b22, x, 2.99 - i * 0.04, 0.42).scale.set(1.2, 0.6, 0.7));
    stavi(g, new T.SphereGeometry(0.67, 24, 16, 0, PI * 2, 0, PI * 0.38), 0x3b3f46, 0, 2.7, -0.08).rotation.x = -0.3;
    prsten(g, 0.42, 0.06, 0x191a20, 0, 1.96, 0.02).rotation.x = PI / 2;
    [-1, 1].forEach(d => valjak(g, 0.18, 0.18, 0.14, 0x191a20, d * 0.4, 1.95, 0.28).rotation.x = PI / 2);
    return g;
  }

  /* Ira: reperica, siroka dukserica, lanac, kapa, pletenice, mikrofon */
  function ira() {
    const g = tijelo({ postolje: 0xff4fbd, hlace: 0x6d4bd1, nogavica: 0.23, gornji: 0xff5fc8, cipele: 0xffffff, cizma: 0.32, djon: 0xffd23f, sirina: 0.54 });
    kocka(g, 0.6, 0.28, 0.12, 0xd93fa4, 0, 1.18, 0.45);
    const lanac = prsten(g, 0.34, 0.045, 0xffd23f, 0, 1.73, 0.4, METAL); lanac.scale.y = 1.15; lanac.rotation.x = -0.25;
    valjak(g, 0.14, 0.14, 0.07, 0xffd23f, 0, 1.3, 0.55, METAL).rotation.x = PI / 2;
    kosa(g, 0x4a2a1a);
    [-1, 1].forEach(d => { [0, 1, 2, 3, 4].forEach(i => kugla(g, 0.15 - i * 0.012, 0x4a2a1a, d * (0.62 + i * 0.035), 2.4 - i * 0.2, 0.02).userData.glava = 1); kugla(g, 0.1, 0x4db3ff, d * 0.79, 1.42, 0.02).userData.glava = 1; prsten(g, 0.11, 0.028, 0xffd23f, d * 0.66, 2.3, 0.14, METAL); });
    stavi(g, new T.SphereGeometry(0.68, 24, 16, 0, PI * 2, 0, PI * 0.42), 0x6d4bd1, 0, 2.68, -0.04).rotation.x = -0.12;
    kocka(g, 0.6, 0.07, 0.46, 0xffd23f, 0.34, 2.99, 0.5).rotation.set(0.05, 0.6, -0.08);
    valjak(g, 0.06, 0.05, 0.42, 0x33333d, 0.72, 1.22, 0.36).rotation.x = 0.5;
    kugla(g, 0.14, 0xc9ced8, 0.72, 1.47, 0.49, METAL);
    return g;
  }

  /* Jasa: bajker i roker, kozna jakna, marama, naocale, brada, gitara na ledima */
  function jasa() {
    const koza = mat(0x1c1a20, { roughness: 0.35, metalness: 0.25 });
    const g = tijelo({ postolje: 0x8d93a6, hlace: 0x2f4260, gornji: koza, rukav: koza, cipele: 0x151318, cizma: 0.42, nogavica: 0.2, sirina: 0.58 });
    kocka(g, 0.3, 0.8, 0.1, 0xeeeeee, 0, 1.48, 0.47);
    [-1, 1].forEach(d => {
      kocka(g, 0.2, 0.6, 0.08, koza, d * 0.22, 1.6, 0.52).rotation.z = -d * 0.35;
      kocka(g, 0.03, 0.55, 0.04, 0xcfd4de, d * 0.19, 1.28, 0.55, METAL);
      [0, 1, 2].forEach(i => kugla(g, 0.05, 0xdfe3ea, d * (0.34 + i * 0.11), 1.93 - i * 0.06, 0.22, METAL));
      kocka(g, 0.3, 0.19, 0.08, 0x101015, d * 0.21, 2.92, 0.62, METAL);
    });
    kocka(g, 0.16, 0.04, 0.05, 0x101015, 0, 2.96, 0.64);
    kocka(g, 1.0, 0.1, 0.72, 0x151318, 0, 1.02, 0.02); kocka(g, 0.22, 0.16, 0.06, 0xcfd4de, 0, 1.02, 0.41, METAL);
    kugla(g, 0.4, 0x3a2a22, 0, 2.08, 0.25).scale.set(1.15, 0.7, 0.8);
    [-1, 1].forEach(d => kugla(g, 0.14, 0x3a2a22, d * 0.13, 2.38, 0.57).scale.set(1.2, 0.5, 0.7));
    stavi(g, new T.SphereGeometry(0.64, 24, 16, 0, PI * 2, 0, PI * 0.4), 0xb3222e, 0, 2.62, -0.02).rotation.x = -0.18;
    [-1, 1].forEach(d => kocka(g, 0.14, 0.42, 0.06, 0xb3222e, d * 0.12, 2.5, -0.68).rotation.z = d * 0.45);
    const git = new T.Group(); git.position.set(0, 1.55, -0.66); git.rotation.z = -0.65; g.add(git);
    kugla(git, 0.46, 0xd62f3c, 0, -0.34, 0).scale.z = 0.25; kugla(git, 0.34, 0xd62f3c, 0, 0.1, 0).scale.z = 0.3;
    kocka(git, 0.14, 1.3, 0.09, 0x6b4226, 0, 0.95, 0); kocka(git, 0.26, 0.34, 0.1, 0x151318, 0, 1.72, 0);
    return g;
  }

  const natpis = (ime, boja) => {
    const tx = platno(256, 96, c => {
      c.fillStyle = '#fff4d6'; c.strokeStyle = boja; c.lineWidth = 10;
      c.beginPath(); c.moveTo(30, 8); c.arcTo(248, 8, 248, 88, 28); c.arcTo(248, 88, 8, 88, 28); c.arcTo(8, 88, 8, 8, 28); c.arcTo(8, 8, 248, 8, 28); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#2a1530'; c.font = "900 56px 'Luckiest Guy',sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ime, 128, 52, 220);
    });
    const s = new T.Sprite(new T.SpriteMaterial({ map: tx, depthTest: false }));
    s.scale.set(1.9, 0.72, 1); s.renderOrder = 10; return s;
  };

  /* posebne figure: obrve, sjaj u ocima, obrub postolja sa zvjezdicama, malo vlastitog svjetla */
  function jasnije(g, n) {
    prsten(g, 0.93, 0.07, 0xffd23f, 0, 0.06, 0, METAL).rotation.x = PI / 2;
    for (let i = 0; i < 8; i++) kugla(g, 0.07, 0xfff4d6, Math.cos(i * PI / 4) * 0.93, 0.13, Math.sin(i * PI / 4) * 0.93);
    if (n === 0) { [-1, 1].forEach(d => kocka(g, 0.07, 0.5, 0.05, 0xfff4d6, d * 0.13, 1.45, 0.48)); kugla(g, 0.09, 0xffd23f, 0.3, 1.62, 0.45); kugla(g, 0.07, 0x4db3ff, 0.34, 1.42, 0.47); }
    if (n === 1) { [-1, 1].forEach(d => { prsten(g, 0.09, 0.03, 0xdfe3ea, d * 0.69, 1.05, 0, METAL).rotation.x = PI / 2; }); }
    if (n === 2) { prsten(g, 0.08, 0.025, 0xffd23f, 0.65, 2.4, 0.05, METAL); kugla(g, 0.1, 0xd62f3c, -0.34, 1.62, 0.5).scale.z = 0.3; kugla(g, 0.09, 0xffd23f, 0.34, 1.5, 0.52).scale.z = 0.3; }
    g.traverse(o => { const m = o.material; if (m && m.emissive) { m.emissive.copy(m.color); m.emissiveIntensity = 0.16; if (m.map) m.emissiveMap = m.map; } });
  }

  /* male slike za izbor igraca */
  function slikaj(figure) {
    try {
      const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(160, 200);
      const k = new T.PerspectiveCamera(30, 0.8, 0.1, 50); k.position.set(1.6, 3.4, 8.8); k.lookAt(0, 2.1, 0);
      const out = figure.map(f => {
        const s = new T.Scene(); s.add(new T.HemisphereLight(0xffffff, 0x55406a, 1));
        const l = new T.DirectionalLight(0xffffff, 0.6); l.position.set(3, 5, 6); s.add(l); s.add(f);
        r.render(s, k); const u = r.domElement.toDataURL(); s.remove(f); return u;
      });
      r.dispose(); r.forceContextLoss(); return out;
    } catch (e) { return []; }
  }

  /* zamijeni stare figurice novima: isto mjesto, visina prema staroj */
  N.natpis = natpis;
  N.noveFigure = soba => {
    const stare = soba.figure.slice(), prva = stare[0], roditelj = prva.parent;
    prva.updateWorldMatrix(true, true);
    const okvir = new T.Box3().setFromObject(prva), dno = okvir.min.y - prva.getWorldPosition(new T.Vector3()).y;
    const visina = Math.max(1.6, okvir.max.y - okvir.min.y);
    const modeli = [0xff4f6d, 0x2f9bff, 0x3fd16a, 0xffd23f].map(obicna).concat(dani(), ira(), jasa());
    modeli.slice(4).forEach(jasnije);
    modeli.forEach(chibi);
    N.slike = slikaj(modeli);
    const slikeLica = k => {
      modeli.forEach(m => { const a = m.userData.anime; a.m.material.map = a.m.material.emissiveMap = k < 0 ? a.lica[0] : izraz(k); });
      return k < 0 ? null : slikaj(modeli);
    };
    N.slikeTuzne = slikeLica(1); N.slikeSretne = slikeLica(5); slikeLica(-1);
    modeli.forEach(ozivi);
    const mjere = [1.15, 1.15, 1.15, 1.15, 1.3, 1.25, 1.35], imena = { 4: ['Dani', '#6f8040'], 5: ['Ira', '#ff4fbd'], 6: ['Jasa', '#8d93a6'] };
    soba.figure.length = 0;
    modeli.forEach((m, i) => {
      if (imena[i]) { const s = natpis(...imena[i]); s.userData.natpis = true; s.position.y = 4.6; s.scale.set(2.3, 0.87, 1); m.add(s); }
      const f = new T.Group(), mj = visina * 1.65 / 3.4 * mjere[i];
      m.scale.setScalar(mj); m.position.y = dno; f.add(m);
      f.position.copy((stare[i] || prva).position); f.visible = i < 3;
      roditelj.add(f); soba.figure.push(f);
    });
    stare.forEach(f => f.parent && f.parent.remove(f));
  };
})(window.NBT);
