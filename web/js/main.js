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
  N.noveFigure(soba);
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
  /* NBT-PRATI: preko interneta svatko gleda sto zeli; rucni pomak gasi pracenje */
  let prati = true;
  const tipkaPrati = document.createElement('button'); tipkaPrati.id = 'prati'; tipkaPrati.textContent = '🎯 Prati';
  tipkaPrati.style.cssText = 'position:fixed;left:10px;top:136px;z-index:20;display:none;padding:8px 12px';
  document.body.appendChild(tipkaPrati);
  const zaprati = () => { prati = true; tipkaPrati.style.display = 'none'; };
  const odvoji = () => { if (!mreza) return; prati = false; leti = null; tipkaPrati.style.display = 'block'; };
  const poleti = (x, z, d) => { if (prati) leti = { v: new T.Vector3(x, 0, z), d: d || dalj }; };
  let uspravno = null;
  function velicina() {
    crtac.setSize(innerWidth, innerHeight, false); kam.aspect = innerWidth / innerHeight; kam.updateProjectionMatrix();
    if (uspravno !== kam.aspect < 1) { uspravno = kam.aspect < 1; dalj = uspravno ? 62 : 48; }
    namjesti();
  }
  addEventListener('resize', velicina); velicina();

  const prsti = new Map(); let razmak = 0, smjer = 0;
  const c = el('platno');
  const par = () => { const [a, b] = [...prsti.values()]; return [Math.hypot(b.x - a.x, b.y - a.y), Math.atan2(b.y - a.y, b.x - a.x)]; };
  c.addEventListener('pointerdown', e => { if (N.zakljucano || uhvati(e)) return; dodirni(e); c.setPointerCapture(e.pointerId); prsti.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (prsti.size === 2) [razmak, smjer] = par(); });
  c.addEventListener('pointermove', e => {
    if (vuca && vuca.id === e.pointerId) { vuca.x = e.clientX; vuca.y = e.clientY; return; }
    const p = prsti.get(e.pointerId); if (!p) return;
    /* NBT-DODIR: obican dodir ne mice pogled */
    if (prsti.size === 1 && !p.vuce && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 14) return;
    p.vuce = true; leti = null; odvoji();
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
  ['pointerup', 'pointercancel'].forEach(t => c.addEventListener(t, e => { pusti(e); prsti.delete(e.pointerId); }));
  c.addEventListener('wheel', e => { e.preventDefault(); if (N.zakljucano) return; odvoji(); dalj *= e.deltaY > 0 ? 1.1 : 0.9; namjesti(); }, { passive: false });

  /* potez: mir -> hod -> (zadatak <-> cekanje) -> predah -> mir; budjenje -> povratak */
  const IMENA = ['Crveni', 'Plavi', 'Zeleni', 'Žuti', 'Dani', 'Ira', 'Jasa'], BOJA = ['#ff4f6d', '#2f9bff', '#3fd16a', '#ffd23f', '#a9bd62', '#ff7fd0', '#b9bfd1'];
  const slucajno = () => window.crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
  /* pravila su u pravila_igre.js; P je stanje partije, ovdje je samo prikaz */
  const R = N.igra, PL = { polja: soba.polja.length, boje: N.BOJE.length, buke: soba.buke };
  let P = null, stanje = 'mir', na = 0, zadatak = 0, ukupno = 0;
  let mreza = null, verzija = 0;
  const bot = i => !!(P && P.botovi && P.botovi.includes(i));
  const cekaju = [], mojPotez = () => mreza ? na === mreza.ja : !bot(na);
  let budnost = 0, vire = 0, okret = 0, e = -1, trzaj = 0, let_ = null, tamaCilj = 0, tamaSad = 0, puls = 0;
  const red = [], igre = {};
  const kasnije = (s, fn) => red.push({ s, fn });
  const hod = soba.figure.map(() => ({ polje: 0, do_: 0, t: 0 }));
  /* NBT-START: na startu svatko ima svoje mjesto, drugdje se figure na istom polju razmaknu */
  const mjesto = (i, n) => {
    const p = soba.polja[n].clone();
    if (n === 0) { p.x += N.START[i][0]; p.z += N.START[i][1]; return p; }
    const tu = soba.figure.map((f, j) => j).filter(j => j === i || (soba.figure[j].visible && hod[j].polje === n));
    const k = tu.indexOf(i), m = tu.length, st = m <= 3 ? m : Math.ceil(m / 2), r = Math.floor(k / st);
    p.x += (k % st - (Math.min(st, m - r * st) - 1) / 2) * 2.5;
    if (m > 3) p.z += (r - 0.5) * 2.9;
    return p;
  };
  const poredaj = () => soba.figure.forEach((f, i) => { if (f.visible) { f.position.copy(mjesto(i, hod[i].polje)); f.rotation.y = 0; } });

  const sloj = id => { const d = document.createElement('div'); d.id = id; document.body.appendChild(d); return d; };
  const tama = sloj('tama'), bljesak = sloj('bljesak');
  const bljesni = boja => {
    bljesak.style.transition = 'none'; bljesak.style.background = boja; bljesak.style.opacity = 0.95; void bljesak.offsetWidth;
    bljesak.style.transition = 'opacity 1.1s'; bljesak.style.opacity = 0;
  };
  const poruka = (tekst, ms, veliko) => {
    const p = el('poruka'); p.textContent = tekst; p.classList.toggle('veliko', !!veliko); p.classList.add('da');
    clearTimeout(p._t); p._t = setTimeout(() => p.classList.remove('da'), ms || 1800);
  };

  /* kamera: igrac na redu ili tata */
  const TG = tata.glava.getWorldPosition(new T.Vector3());
  const blizu = () => kam.aspect < 1 ? 42 : 34;
  /* NBT-POGLED: svaki novi dogadjaj vraca pogled, osim dok je prst na ekranu */
  const vrati = () => { if (!prsti.size) zaprati(); };
  const gledajIgraca = i => { vrati(); const p = soba.figure[i].position; poleti(p.x, p.z, blizu()); };
  /* u kadru su i figura i ciljno polje */
  const gledajPotez = () => {
    vrati();
    const p = soba.figure[na].position, q = soba.polja[meta];
    const d = Math.max(blizu(), (Math.abs(p.x - q.x) + 4) / (0.65 * kam.aspect), (Math.abs(p.z - q.z) * 0.81 + 8) / 0.65);
    poleti((p.x + q.x) / 2, (p.z + q.z) / 2, Math.min(90, d));
  };
  const gledajTatu = d => { vrati(); poleti(TG.x, TG.z - 3, d); };

  /* NBT-TRAKA: redoslijed igraca, tko je na redu i koliko mu fali do cilja */
  const trakaIgraca = sloj('igraci');
  const crtajIgrace = () => {
    trakaIgraca.textContent = '';
    if (!P) return;
    P.igraci.forEach(i => {
      const x = document.createElement('span');
      x.textContent = IMENA[i] + ' 🏁' + (PL.polja - 1 - P.polje[i]);
      x.style.borderColor = BOJA[i]; if (i === na) x.className = 'na';
      trakaIgraca.appendChild(x);
    });
  };
  const dugmad = () => {
    crtajIgrace();
    const h = el('hodaj'), b = el('budilnik');
    h.textContent = !mreza && !bot(na) ? '🎡 Zavrti: ' + IMENA[na] : mojPotez() ? '🎡 Ti si na redu: zavrti' : '⌛ Na redu: ' + IMENA[na]; h.style.background = BOJA[na]; h.disabled = stanje !== 'mir' || !mojPotez();
    b.disabled = stanje !== 'zadatak' || !mojPotez(); b.textContent = zadatak ? '⏰ Pritisni (još ' + zadatak + ')' : '⏰ Budilnik';
    b.classList.toggle('kuca', stanje === 'zadatak');
    /* NBT-TIPKE: vidi se samo tipka koja sada treba */
    h.hidden = zadatak > 0; b.hidden = !(zadatak > 0);
  };
  const dalje = () => { if (!mreza) R.sljedeci(P); na = P.na; };
  const krajPoteza = () => { dalje(); poredaj(); spremi(); stanje = 'mir'; dugmad(); if (mojPotez()) zaprati(); gledajIgraca(na); if (mreza && mojPotez()) { poruka('Ti si na redu!', 1800); if (navigator.vibrate) navigator.vibrate(200); } };

  /* perje i sareni komadi koji izlete iz kreveta */
  const komadi = [];
  const kgeo = new T.PlaneGeometry(0.45, 0.3);
  for (let i = 0; i < 90; i++) {
    const k = new T.Mesh(kgeo, new T.MeshBasicMaterial({ color: [0xffffff, 0xfff4d6, 0xff5d5d, 0x4db3ff, 0xffd23f, 0x5fd97a][i % 6], side: T.DoubleSide }));
    k.visible = false; scena.add(k); komadi.push(k);
  }
  const eksplozija = () => komadi.forEach(k => {
    const a = Math.random() * 6.28, v = 2 + Math.random() * 7;
    k.position.set(TG.x, TG.y, TG.z + 1); k.visible = true;
    k.userData = { x: Math.cos(a) * v, y: 6 + Math.random() * 11, z: Math.sin(a) * v, r: Math.random() * 9 };
  });

  function olaksanje() {
    stanje = 'predah'; tamaCilj = 0; okret = 2.4; Z.olaksanje(); bljesni('rgba(95,217,122,.45)');
    poruka('Uffff... tata spava! 😮‍💨', 2400, true); dugmad(); kasnije(2.6, krajPoteza);
    kasnije(0.6, () => { const f = soba.figure[na]; vrati(); poleti(f.position.x, f.position.z, blizu()); N.reakcija(f, 7, 1.9); });
  }
  function povratak() {
    e = -1; stanje = 'povratak'; N.zakljucano = false; Z.smiri();
    const h = hod[na]; h.polje = h.do_ = 0; h.t = 0;
    const u = uzeto, tko = na, moja = verzija; uzeto = null;
    const leti_ = () => { if (moja !== verzija) return; makniKarticu(); let_ = { od: soba.figure[tko].position.clone(), u: 0 }; poruka(IMENA[tko] + ' se vraća na START', 2600); };
    if (u && u.od >= 0 && u.od !== tko) { predaja(u.stvar, u.od, tko); kasnije(3, leti_); } else leti_();
  }
  function prasak() {
    e = 0; trzaj = 1; tamaCilj = 0; tamaSad = 0; bljesni('#fff'); Z.prasak(); eksplozija();
    Object.keys(soba.predmeti).forEach(i => { igre[i] = 0.001; });
    poruka('TATA SE PROBUDIO!!!', 4800, true); gledajTatu(24);
    const krivac = na;
    kasnije(1.8, () => {
      const f = soba.figure[krivac]; vrati(); poleti(f.position.x, f.position.z, kam.aspect < 1 ? 26 : 22);
      N.reakcija(f, (krivac * 5 + hod[krivac].polje) % 6);
    });
    if (navigator.vibrate) navigator.vibrate([400, 80, 200, 80, 600]);
    kasnije(5.5, povratak);
  }
  let uzeto = null;
  function probudi(o) {
    if (stanje === 'budjenje') return;
    uzeto = o || null;
    stanje = 'budjenje'; zadatak = 0; red.length = 0; N.zakljucano = true; prsti.clear();
    Z.tisina(); zaprati(); tamaCilj = 0.9; budnost = 0.6; vire = 0.6; gledajTatu(26); dugmad(); kasnije(0.6, prasak);
  }
  function pritisak() {
    if (stanje !== 'zadatak' || !mojPotez()) return;
    if (mreza) { stanje = 'salje'; dugmad(); return mreza.salji({ t: 'pritisni' }); }
    const o = R.pritisni(P, slucajno); if (!o) return;
    spremi(); /* ishod je odmah spremljen, osvjezavanje ga ne mijenja */
    kuca(o);
  }
  function kuca(o) {
    stanje = 'cekanje';
    const traje = 1.1 + slucajno() * 1.8, r = (ukupno - zadatak + 1) / ukupno;
    Z.budilnik(); Z.napni(0.35 + 0.65 * r); Z.cekanje(traje); tamaCilj = 0.45 + 0.4 * r; gledajTatu(32 - 9 * r); budnost = traje;
    /* lazna uzbuna: nekad samo zaviri, neovisno o ishodu */
    if (slucajno() < 0.45) kasnije(traje * (0.3 + slucajno() * 0.35), () => { vire = 0.45; Z.skripa(); });
    poruka('. . .', traje * 1000); dugmad();
    kasnije(traje, () => {
      if (o.budi) return probudi(o);
      zadatak = o.jos;
      if (!zadatak) return olaksanje();
      stanje = 'zadatak'; poruka('Još spava... još ' + zadatak + '×', 1700); dugmad();
    });
  }
  function stigao() {
    poredaj();
    const o = mreza ? mreza.ishod : R.stigni(P, PL); if (!o) return;
    if (o.tip === 'cilj') { N.frizider.rotation.y = -1.9; pobjeda(na); return dugmad(); }
    spremi();
    const bk = PL.buke[P.polje[na]];
    if (o.tip === 'mirno' || !bk) { stanje = 'predah'; kasnije(1.2, krajPoteza); return dugmad(); }
    /* prvo kartica sa slikom i brojem, tek onda pogled na tatu */
    stanje = 'priprema'; dugmad(); igre[P.polje[na]] = 0.001; Z.predmet(bk[0]);
    const vl = R.vlasnik(P, bk[0]);
    pokaziKarticu(bk, o.tip === 'buka' ? 'Kartica: ' + IMENA[vl] + ' · pritisni ⏰ ' + bk[1] + '×' : o.tip === 'tvoja' ? 'Tvoja kartica: siguran si!' : 'Ničija kartica: sigurno!', o.tip === 'buka' ? bk[1] : 0);
    kasnije(2.8, () => {
      makniKarticu();
      if (o.tip === 'buka') return buci(o.buka);
      stanje = 'predah'; krajPoteza();
    });
  }
  let izlog = null;
  const makniKarticu = () => { if (izlog) izlog.remove(); izlog = null; };
  const prekrij = () => {
    makniKarticu();
    izlog = document.createElement('div'); izlog.id = 'izlog';
    izlog.style.cssText = 'position:fixed;inset:0;z-index:90;background:#141233aa;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;pointer-events:none;color:#fff4d6;text-align:center';
    document.body.appendChild(izlog); return izlog;
  };
  const natpisKartice = tekst => { const d = document.createElement('div'); d.textContent = tekst; d.style.cssText = 'background:#fff4d6;color:#2a1530;border:4px solid #2a1530;border-radius:18px;padding:10px 16px;font:bold 20px sans-serif;max-width:86vw'; return d; };
  const pokaziKarticu = (bk, tekst, broj) => {
    const w = prekrij(), okv = document.createElement('div'), k = kartica(bk[0]);
    okv.style.cssText = 'position:relative;scale:1.5;margin:48px 0'; okv.appendChild(k);
    if (broj) { const b = document.createElement('div'); b.textContent = broj; b.style.cssText = 'position:absolute;right:-18px;top:-18px;width:52px;height:52px;border-radius:50%;background:#2a1530;border:3px solid #fff4d6;color:#ffe14a;font:bold 30px/52px sans-serif'; okv.appendChild(b); }
    w.append(okv, natpisKartice(tekst));
    okv.animate([{ transform: 'scale(.2) rotate(-25deg)', opacity: 0 }, { transform: 'scale(1.1) rotate(4deg)', opacity: 1, offset: 0.7 }, { transform: 'scale(1) rotate(0deg)', opacity: 1 }], 500);
  };
  /* kartica leti od dosadasnjeg vlasnika do novog */
  const predaja = (stvar, od, komu) => {
    const w = prekrij(), red = document.createElement('div');
    red.style.cssText = 'position:relative;width:min(340px,92vw);height:300px';
    [od, komu].forEach((i, s) => {
      const d = document.createElement('div'); d.style.cssText = 'position:absolute;bottom:0;width:100px;font:bold 18px sans-serif;color:' + BOJA[i] + ';' + (s ? 'right:0' : 'left:0');
      if (N.slike && N.slike[i]) { const im = new Image(); im.src = ((s ? N.slikeSretne : N.slikeTuzne) || [])[i] || N.slike[i]; im.style.cssText = 'width:100px;height:125px;display:block'; d.appendChild(im); }
      d.appendChild(document.createTextNode(IMENA[i])); red.appendChild(d);
    });
    const k = kartica(stvar, true); k.style.cssText += ';position:absolute;top:0;left:0'; red.appendChild(k);
    w.append(red, natpisKartice(IMENA[od] + ' predaje karticu: ' + IMENA[komu]));
    const kraj = red.offsetWidth - 86;
    k.animate([{ transform: 'translate(7px,130px) scale(.6)' }, { transform: 'translate(' + kraj / 2 + 'px,0) scale(1.5) rotate(360deg)', offset: 0.5 }, { transform: 'translate(' + (kraj - 7) + 'px,130px) scale(.8) rotate(720deg)' }], { duration: 2200, delay: 300, fill: 'both', easing: 'ease-in-out' });
    Z.korak();
  };
  function buci(buka) {
    stanje = 'priprema'; poruka('BUKA!', 1100, true); trzaj = 0.3; gledajTatu(34); dugmad();
    kasnije(1.2, () => {
      stanje = 'zadatak'; zadatak = P.zadatak; ukupno = P.ukupno; Z.napni(0.2); tamaCilj = 0.35; gledajTatu(34); budnost = 0.7;
      poruka('Psst! Pritisni budilnik ' + zadatak + '×', 2200); dugmad();
    });
  }

  /* NBT-OPET: slavlje za pobjednika i nova partija */
  const vrata = N.frizider.rotation.y;
  function pobjeda(i) {
    stanje = 'kraj'; obrisi(); zatvori(); if (N.dodaci && !bot(i)) N.dodaci.pobjeda(i, !mreza); Z.olaksanje(); bljesni('rgba(255,210,63,.6)'); gledajIgraca(i);
    poruka(IMENA[i] + ' pobjeđuje! 🎉', 2200, true);
    soba.figure.forEach((f, j) => { if (f.visible) N.reakcija(f, j === i ? 6 : j % 2 ? 7 : 9, 2.4); });
    kasnije(2.4, () => {
      const w = document.createElement('div'); w.id = 'slavlje';
      w.style.cssText = 'position:fixed;inset:0;z-index:100;overflow:hidden;background:#141233cc;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center';
      const n = document.createElement('div');
      n.textContent = IMENA[i] + ' pobjeđuje!';
      n.style.cssText = "font:40px 'Luckiest Guy','Baloo 2',cursive;color:#ffd23f;text-shadow:0 4px 0 #2a1530";
      const slika = document.createElement(N.slike && N.slike[i] ? 'img' : 'div');
      if (slika.tagName === 'IMG') slika.src = (N.slikeSretne || [])[i] || N.slike[i]; else slika.textContent = '🏆';
      slika.style.cssText = 'width:200px;height:250px;font-size:120px';
      const b = document.createElement('button'); b.textContent = '🔁 Igraj opet'; b.style.cssText = 'font-size:26px;position:relative;z-index:2';
      b.onclick = () => { w.remove(); novaIgra(); };
      if (mreza) { b.textContent = mreza.domacin ? '🔁 Igraj opet' : '⌛ Domaćin pokreće novu igru'; b.onclick = () => { if (mreza.domacin) mreza.salji({ t: 'opet' }); }; }
      w.append(n, slika, b); document.body.appendChild(w);
      slika.animate([{ transform: 'translateY(0) rotate(-6deg)' }, { transform: 'translateY(-24px) rotate(6deg)' }], { duration: 500, iterations: Infinity, direction: 'alternate' });
      for (let k = 0; k < 60; k++) {
        const s = document.createElement('i');
        s.style.cssText = 'position:absolute;top:-20px;width:10px;height:16px;pointer-events:none;left:' + Math.random() * 100 + '%;background:' + BOJA[k % 7];
        w.appendChild(s);
        s.animate([{ transform: 'translateY(0) rotate(0deg)' }, { transform: 'translateY(' + (innerHeight + 40) + 'px) rotate(' + (360 + Math.random() * 720) + 'deg)' }], { duration: 2000 + Math.random() * 2500, delay: Math.random() * 2000, iterations: Infinity });
      }
    });
  }
  function ocisti() {
    verzija++; makniKarticu(); zaprati(); zatvori(); red.length = 0; vuca = null; prsti.clear(); N.zakljucano = false; Z.smiri();
    document.querySelectorAll('#slavlje,.kotac').forEach(x => x.remove());
    N.frizider.rotation.y = vrata; boja.style.display = 'none'; el('poruka').classList.remove('da');
    stanje = 'mir'; zadatak = ukupno = promasaji = 0; tamaCilj = 0; e = -1; let_ = null;
    soba.figure.forEach((f, i) => { hod[i].polje = hod[i].do_ = hod[i].t = 0; f.position.copy(mjesto(i, 0)); f.rotation.y = 0; });
  }
  function novaIgra() {
    obrisi(); ocisti(); P = null;
    igraci = [0, 1, 2]; na = 0; karte = Array.from({ length: 7 }, () => []); dugmad(); izbor(true);
  }

  /* NBT-SPREMI: cijelo stanje partije cuva se u pregledniku */
  const KLJUC = 'nbt-partija';
  const spremi = () => { try { if (P && !mreza) localStorage.setItem(KLJUC, JSON.stringify(P)); } catch (e) { /* igra radi i bez spremanja */ } };
  const obrisi = () => { if (mreza) return; try { localStorage.removeItem(KLJUC); } catch (e) { /* nista */ } };
  const procitaj = () => {
    try { const s = JSON.parse(localStorage.getItem(KLJUC)); return R.ispravno(s, PL) ? s : null; } catch (e) { return null; }
  };
  const nastavi = s => {
    zatvori(); red.length = 0; vuca = null; N.zakljucano = false;
    P = s; if (P.faza === 'predah') R.sljedeci(P);
    igraci = P.igraci; na = P.na; karte = P.karte;
    imenaBotova();
    soba.figure.forEach((f, i) => { f.visible = igraci.includes(i); hod[i].polje = hod[i].do_ = P.polje[i]; hod[i].t = 0; f.rotation.y = 0; });
    poredaj(); spremi(); if (mojPotez()) zaprati(); gledajIgraca(na);
    if (P.faza === 'vuci') {
      meta = P.meta; promasaji = 0; stanje = 'vuci'; zaBoju(P.k);
      poruka(mojPotez() ? 'Dodirni osvijetljeno polje' : IMENA[na] + ' pomiče figuru', 2200); dugmad();
    } else if (P.faza === 'zadatak') {
      stanje = 'zadatak'; zadatak = P.zadatak; ukupno = P.ukupno; Z.napni(0.2); tamaCilj = 0.35; gledajTatu(34);
      poruka(mojPotez() ? 'Psst! Pritisni budilnik ' + zadatak + '×' : IMENA[na] + ' pritišće budilnik', 2200); dugmad();
    } else if (P.faza === 'kraj') {
      pobjeda(na);
    } else { stanje = 'mir'; dugmad(); }
  };

  /* NBT-MREZA: poruke posluzitelja prikazuju se redom, kad prikaz bude spreman */
  const CEKA = { zavrti: 'mir', pomak: 'vuci', pritisak: 'zadatak' };
  const uskladi = s => { ocisti(); nastavi(JSON.parse(JSON.stringify(s))); };
  const obradi = () => {
    if (!mreza || !cekaju.length) return;
    const { s, d, od } = cekaju[0], v = d && d.vrsta;
    if (CEKA[v] && P) {
      if (!(stanje === 'salje' || (stanje === CEKA[v] && na === d.tko))) {
        if (Date.now() - od > 15000) { cekaju.shift(); uskladi(s); }
        return;
      }
      cekaju.shift(); const poslao = stanje === 'salje'; P = s; karte = P.karte; na = d.tko;
      if (v === 'zavrti') vrti(d);
      else if (v === 'pritisak') kuca(d);
      else {
        mreza.ishod = d.ishod;
        if (poslao) stigao();
        else { stanje = 'hoda'; meta = d.meta; boja.style.display = 'none'; hod[na].do_ = d.meta; gledajIgraca(na); dugmad(); }
      }
      return;
    }
    cekaju.shift();
    if (!P || v === 'kreni' || v === 'preskok') { uskladi(s); if (v === 'kreni') spil.onclick(); if (mojPotez() && navigator.vibrate) navigator.vibrate(200); }
    else if (stanje !== 'salje') karte = s.karte;
  };
  const natpisi = {};
  const imenuj = (i, ime) => {
    IMENA[i] = ime;
    if (i > 3 || natpisi[i] === ime) return;
    natpisi[i] = ime;
    const f = soba.figure[i], m = f.children[0];
    m.children.filter(x => x.userData.natpis).forEach(x => m.remove(x));
    const z = N.natpis(ime, BOJA[i]); z.position.y = 4.6; z.userData.natpis = true;
    z.material.userData = { p: z.material.transparent, o: 1, d: z.material.depthWrite }; m.add(z);
    f.updateWorldMatrix(true, true);
    f.userData.vrh = (new T.Box3().setFromObject(f).max.y - f.position.y) / (f.scale.x / f.userData.mjera.x);
  };
  const OSNOVNA = IMENA.slice();
  function imenaBotova() {
    if (mreza) return;
    OSNOVNA.forEach((ime, i) => { const n = (bot(i) ? '🤖 ' : '') + ime; IMENA[i] = n; if (bot(i) || natpisi[i]) imenuj(i, n); });
  }
  N.veza = {
    ploca: { polja: PL.polja, boje: PL.boje, buke: Object.fromEntries(Object.entries(PL.buke).map(([k, v]) => [k, [v[0], v[1]]])) },
    spoji: (ja, salji) => { ocisti(); mreza = { ja, salji, domacin: false, ishod: null }; cekaju.length = 0; P = null; },
    domacin: da => { if (mreza) mreza.domacin = da; },
    imena: popis => {
      popis.forEach(x => imenuj(x.figura, x.ime));
      soba.figure.forEach((f, i) => { f.visible = popis.some(x => x.figura === i); });
      if (!P) poredaj();
    },
    primi: (s, d) => cekaju.push({ s, d, od: Date.now() }),
    greska: () => { if (stanje === 'salje' && P) uskladi(P); },
    javi: tekst => poruka(tekst, 2500),
    lokalno: () => { mreza = null; izbor(true); },
    novaIgra: () => {
      if (mreza) return poruka('Preko interneta: Igraj opet na kraju partije', 2500);
      if (!el('uvod') && confirm('Prekinuti igru i početi novu?')) novaIgra();
    }
  };

  el('budilnik').onclick = pritisak;
  /* NBT-BOT: na jednom uređaju igra sama vuče poteze za botove */
  function botPotez() {
    if (stanje === 'mir') { const o = R.zavrti(P, PL, slucajno); if (o) { spremi(); vrti(o); } }
    else if (stanje === 'vuci') {
      if (!R.pomakni(P)) return;
      boja.style.display = 'none'; stanje = 'hoda'; hod[na].do_ = meta; gledajIgraca(na); dugmad();
      if (hod[na].polje >= meta) stigao();
    } else { const o = R.pritisni(P, slucajno); if (o) { spremi(); kuca(o); } }
  }
  let botOd = 0;
  const brziBotovi = () => { try { return localStorage.getItem('nbt-brzina') === 'brzo'; } catch (e) { return false; } };
  setInterval(() => {
    if (mreza || !P || !bot(na) || !['mir', 'vuci', 'zadatak'].includes(stanje) || el('uvod') || document.hidden || document.querySelector('.pz:not(.kotac)')) { botOd = 0; return; }
    if (!botOd) botOd = Date.now();
    else if (Date.now() - botOd >= (brziBotovi() ? 350 : 1400)) { botOd = 0; botPotez(); }
  }, 300);
  /* NBT-KARTE: izbor igraca, kotac, povlacenje figure, otvorene kartice */
  const SLIKE = { bubanj: '🥁', robot: '🤖', patka: '🦆', vlak: '🚂', pas: '🐶', tv: '📺', radio: '📻', gitara: '🎸', lonci: '🍲', mikser: '🍹', cajnik: '🫖', toster: '🍞', vaza: '🏺', macka: '🐱', papagaj: '🦜', kukavica: '🕰️' };
  let igraci = [0, 1, 2], karte = Array.from({ length: 7 }, () => []), vuca = null, meta = 0, promasaji = 0;
  const css = n => '#' + n.toString(16).padStart(6, '0');
  const stil = document.createElement('style');
  /* stil je u css/style.css */
  document.head.appendChild(stil);
  const prozor = (naslov, gumbi) => {
    const p = document.createElement('div'); p.className = 'pz'; p.innerHTML = '<b>' + naslov + '</b><div></div>';
    gumbi.forEach(([tekst, fn]) => { const b = document.createElement('button'); b.textContent = tekst; b.onclick = () => { p.remove(); fn(); }; p.lastChild.appendChild(b); });
    document.body.appendChild(p); return p;
  };
  const spil = document.createElement('button'); spil.id = 'spil'; spil.textContent = '🃏'; document.body.appendChild(spil);
  const boja = sloj('boja');
  spil.onclick = () => pregled();
  const sveStvari = () => Object.values(N.SOBE).flatMap(o => Object.values(o.buka).map(x => x[0]));
  const izbor = lokalno => {
    if (!lokalno && N.net && N.net.ponudi()) return;
    const staro = procitaj();
    if (staro) return prozor('Igra je započeta. Na redu: ' + IMENA[staro.faza === 'predah' ? R.poslije(staro) : staro.na], [['▶ Nastavi', () => nastavi(staro)], ['🆕 Nova igra', () => { obrisi(); izbor(true); }]]);
    const odabrani = []; let brojBotova = 0;
    const p = prozor('Tko igra? Svatko dodirne svoju boju.', []);
    IMENA.forEach((ime, i) => { if (i === 3) return; const b = document.createElement('button'); b.textContent = ime; if (N.slike && N.slike[i]) { const s = new Image(); s.src = N.slike[i]; s.style.cssText = 'display:block;width:72px;height:90px;margin:0 auto'; b.prepend(s); b.style.fontSize = '18px'; b.style.color = '#2a1530'; } b.style.background = BOJA[i]; b.style.opacity = 0.4; b.onclick = () => { const k = odabrani.indexOf(i); k < 0 ? odabrani.push(i) : odabrani.splice(k, 1); b.style.opacity = k < 0 ? 1 : 0.4; }; p.lastChild.appendChild(b); if (i > 3) { odabrani.push(i); b.style.opacity = 1; } });
    const botovi_ = document.createElement('button'); botovi_.textContent = '🤖 Botovi: 0'; botovi_.style.cssText = 'font-size:22px';
    botovi_.onclick = () => { brojBotova = (brojBotova + 1) % (4 - odabrani.filter(i => i < 3).length); botovi_.textContent = '🤖 Botovi: ' + brojBotova; };
    p.appendChild(botovi_);
    const kreni = document.createElement('button'); kreni.textContent = '▶ Igraj'; p.appendChild(kreni);
    const kako = document.createElement('button'); kako.textContent = '❓ Kako se igra'; kako.style.cssText = 'font-size:18px;background:#fff4d6;color:#2a1530'; kako.onclick = () => N.pravila(); const par = document.createElement('div'); par.style.alignItems = 'center'; const pisana = document.createElement('button'); pisana.textContent = '📜 Pravila'; pisana.style.cssText = kako.style.cssText; pisana.onclick = () => N.tekstPravila(); par.append(kreni, kako, pisana); p.appendChild(par);
    if (N.net && N.net.mogu()) { const zovi = document.createElement('button'); zovi.textContent = '📨 Pozovi preko interneta'; zovi.style.cssText = 'font-size:22px'; zovi.onclick = () => N.net.pozovi(zovi); p.appendChild(zovi); }
    kreni.onclick = () => {
      if (!odabrani.length) return;
      const botovi = [0, 1, 2].filter(i => !odabrani.includes(i)).slice(0, brojBotova);
      if (odabrani.length + botovi.length < 2) return;
      P = R.nova(odabrani.concat(botovi), sveStvari(), slucajno); P.botovi = botovi; imenaBotova(); igraci = P.igraci; na = P.na; karte = P.karte; soba.figure.forEach((f, i) => { f.visible = igraci.includes(i); });
      spremi(); p.remove(); dugmad(); gledajIgraca(na); spil.onclick();
    };
  };
  document.addEventListener('click', e => { if (e.target.closest('#start')) izbor(); }, true);
  /* NBT-KARTE2: velike kartice u donjoj ploci (tabla ostaje vidljiva) i isticanje figure */
  const KARTICE = {
    bubanj: ['Bubanj', 0], robot: ['Robot', 0], patka: ['Patkica', 0], vlak: ['Vlakić', 0],
    pas: ['Pas', 1], tv: ['Televizor', 1], radio: ['Radio', 1], gitara: ['Gitara', 1],
    lonci: ['Lonci', 2], mikser: ['Mikser', 2], cajnik: ['Čajnik', 2], toster: ['Toster', 2],
    vaza: ['Vaza', 3], macka: ['Mačka', 3], papagaj: ['Papagaj', 3], kukavica: ['Kukavica', 3]
  };
  const SOBE_K = [['Dječja soba', '#2f9bff'], ['Boravak', '#3fb865'], ['Kuhinja', '#ff8a2b'], ['Tatina soba', '#a45ee5']];
  const stil2 = document.createElement('style');
  /* stil je u css/style.css */
  document.head.appendChild(stil2);
  const kartica = (k, mala) => {
    const [ime, s] = KARTICE[k] || [k, 0], b = document.createElement('button');
    b.className = 'kk' + (mala ? ' mala' : ''); b.style.setProperty('--b', SOBE_K[s][1]);
    b.innerHTML = '<span class="soba">' + SOBE_K[s][0] + '</span><span class="lice"><span class="kut" style="left:5px;top:4px">⭐</span><span class="slika">' + SLIKE[k] + '</span><span class="kut" style="right:5px;bottom:4px">💤</span></span><span class="ime">' + ime + '</span>';
    return b;
  };
  let ploca = null;
  const zatvori = () => { if (ploca) ploca.remove(); ploca = null; el('traka').style.display = ''; };
  const otvori = (naslov, moze) => {
    zatvori();
    ploca = document.createElement('div'); ploca.id = 'ploca';
    ploca.innerHTML = '<div class="glava"><span></span><span><button>👀 Tabla</button></span></div><div class="tijelo"></div>';
    ploca.querySelector('.glava span').textContent = naslov;
    const gumbi = ploca.querySelector('.glava span:last-child'), sakrij = gumbi.firstChild;
    sakrij.onclick = () => { sakrij.textContent = ploca.classList.toggle('skupljeno') ? '🃏 Kartice' : '👀 Tabla'; };
    if (moze) { const x = document.createElement('button'); x.textContent = '✔'; x.onclick = zatvori; gumbi.appendChild(x); }
    el('traka').style.display = 'none'; document.body.appendChild(ploca);
    return ploca.querySelector('.tijelo');
  };
  const pregled = () => {
    const tijelo = otvori('Kartice igrača', true);
    igraci.forEach(i => {
      const h = document.createElement('div'), red = document.createElement('div');
      h.textContent = IMENA[i]; h.style.cssText = 'font-weight:bold;margin-top:8px;color:' + BOJA[i]; red.className = 'red';
      karte[i].forEach(k => red.appendChild(kartica(k, true)));
      if (!karte[i].length) red.textContent = '-';
      tijelo.append(h, red);
    });
  };

  /* figura na redu: veca i puna, ostale prozirne; svaka figura dobije svoje materijale */
  const materijali = f => { const m = []; f.traverse(o => { if (o.material) m.push(...[].concat(o.material)); }); return m; };
  soba.figure.forEach(f => {
    f.userData.mjera = f.scale.clone();
    f.traverse(o => {
      if (!o.material) return;
      o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone();
      o.userData.sjena = o.castShadow;
    });
    materijali(f).forEach(m => { m.userData = { p: m.transparent, o: m.opacity, d: m.depthWrite }; });
  });
  let istaknut = -1;
  const istakni = (i, t) => {
    if (i !== istaknut) {
      istaknut = i;
      soba.figure.forEach((f, j) => {
        const blijeda = i >= 0 && j !== i;
        f.scale.copy(f.userData.mjera);
        materijali(f).forEach(m => {
          const u = m.userData;
          m.transparent = blijeda || u.p; m.opacity = blijeda ? u.o * 0.22 : u.o; m.depthWrite = blijeda ? false : u.d; m.needsUpdate = true;
        });
        f.traverse(o => { if (o.material) o.castShadow = !blijeda && o.userData.sjena; });
      });
    }
    if (i >= 0) soba.figure[i].scale.copy(soba.figure[i].userData.mjera).multiplyScalar(1.35 + Math.sin(t * 6) * 0.08);
  };

  /* oznaka TI i svijetleci prsten za figuru na potezu */
  soba.figure.forEach(f => { f.updateWorldMatrix(true, true); f.userData.vrh = new T.Box3().setFromObject(f).max.y - f.position.y; });
  const tiSlika = N.platno(256, 192, c => {
    c.lineJoin = 'round'; c.fillStyle = '#ffd23f'; c.strokeStyle = '#2a1530'; c.lineWidth = 12; c.beginPath();
    [[40, 10], [216, 10], [216, 116], [166, 116], [128, 182], [90, 116], [40, 116]].forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y));
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#2a1530'; c.font = "900 80px 'Luckiest Guy',sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TI', 128, 68);
  });
  const tiZnak = new T.Sprite(new T.SpriteMaterial({ map: tiSlika, depthTest: false }));
  tiZnak.scale.set(2, 1.5, 1); tiZnak.renderOrder = 12; scena.add(tiZnak);
  const tiKrug = new T.Mesh(new T.RingGeometry(0.8, 1.15, 32), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false }));
  tiKrug.rotation.x = -Math.PI / 2; scena.add(tiKrug);
  const oznaciNa = t => {
    const vidi = !el('uvod') && !!(P || !mreza) && !['budjenje', 'povratak', 'kraj'].includes(stanje);
    const moja = mreza ? mreza.ja : na;
    /* u guzvi natpis imaju samo moja figura i ona na redu */
    soba.figure.forEach((f, j) => {
      const z = f.children[0].children.find(x => x.userData.natpis);
      if (z) z.visible = j === na || j === moja || !soba.figure.some((g, k) => k !== j && g.visible && g.position.distanceTo(f.position) < 3);
    });
    tiZnak.visible = tiKrug.visible = vidi;
    if (stanje !== 'vuci') soba.figure.forEach((f, j) => f.scale.copy(f.userData.mjera).multiplyScalar(!vidi ? 1 : j === moja ? 1.15 : j === na ? 1.05 : 1));
    if (!vidi) return;
    const f = soba.figure[moja], vel = f.scale.x / f.userData.mjera.x;
    tiZnak.position.set(f.position.x, f.position.y + f.userData.vrh * vel + 0.8 + Math.abs(Math.sin(t * 5)) * 0.5, f.position.z);
    tiKrug.position.set(f.position.x, f.position.y + 0.07, f.position.z);
    tiKrug.material.opacity = 0.65 + 0.35 * Math.sin(t * 6);
  };

  el('hodaj').onclick = () => {
    if (stanje !== 'mir' || !P || !mojPotez()) return;
    if (mreza) { stanje = 'salje'; dugmad(); return mreza.salji({ t: 'zavrti' }); }
    const o = R.zavrti(P, PL, slucajno); if (!o) return;
    spremi(); vrti(o);
  };
  function vrti(o) {
    stanje = 'kotac'; dugmad();
    const moja = verzija, sve = N.BOJE.map(css), boje = sve.concat('#fff4d6'), korak = 360 / boje.length;
    const DUGA = 'conic-gradient(' + sve.concat(sve[0]).join(',') + ')';
    const p = prozor('▼', []), kolo = p.lastChild; p.classList.add('kotac');
    kolo.style.cssText = 'width:270px;height:270px;border-radius:50%;border:8px solid #fff4d6;transition:transform 3s cubic-bezier(.15,.7,.15,1);background:conic-gradient(' + boje.map((b, i) => b + ' ' + i * korak + 'deg ' + (i + 1) * korak + 'deg').join(',') + ')';
    /* polje sa zvijezdom u svim bojama */
    const zv = document.createElement('div'), sred = (N.BOJE.length + 0.5) * korak * Math.PI / 180;
    zv.style.cssText = 'position:absolute;width:74px;height:74px;left:' + (135 - 8 + Math.sin(sred) * 86 - 37) + 'px;top:' + (135 - 8 - Math.cos(sred) * 86 - 37) + 'px;rotate:' + sred + 'rad;background:' + DUGA + ';clip-path:polygon(50% 0,63% 35%,100% 38%,71% 61%,81% 97%,50% 76%,19% 97%,29% 61%,0 38%,37% 35%)';
    kolo.style.position = 'relative'; kolo.appendChild(zv);
    void kolo.offsetWidth; kolo.style.transform = 'rotate(' + (1800 - (o.k + 0.5) * korak) + 'deg)';
    for (let i = 0; i < 12; i++) setTimeout(() => Z.korak(), i * i * 20);
    setTimeout(() => {
      if (moja !== verzija) return;
      p.remove(); zaBoju(o.k);
      meta = o.meta; promasaji = 0; stanje = 'vuci'; if (mojPotez()) zaprati(); gledajPotez();
      if (o.zvijezda) N.reakcija(soba.figure[na], 8, 2);
      if (o.zvijezda) poruka('⭐ ZVIJEZDA! ' + (mojPotez() ? 'Odvuci figuru naprijed' : IMENA[na] + ' skače naprijed'), 2600, true);
      else poruka(mojPotez() ? 'Dodirni osvijetljeno polje' : IMENA[na] + ' pomiče figuru', 2200);
      dugmad();
    }, 3600);
  }
  /* krug u kutu: boja ili zvijezda u svim bojama */
  const zaBoju = k => {
    const zv = k >= N.BOJE.length;
    boja.style.background = zv ? 'conic-gradient(' + N.BOJE.concat(N.BOJE[0]).map(css).join(',') + ')' : css(N.BOJE[k]);
    boja.textContent = zv ? '⭐' : ''; boja.style.display = 'flex';
  };
  const zraka = new T.Raycaster(), tlo = new T.Plane(new T.Vector3(0, 1, 0), -0.42);
  const uhvati = e => {
    if (stanje !== 'vuci' || vuca || !mojPotez()) return false;
    const v = soba.figure[na].position.clone(); v.y += 0.8; v.project(kam);
    if (Math.hypot((v.x + 1) / 2 * innerWidth - e.clientX, (1 - v.y) / 2 * innerHeight - e.clientY) > 110) return false;
    leti = null; c.setPointerCapture(e.pointerId); vuca = { id: e.pointerId, x: e.clientX, y: e.clientY }; return true;
  };
  /* NBT-GRIMASA: dodir na svoju figuru */
  const GRIMASE = [1, 2, 3, 6, 9];
  let zadnjaGrimasa = 0;
  const grimasa = (i, n) => { const f = soba.figure[i]; if (f && f.visible && GRIMASE[n] !== undefined) N.reakcija(f, GRIMASE[n], 2); };
  N.veza.grimasa = grimasa;
  const dodirni = e => {
    if (!P || !['mir', 'zadatak', 'predah'].includes(stanje)) return;
    const i = mreza ? mreza.ja : na, f = soba.figure[i];
    if (!f || !f.visible) return;
    const v = f.position.clone(); v.y += 1.8; v.project(kam);
    if (Math.hypot((v.x + 1) / 2 * innerWidth - e.clientX, (1 - v.y) / 2 * innerHeight - e.clientY) > 70 || performance.now() - zadnjaGrimasa < 2100) return;
    zadnjaGrimasa = performance.now();
    const n = Math.floor(Math.random() * GRIMASE.length);
    if (mreza) mreza.salji({ t: 'reakcija', r: 9 + n }); else grimasa(i, n);
  };
  const vuciTik = d => {
    if (!vuca) return;
    const dx = vuca.x < 55 ? -1 : vuca.x > innerWidth - 55 ? 1 : 0, dy = vuca.y < 110 ? -1 : vuca.y > innerHeight - 110 ? 1 : 0;
    if (dx || dy) { cilj.x += dx * d * dalj * 0.35; cilj.z += dy * d * dalj * 0.35; namjesti(); }
    tlo.constant = -soba.polja[meta].y; zraka.setFromCamera({ x: vuca.x / innerWidth * 2 - 1, y: 1 - vuca.y / innerHeight * 2 }, kam);
    const t = new T.Vector3(); if (zraka.ray.intersectPlane(tlo, t)) soba.figure[na].position.set(t.x, soba.polja[meta].y + 0.8, t.z);
  };
  const bljesniPolje = p => {
    const m = new T.Mesh(new T.RingGeometry(1.5, 2.1, 32), new T.MeshBasicMaterial({ color: 0xffffff }));
    m.rotation.x = -Math.PI / 2; m.position.set(p.x, 0.6, p.z); scena.add(m); setTimeout(() => scena.remove(m), 1200);
  };
  /* NBT-SJAJ: ciljno polje pulsira, a dovoljno ga je dodirnuti */
  const sjaj = new T.Mesh(new T.RingGeometry(1.5, 2.1, 32), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false }));
  sjaj.rotation.x = -Math.PI / 2; sjaj.visible = false; scena.add(sjaj);
  let dodirPoc = null;
  c.addEventListener('pointerdown', e => { dodirPoc = e.isPrimary ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null; });
  const dodirnuto = e => {
    const d = dodirPoc; dodirPoc = null;
    if (!d || d.id !== e.pointerId || e.type !== 'pointerup' || stanje !== 'vuci' || !mojPotez() || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14) return false;
    const p = soba.polja[meta], tocka = new T.Vector3();
    tlo.constant = -p.y; zraka.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2 }, kam);
    return !!zraka.ray.intersectPlane(tlo, tocka) && Math.hypot(tocka.x - p.x, tocka.z - p.z) <= 2.6;
  };
  const pusti = e => {
    if (dodirnuto(e)) { const cilj_ = soba.polja[meta]; soba.figure[na].position.set(cilj_.x, cilj_.y, cilj_.z); }
    else if (!vuca || vuca.id !== e.pointerId) return;
    vuca = null; const f = soba.figure[na], h = hod[na], p = soba.polja[meta];
    if (Math.hypot(f.position.x - p.x, f.position.z - p.z) > 2.6) {
      f.position.copy(mjesto(na, h.polje)); gledajIgraca(na);
      if (++promasaji >= 2) bljesniPolje(p);
      return poruka('Nije to polje', 1400);
    }
    h.polje = h.do_ = meta; f.position.copy(mjesto(na, meta)); boja.style.display = 'none'; Z.korak();
    if (mreza) { stanje = 'salje'; dugmad(); return mreza.salji({ t: 'pomakni' }); }
    R.pomakni(P); stigao(na, h);
  };

  el('karta').onclick = () => { if (N.zakljucano) return; odvoji(); leti = { v: new T.Vector3(0, 0, 0), d: kam.aspect < 1 ? 190 : 108 }; };
  tipkaPrati.onclick = () => { zaprati(); if (stanje === 'zadatak' || stanje === 'cekanje') gledajTatu(34); else gledajIgraca(na); };
  el('glazba').onclick = ev => {
    if (Z.ukljucen) Z.ugasi(); else Z.pokreni();
    ev.target.textContent = Z.ukljucen ? '🔊' : '🔇';
  };
  el('start').onclick = () => { el('uvod').remove(); Z.pokreni(); gledajIgraca(na); };

  poredaj(); dugmad();

  const sat = new T.Clock(); let t = 0, faza = 0, crtano = 0;
  function okvir() {
    const d = Math.min(sat.getDelta(), 0.05); t += d;
    for (let i = red.length - 1; i >= 0; i--) {
      const z = red[i]; if (!z) continue;
      z.s -= d; if (z.s <= 0) { red.splice(i, 1); z.fn(); }
    }
    const staro = faza; faza = (faza + d / 4) % 1;
    if (faza < staro && stanje !== 'budjenje' && stanje !== 'cekanje') Z.hrkanje();
    const dah = faza < 0.45 ? Math.sin(faza / 0.45 * Math.PI / 2) : Math.cos((faza - 0.45) / 0.55 * Math.PI / 2);
    budnost = Math.max(0, budnost - d); vire = Math.max(0, vire - d); okret = Math.max(0, okret - d);
    if (e >= 0) e += d;
    const b = e >= 0 ? Math.max(0, Math.min(1, e * 7, (5.5 - e) * 1.4)) : 0;
    const skok = e >= 0 && e < 2.4 ? Math.abs(Math.sin(e * 8)) * (2.4 - e) * 0.6 : 0;
    const nemir = Math.min(1, budnost);
    tata.trbuh.scale.y = 1 + dah * 0.11 * (1 - b);
    tata.gornji.rotation.x = -b * 0.75; tata.gornji.position.y = b * 1.7 + skok;
    tata.glava.rotation.x = b * 0.55;
    tata.glava.rotation.y = Math.sin(Math.min(1, okret / 2.4) * Math.PI) * 0.8 + Math.sin(t * 17) * 0.16 * b;
    tata.glava.rotation.z = Math.sin(t * 26) * 0.14 * b + Math.sin(t * 15) * nemir * 0.12;
    tata.glava.scale.setScalar(1 + b * (0.35 + Math.sin(t * 20) * 0.05));
    tata.anime(b, vire, dah);
    tata.usta.scale.set(1 + b * 1.1, b > 0.2 ? 0.7 + b * 1.3 + Math.sin(t * 24) * 0.25 : 0.3 + dah * 0.55, 0.5);
    tata.zz.forEach((z, i) => {
      const u = (t / 4 + i / tata.zz.length) % 1;
      z.position.set(1.2 + u * 3 + Math.sin(u * 9) * 0.4, 4.6 + u * 5, -3 - u);
      const v = 0.5 + u * 1.3; z.scale.set(v, v, 1); z.material.opacity = stanje === 'budjenje' || stanje === 'cekanje' ? 0 : Math.sin(u * Math.PI);
    });
    tata.usk.visible = b > 0.2; tata.usk.position.y = 9.5 + Math.sin(t * 9) * 0.6; tata.usk.scale.setScalar(4.5 + Math.sin(t * 16) * 1.2);
    const crveno = b > 0 && Math.sin(t * 18) > 0;
    lampa.intensity = 0.95 + b * 1.8; nebo.intensity = 0.62 + b * 0.15; lampa.color.setHex(crveno ? 0xff2a1a : 0xffb45a);
    scena.background.setHex(crveno ? 0x4a0d18 : 0x141233);

    komadi.forEach(k => {
      if (!k.visible) return;
      const v = k.userData; v.y -= 14 * d;
      k.position.x += v.x * d; k.position.y += v.y * d; k.position.z += v.z * d;
      k.rotation.x += v.r * d; k.rotation.y += v.r * 0.7 * d;
      if (k.position.y < 0) k.visible = false;
    });

    sjaj.visible = stanje === 'vuci' && mojPotez();
    if (sjaj.visible) {
      const p = soba.polja[meta];
      sjaj.position.set(p.x, 0.62, p.z); sjaj.material.opacity = 0.55 + 0.4 * Math.sin(t * 6); sjaj.scale.setScalar(1 + 0.08 * Math.sin(t * 6));
    }
    hod.forEach((h, i) => {
      const f = soba.figure[i];
      if (h.do_ > h.polje) {
        h.t += d * 3.2;
        const a = mjesto(i, h.polje), z = mjesto(i, h.polje + 1), u = Math.min(1, h.t);
        f.position.lerpVectors(a, z, u); f.position.y += Math.sin(u * Math.PI) * 1.3;
        f.rotation.y = Math.atan2(z.x - a.x, z.z - a.z);
        if (h.t >= 1) {
          h.t = 0; h.polje++; Z.korak(); poleti(z.x, z.z, blizu());
          if (h.polje < h.do_) soba.figure.forEach((g, j) => { if (j !== i && g.visible && hod[j].polje === h.polje) N.reakcija(g, 9, 1.6); });
          if (h.polje === h.do_) stigao(i, h);
        }
      }
    });
    if (let_) {
      let_.u = Math.min(1, let_.u + d / 2);
      const f = soba.figure[na], u = let_.u;
      f.position.lerpVectors(let_.od, mjesto(na, 0), u); f.position.y += Math.sin(u * Math.PI) * 7; f.rotation.y += d * 12;
      poleti(f.position.x, f.position.z, blizu());
      if (u >= 1) { let_ = null; f.rotation.y = 0; Z.korak(); kasnije(1, krajPoteza); }
    }
    istakni(stanje === 'vuci' ? na : -1, t);
    vuciTik(d);
    oznaciNa(t);
    obradi();
    if (leti) {
      const k = Math.min(1, d * 3.5); cilj.lerp(leti.v, k); dalj += (leti.d - dalj) * k; namjesti();
      if (cilj.distanceTo(leti.v) < 0.1 && Math.abs(dalj - leti.d) < 0.5) leti = null;
    }
    if (trzaj > 0) {
      trzaj = Math.max(0, trzaj - d / 1.8); namjesti();
      kam.position.x += (Math.random() - 0.5) * trzaj * 2.2; kam.position.y += (Math.random() - 0.5) * trzaj * 2.2;
    }
    /* mrak oko ekrana kuca kao srce */
    tamaSad += (tamaCilj - tamaSad) * Math.min(1, d * 3); puls += d * (5 + tamaCilj * 6);
    tama.style.opacity = tamaSad * (0.86 + 0.14 * Math.pow(Math.max(0, Math.sin(puls)), 6));

    N.plamen.forEach((p, i) => { p.scale.y = 1 + Math.sin(t * (9 + i * 2) + i) * 0.22; p.scale.x = 1 + Math.sin(t * 13 + i * 3) * 0.08; });
    N.kamin.intensity = 0.75 + Math.sin(t * 11) * 0.12 + Math.sin(t * 23) * 0.08;
    Object.keys(igre).forEach(i => {
      igre[i] = Math.min(1, igre[i] + d / 1.6); soba.predmeti[i].anim(igre[i]);
      if (igre[i] >= 1) delete igre[i];
    });
    /* NBT-STEDI: u mirovanju 30 slika u sekundi, inace punom brzinom */
    const kamera = leti && (cilj.distanceToSquared(leti.v) > 0.01 || Math.abs(dalj - leti.d) > 0.05);
    const miruje = (stanje === 'mir' || stanje === 'zadatak') && !kamera && !vuca && !prsti.size && !let_;
    if (!miruje || t - crtano >= 0.03) { crtano = t; crtac.render(scena, kam); }
    requestAnimationFrame(okvir);
  }
  okvir();
  N.proba = { pobjeda, polja: soba.polja, buke: soba.buke, probudi, predmet: i => { igre[i] = 0.001; }, kamera: (x, z, d) => { leti = null; cilj.set(x, 0, z); dalj = d; namjesti(); } };
})(window.NBT);
