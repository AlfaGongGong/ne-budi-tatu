/* Scena, kamera (pomjeranje, zum, okretanje), animacije i probna dugmad. */
(function (N) {
  const T = THREE, Z = N.zvuk, el = id => document.getElementById(id);
  const crtac = new T.WebGLRenderer({ canvas: el('platno'), antialias: true });
  crtac.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  crtac.shadowMap.enabled = true; crtac.shadowMap.type = T.PCFSoftShadowMap;
  const scena = new T.Scene(); scena.background = new T.Color(0x141233);
  const kam = new T.PerspectiveCamera(36, 1, 1, 300);

  const nebo = new T.HemisphereLight(0xbcc6ff, 0x4a2b4f, 0.62); scena.add(nebo);
  const mj = new T.DirectionalLight(0xcdd8ff, 0.52); mj.position.set(10, 26, 6); mj.castShadow = true;
  mj.shadow.mapSize.set(2048, 2048); mj.shadow.bias = -0.0005; mj.shadow.normalBias = 0.03;
  Object.assign(mj.shadow.camera, { left: -24, right: 24, top: 22, bottom: -22, near: 1, far: 60 });
  scena.add(mj);
  const lampa = new T.PointLight(0xffb45a, 0.95, 24, 1.6); lampa.position.set(8, 6, -8.5); scena.add(lampa);

  const soba = N.kuca(scena), tata = soba.tata, G = soba.granice;
  scena.add(mj.target);

  /* kamera */
  const cilj = new T.Vector3(-24, 0, 30); let kut = 0, dalj = 46, leti = null; const NAGIB = 0.94;
  function namjesti() {
    cilj.x = Math.max(G.x0, Math.min(G.x1, cilj.x));
    cilj.z = Math.max(G.z0, Math.min(G.z1, cilj.z));
    dalj = Math.max(16, Math.min(190, dalj)); kut = Math.max(-0.75, Math.min(0.75, kut));
    kam.position.set(cilj.x + Math.sin(kut) * Math.cos(NAGIB) * dalj, Math.sin(NAGIB) * dalj, cilj.z + Math.cos(kut) * Math.cos(NAGIB) * dalj);
    kam.lookAt(cilj);
    /* sjene prate pogled */
    mj.target.position.copy(cilj); mj.position.set(cilj.x + 10, 26, cilj.z + 6);
  }
  const poleti = (x, z, d) => { leti = { v: new T.Vector3(x, 0, z), d: d || dalj }; };
  function velicina() {
    crtac.setSize(innerWidth, innerHeight, false); kam.aspect = innerWidth / innerHeight; kam.updateProjectionMatrix();
    dalj = kam.aspect < 1 ? 62 : 48; namjesti();
  }
  addEventListener('resize', velicina); velicina();

  const prsti = new Map(); let razmak = 0, smjer = 0;
  const c = el('platno');
  const par = () => { const [a, b] = [...prsti.values()]; return [Math.hypot(b.x - a.x, b.y - a.y), Math.atan2(b.y - a.y, b.x - a.x)]; };
  c.addEventListener('pointerdown', e => { leti = null; c.setPointerCapture(e.pointerId); prsti.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (prsti.size === 2) [razmak, smjer] = par(); });
  c.addEventListener('pointermove', e => {
    const p = prsti.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (prsti.size === 1) {
      const k = dalj * 0.65 / innerHeight;
      cilj.x -= (dx * Math.cos(kut) + dy * Math.sin(kut) / Math.sin(NAGIB)) * k;
      cilj.z -= (-dx * Math.sin(kut) + dy * Math.cos(kut) / Math.sin(NAGIB)) * k;
    } else if (prsti.size === 2) {
      const [r, s] = par(); dalj *= razmak / Math.max(r, 1);
      kut += Math.atan2(Math.sin(s - smjer), Math.cos(s - smjer)); razmak = r; smjer = s;
    }
    namjesti();
  });
  ['pointerup', 'pointercancel'].forEach(t => c.addEventListener(t, e => prsti.delete(e.pointerId)));
  c.addEventListener('wheel', e => { e.preventDefault(); dalj *= e.deltaY > 0 ? 1.1 : 0.9; namjesti(); }, { passive: false });

  /* budjenje, budilnik, hodanje */
  let buden = 0, budnost = 0, zadnji = 0;
  /* budjenje je cista lutrija: svaki pritisak za sebe, dubina sna skrivena */
  const slucajno = () => window.crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
  const novaDubina = () => 0.07 + slucajno() * 0.15;
  let sansa = novaDubina();
  const poruka = (t, ms) => { const p = el('poruka'); p.textContent = t; p.classList.add('da'); clearTimeout(p._t); p._t = setTimeout(() => p.classList.remove('da'), ms || 1800); };
  function probudi() { buden = 4.5; Z.budjenje(); poruka('TATA SE PROBUDIO!', 4200); if (navigator.vibrate) navigator.vibrate([120, 80, 300]); }
  el('budilnik').onclick = () => {
    if (buden > 0) return;
    Z.budilnik();
    if (slucajno() < sansa) probudi(); else { if (slucajno() < 0.4) budnost = 0.2 + slucajno() * 0.6; poruka('Psst...', 900); }
  };
  const IMENA = ['Crveni', 'Plavi', 'Zeleni', 'Žuti'], BOJA = ['#ff4f6d', '#2f9bff', '#3fd16a', '#ffd23f'];
  const RAZMAK = [[-0.6, -0.5], [0.6, -0.5], [-0.6, 0.5], [0.6, 0.5]];
  const hod = soba.figure.map(() => ({ polje: 0, do_: 0, t: 0 }));
  const mjesto = (i, n) => { const p = soba.polja[n].clone(); p.x += RAZMAK[i][0]; p.z += RAZMAK[i][1]; return p; };
  const postavi = i => soba.figure[i].position.copy(mjesto(i, hod[i].polje));
  const naRedu = () => { const g = el('hodaj'); g.textContent = '👣 ' + IMENA[na]; g.style.background = BOJA[na]; };
  const dalje = () => { for (let k = 1; k <= hod.length; k++) { const j = (na + k) % hod.length; if (hod[j].polje < soba.polja.length - 1) { na = j; return; } } };
  let na = 0;
  const igre = {};
  el('hodaj').onclick = () => {
    const h = hod[na]; if (h.do_ > h.polje || buden > 0) return;
    zadnji = na; const f0 = soba.polja[h.polje]; poleti(f0.x, f0.z, kam.aspect < 1 ? 58 : 44);
    h.do_ = h.polje + 1 + Math.floor(Math.random() * 3);
    if (h.do_ >= soba.polja.length) h.do_ = soba.polja.length - 1;
  };
  el('karta').onclick = () => poleti(0, 16, kam.aspect < 1 ? 190 : 108);
  el('glazba').onclick = e => {
    if (Z.ukljucen) Z.ugasi(); else Z.pokreni();
    e.target.textContent = Z.ukljucen ? '🔊' : '🔇';
  };
  el('start').onclick = () => { el('uvod').remove(); Z.pokreni(); };

  naRedu();

  const sat = new T.Clock(); let t = 0, faza = 0;
  function okvir() {
    const d = Math.min(sat.getDelta(), 0.05); t += d;
    const staro = faza; faza = (faza + d / 4) % 1;
    if (faza < staro && buden <= 0) Z.hrkanje();
    const dah = faza < 0.45 ? Math.sin(faza / 0.45 * Math.PI / 2) : Math.cos((faza - 0.45) / 0.55 * Math.PI / 2);
    buden = Math.max(0, buden - d); budnost = Math.max(0, budnost - d);
    const b = buden > 0 ? Math.min(1, (4.5 - buden) * 4, buden * 1.5) : 0;
    if (buden > 0 && buden < d * 2) {
      buden = 0; sansa = novaDubina();
      const h = hod[zadnji], uHodu = h.do_ > h.polje; h.polje = h.do_ = 0; h.t = 0; postavi(zadnji); if (uHodu) { dalje(); naRedu(); }
      poruka(IMENA[zadnji] + ' se vraća na START', 2200);
    }
    tata.trbuh.scale.y = 1 + dah * 0.11 * (1 - b);
    tata.gornji.rotation.x = -b * 0.5; tata.gornji.position.y = b * 1.1;
    tata.glava.rotation.x = b * 0.5; tata.glava.rotation.z = Math.sin(t * 22) * 0.07 * b + Math.sin(budnost * 20) * budnost * 0.15;
    const oci = b > 0.2; tata.otv.visible = oci; tata.zatv.visible = !oci;
    tata.usta.scale.set(1 + b * 0.5, oci ? 0.55 + b * 0.9 : 0.3 + dah * 0.55, 0.5);
    tata.zz.forEach((z, i) => {
      const u = (t / 4 + i / tata.zz.length) % 1;
      z.position.set(1.2 + u * 3 + Math.sin(u * 9) * 0.4, 4.6 + u * 5, -3 - u);
      const v = 0.5 + u * 1.3; z.scale.set(v, v, 1); z.material.opacity = b > 0 ? 0 : Math.sin(u * Math.PI);
    });
    tata.usk.visible = b > 0.2; tata.usk.position.y = 9 + Math.sin(t * 9) * 0.4;
    lampa.intensity = 0.95 + b * 0.5; nebo.intensity = 0.62 + b * 0.04; lampa.color.setHex(b > 0 && Math.sin(t * 18) > 0 ? 0xff5a4a : 0xffb45a);
    hod.forEach((h, i) => {
      const f = soba.figure[i];
      if (h.do_ > h.polje) {
        h.t += d * 3.2;
        const a = mjesto(i, h.polje), z = mjesto(i, h.polje + 1), u = Math.min(1, h.t);
        f.position.lerpVectors(a, z, u); f.position.y += Math.sin(u * Math.PI) * 1.3;
        f.rotation.y = Math.atan2(z.x - a.x, z.z - a.z);
        if (h.t >= 1) {
          h.t = 0; h.polje++; Z.korak(); poleti(z.x, z.z);
          if (h.polje === h.do_) {
            const buka = soba.buke[h.polje];
            if (buka) { igre[h.polje] = 0.001; Z.predmet(buka[0]); poruka('Buka! Pritisni budilnik ' + buka[1] + '×', 2600); }
            if (h.polje === soba.polja.length - 1) poruka(IMENA[i] + ' je na CILJU!', 3500);
            dalje(); naRedu();
          }
        }
      }
    });
    if (leti) {
      const k = Math.min(1, d * 3.5); cilj.lerp(leti.v, k); dalj += (leti.d - dalj) * k; namjesti();
      if (cilj.distanceTo(leti.v) < 0.1 && Math.abs(dalj - leti.d) < 0.5) leti = null;
    }
    N.plamen.forEach((p, i) => { p.scale.y = 1 + Math.sin(t * (9 + i * 2) + i) * 0.22; p.scale.x = 1 + Math.sin(t * 13 + i * 3) * 0.08; });
    N.kamin.intensity = 0.75 + Math.sin(t * 11) * 0.12 + Math.sin(t * 23) * 0.08;
    Object.keys(igre).forEach(i => {
      igre[i] = Math.min(1, igre[i] + d / 1.6); soba.predmeti[i].anim(igre[i]);
      if (igre[i] >= 1) delete igre[i];
    });
    crtac.render(scena, kam); requestAnimationFrame(okvir);
  }
  okvir();
  N.proba = { polja: soba.polja, buke: soba.buke, probudi, predmet: i => { igre[i] = 0.001; }, kamera: (x, z, d) => { leti = null; cilj.set(x, 0, z); dalj = d; namjesti(); } };
})(window.NBT);
