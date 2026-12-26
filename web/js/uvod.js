/* Uvodna animacija: posveta, nocna kuca, tata koji spava, naslov. Poslije nje ide igra. */
(function (N) {
  const el = id => document.getElementById(id), PI = Math.PI;
  /* OVDJE CE DOCI odabir figurica i upis imena igraca */
  N.odabirIgraca = N.odabirIgraca || (gotovo => gotovo());

  const staro = el('uvod'); if (staro) staro.style.display = 'none';
  const okvir = document.createElement('div');
  okvir.style.cssText = 'position:fixed;inset:0;z-index:20;background:#0b0a26;transition:opacity .8s';
  okvir.innerHTML = '<canvas style="width:100%;height:100%;display:block"></canvas>' +
    '<button style="position:absolute;left:50%;bottom:12%;transform:translateX(-50%);font-size:26px;white-space:nowrap">✨ Dodirni ✨</button>' +
    '<button style="position:absolute;right:10px;top:10px;font-size:14px;padding:6px 10px;display:none">Preskoči ⏭</button>';
  document.body.appendChild(okvir);
  const platno = okvir.querySelector('canvas'), g = platno.getContext('2d'), [glavno, preskoci] = okvir.querySelectorAll('button');
  const pomoc = document.createElement('button');
  pomoc.textContent = '❓ Kako se igra';
  pomoc.style.cssText = 'position:absolute;left:50%;bottom:calc(12% - 66px);transform:translateX(-50%);font-size:18px;white-space:nowrap;background:#fff4d6;display:none';
  pomoc.onclick = () => N.pravila(); okvir.appendChild(pomoc);
  let W, H, U, pocetak = 0, gotovo = false, ac;
  const velicina = () => {
    const r = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; U = Math.min(W, H * 0.6) / 100;
    platno.width = W * r; platno.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
  };
  addEventListener('resize', velicina); velicina();

  /* zvuk */
  const ton = (hz, traj, vrsta, jac, kraj, za) => {
    if (!ac) return;
    const t = ac.currentTime + (za || 0), o = ac.createOscillator(), v = ac.createGain();
    o.type = vrsta; o.frequency.setValueAtTime(hz, t); if (kraj) o.frequency.exponentialRampToValueAtTime(kraj, t + traj);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(jac, t + 0.02); v.gain.exponentialRampToValueAtTime(0.0001, t + traj);
    o.connect(v); v.connect(ac.destination); o.start(t); o.stop(t + traj + 0.05);
  };
  const jednom = {};
  const zvuk = (kljuc, fn) => { if (!jednom[kljuc]) { jednom[kljuc] = 1; fn(); } };
  const nota = n => 440 * Math.pow(2, (n - 69) / 12);

  /* alati za crtanje */
  const ogr = x => Math.max(0, Math.min(1, x));
  const glatko = x => { x = ogr(x); return x * x * (3 - 2 * x); };
  const odskok = x => { x = ogr(x); return x === 0 || x === 1 ? x : Math.pow(2, -9 * x) * Math.sin((x * 9 - 0.75) * 2.1) + 1; };
  const elipsa = (x, y, a, b, boja, rub) => { g.beginPath(); g.ellipse(x, y, Math.abs(a), Math.abs(b), 0, 0, 7); g.fillStyle = boja; g.fill(); if (rub) { g.lineWidth = rub; g.strokeStyle = '#2a1530'; g.stroke(); } };
  const kutija = (x, y, w, h, r, boja, rub) => {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
    g.fillStyle = boja; g.fill(); if (rub) { g.lineWidth = rub; g.strokeStyle = '#2a1530'; g.stroke(); }
  };
  const zvijezda = (x, y, r, boja, kut) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 + (kut || 0), d = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.sin(a) * d, y - Math.cos(a) * d); } g.closePath(); g.fillStyle = boja; g.fill(); };
  const sjaj = (x, y, r, boja) => { const p = g.createRadialGradient(x, y, 0, x, y, r); p.addColorStop(0, boja); p.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = p; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const font = s => "900 " + s + "px 'Luckiest Guy','Baloo 2',cursive,sans-serif";
  const slovo = (z, x, y, s, boja, kut, mj) => {
    g.save(); g.translate(x, y); g.rotate(kut || 0); g.scale(mj || 1, mj || 1); g.font = font(s); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = s * 0.26; g.strokeStyle = '#2a1530'; g.strokeText(z, 0, s * 0.07); g.lineWidth = s * 0.17; g.strokeText(z, 0, 0);
    g.lineWidth = s * 0.07; g.strokeStyle = '#fff4d6'; g.strokeText(z, 0, 0); g.fillStyle = boja; g.fillText(z, 0, 0); g.restore();
  };
  const BOJE = ['#ff5d5d', '#ffd23f', '#5fd97a', '#4db3ff', '#c084fc', '#ff9f43'];
  const zvijezde = Array.from({ length: 110 }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.8, f: Math.random() * 7 }));
  const krijesnice = Array.from({ length: 140 }, (_, i) => ({ a: Math.random() * 7, v: 0.15 + Math.random() * 0.9, x: Math.random(), y: 0.22 + Math.random() * 0.5, b: BOJE[i % 6] }));
  const nebo = (t, gore, dolje) => {
    const p = g.createLinearGradient(0, 0, 0, H); p.addColorStop(0, gore); p.addColorStop(1, dolje); g.fillStyle = p; g.fillRect(0, 0, W, H);
    zvijezde.forEach(z => { g.globalAlpha = 0.45 + 0.55 * Math.sin(t * 2 + z.f) ** 2; elipsa(z.x * W, z.y * H, z.r, z.r, '#fff'); }); g.globalAlpha = 1;
  };

  /* 1) posveta: slova padaju i odskacu */
  const REDOVI = [['GRUNGER', 1.3, -0.07], ['I', 1.3, 0.2], ['MIZLI', 1.3, 0.04], ['MOJE SVJETLO', 1], ['U MRAKU', 1], ['I INSPIRACIJA.', 0.9]];
  function posveta(t) {
    /* NBT-CITKO: manja, razmaknuta i mirna slova */
    nebo(t, '#07061c', '#2a1c52');
    const svjetlo = glatko((t - 5.2) / 2);
    sjaj(W / 2, H * 0.64, W * (0.3 + svjetlo), 'rgba(255,214,120,' + 0.2 * svjetlo + ')');
    const nestaje = glatko((t - 9.4) / 0.8);
    const RAZ = 0.16;
    let n = 0, y = H * 0.2;
    REDOVI.forEach(([red, mj], r) => {
      let s = 11.5 * U * mj; g.font = font(s);
      s *= Math.min(1, W * 0.86 / (g.measureText(red).width + s * RAZ * (red.length - 1))); g.font = font(s);
      let x = (W - g.measureText(red).width - s * RAZ * (red.length - 1)) / 2;
      y += s * 0.75 + (r === 3 ? s * 1.3 : 0);
      [...red].forEach(z => {
        g.font = font(s);
        const sir = g.measureText(z).width, p = (t - 0.4 - n * 0.105) / 0.9, boja = r < 3 ? BOJE[n % 6] : r < 5 ? '#ffd23f' : '#4db3ff';
        if (z !== ' ') {
          if (p > 0 && nestaje < 1) {
            zvuk('s' + n, () => ton(nota(60 + [0, 2, 4, 7, 9][n % 5] + 12 * (n % 2)), 0.16, 'triangle', 0.16));
            const o = odskok(p);
            g.save(); g.globalAlpha = 1 - nestaje;
            g.translate(x + sir / 2, -s + (y + s) * o); g.rotate((1 - o) * 1.2);
            g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
            g.lineWidth = s * 0.14; g.strokeStyle = '#2a1530'; g.strokeText(z, 0, 0); g.fillStyle = boja; g.fillText(z, 0, 0);
            g.restore();
          }
          n++;
        }
        x += sir + s * RAZ;
      });
      y += s * 0.75;
    });
    if (t > 4) for (let i = 0; i < 8; i++) { const a = t * 0.6 + i * 0.8; zvijezda(W / 2 + Math.cos(a) * W * 0.46, H * 0.45 + Math.sin(a * 1.4) * H * 0.4, U * 1.4 * (1 + Math.sin(t * 5 + i) * 0.4), BOJE[i % 6], t); }
    if (t > 9.4) {
      zvuk('prsk', () => [72, 76, 79, 84, 88].forEach((m, i) => ton(nota(m), 0.6, 'sine', 0.18, 0, i * 0.07)));
      const k = t - 9.4;
      krijesnice.forEach(c => { g.globalAlpha = ogr(1.6 - k * 0.8); zvijezda(c.x * W + Math.cos(c.a) * k * c.v * W * 0.5, c.y * H + Math.sin(c.a) * k * c.v * H * 0.3 + k * k * 30, U * 2, c.b, k * 5); }); g.globalAlpha = 1;
    }
  }

  /* 2) nocna kuca: prozori se pale, kamera ide u gornji prozor */
  function kuca(t) {
    nebo(t, '#0b1245', '#5a3f8f');
    sjaj(W * 0.78, H * 0.16, U * 30, 'rgba(255,240,180,.5)'); elipsa(W * 0.78, H * 0.16, U * 10, U * 10, '#fff2b0', U); elipsa(W * 0.78 - U * 4, H * 0.16 - U * 2, U * 8.5, U * 8.5, '#141a50');
    if (t > 1 && t < 2.2) { const k = (t - 1) / 1.2; g.strokeStyle = '#fff4d6'; g.lineWidth = 3; g.beginPath(); g.moveTo(W * k, H * (0.05 + 0.2 * k)); g.lineTo(W * k - U * 18, H * (0.05 + 0.2 * k) - U * 6); g.stroke(); zvijezda(W * k, H * (0.05 + 0.2 * k), U * 3, '#fff', t * 9); }
    const zum = 1 + Math.pow(glatko((t - 4) / 2.8), 2) * 7, cx = W / 2, cy = H * 0.62;
    g.save(); g.translate(cx, H * 0.55 + (cy - H * 0.55) * (1 - glatko((t - 4) / 2.8))); g.scale(zum, zum); g.translate(-cx, -(cy - U * 12));
    elipsa(cx, H * 0.95, W * 0.9, H * 0.16, '#1f5c4a', U);
    kutija(cx - U * 33, cy - U * 25, U * 66, U * 62, U * 3, '#e8955a', U);
    g.beginPath(); g.moveTo(cx - U * 42, cy - U * 23); g.lineTo(cx, cy - U * 58); g.lineTo(cx + U * 42, cy - U * 23); g.closePath(); g.fillStyle = '#c0436a'; g.fill(); g.lineWidth = U; g.strokeStyle = '#2a1530'; g.stroke();
    [[-20, 12], [20, 12], [-20, -12], [20, -12], [0, -12]].forEach(([x, y], i) => {
      const upaljen = t > 0.8 + i * 0.5;
      if (upaljen) { zvuk('p' + i, () => ton(nota(72 + i * 3), 0.25, 'sine', 0.15)); sjaj(cx + U * x, cy + U * y, U * 15, 'rgba(255,220,120,.45)'); }
      kutija(cx + U * (x - 7), cy + U * (y - 7), U * 14, U * 14, U * 2, upaljen ? '#ffe38a' : '#2b2f66', U);
      g.fillStyle = '#2a1530'; g.fillRect(cx + U * x - U * 0.4, cy + U * (y - 7), U * 0.8, U * 14); g.fillRect(cx + U * (x - 7), cy + U * y - U * 0.4, U * 14, U * 0.8);
    });
    kutija(cx - U * 7, cy + U * 17, U * 14, U * 20, U * 5, '#8a4b2a', U); elipsa(cx + U * 3, cy + U * 28, U, U, '#ffd23f');
    g.restore();
    const bijelo = glatko((t - 6) / 0.8); if (bijelo > 0) { g.fillStyle = 'rgba(255,227,138,' + bijelo + ')'; g.fillRect(0, 0, W, H); }
  }

  /* 3) soba: tata hrce, figurice se suljaju, jedna buka, oko se otvori */
  const figurica = (x, y, boja, korak, strah) => {
    const s = U * 1.15, sk = Math.abs(Math.sin(korak)) * s * 4;
    g.save(); g.translate(x + (strah ? Math.sin(korak * 40) * s * 0.4 : 0), y - sk);
    g.beginPath(); g.moveTo(-s * 7, 0); g.quadraticCurveTo(0, -s * 24, s * 7, 0); g.closePath(); g.fillStyle = boja; g.fill(); g.lineWidth = s * 0.9; g.strokeStyle = '#2a1530'; g.stroke();
    elipsa(0, -s * 16, s * 5.5, s * 5.5, '#ffd9b3', s * 0.9); elipsa(0, -s * 19.5, s * 5.8, s * 3, boja, s * 0.8);
    [-2, 2].forEach(d => elipsa(d * s, -s * 15.5, s * (strah ? 1.3 : 0.7), s * (strah ? 1.5 : 0.8), '#2a1530'));
    g.restore();
  };
  function spavaonica(t) {
    const oko = t > 5 && t < 6.9 ? glatko((t - 5) * 3) * glatko((6.9 - t) * 3) : 0;
    nebo(t, '#2b2a6b', '#4a4f96');
    g.fillStyle = '#a9693f'; g.fillRect(0, H * 0.72, W, H * 0.28); g.fillStyle = '#7c2d57'; elipsa(W / 2, H * 0.85, W * 0.46, H * 0.09, '#c0436a', U);
    const cx = W / 2, cy = H * 0.42, dah = Math.sin(t * 2.2);
    kutija(cx - U * 42, cy - U * 30, U * 84, U * 34, U * 14, '#8a4b2a', U);
    kutija(cx - U * 30, cy - U * 20, U * 60, U * 22, U * 9, '#d9f0ff', U);
    elipsa(cx, cy - U * 8, U * 19, U * 18, '#f7bf92', U);
    [-1, 1].forEach(d => {
      if (oko > 0 && d > 0) { elipsa(cx + d * U * 8, cy - U * 11, U * 5, U * 5 * oko, '#fff', U * 0.8); elipsa(cx + d * U * 8 + Math.sin(t * 4) * U * 2, cy - U * 11, U * 1.8, U * 1.8 * oko, '#2a1530'); }
      else { g.beginPath(); g.arc(cx + d * U * 8, cy - U * 13, U * 4, 0.3, PI - 0.3); g.lineWidth = U * 1.2; g.strokeStyle = '#2a1530'; g.stroke(); }
      elipsa(cx + d * U * 7, cy - U * 1, U * 7, U * 2.6, '#4a2c1d');
    });
    elipsa(cx, cy - U * 6, U * 4.5, U * 4, '#f29f7c', U * 0.8);
    elipsa(cx, cy + U * 3.5, U * 3, U * (1.5 + Math.max(0, dah) * 2), '#6b1f33', U * 0.6);
    g.save(); g.translate(cx, cy - U * 25); g.rotate(0.1); g.beginPath(); g.moveTo(-U * 17, U * 5); g.quadraticCurveTo(0, -U * 20, U * 26, U * 2); g.lineTo(U * 14, U * 3); g.closePath(); g.fillStyle = '#e63d5a'; g.fill(); g.lineWidth = U; g.stroke(); elipsa(U * 27, U * 3, U * 4, U * 4, '#fff4d6', U); g.restore();
    kutija(cx - U * 38, cy + U * 5 - dah * U * 2, U * 76, U * 30 + dah * U * 2, U * 13, '#4db3ff', U);
    for (let i = 0; i < 4; i++) kutija(cx - U * 32 + i * U * 17, cy + U * 13, U * 13, U * 13, U * 3, BOJE[i], U * 0.7);
    if (!oko) for (let i = 0; i < 3; i++) { const k = (t * 0.35 + i / 3) % 1; g.globalAlpha = Math.sin(k * PI); slovo('Z', cx + U * (20 + k * 20), cy - U * (15 + k * 40), U * (6 + k * 10), '#fff4d6', 0.2); g.globalAlpha = 1; }
    zvuk('hr1', () => { ton(70, 1.2, 'sawtooth', 0.22, 110); ton(900, 0.9, 'sine', 0.06, 500, 1.4); });
    const stoj = t > 5 && t < 6.9, hod = t < 5 ? t : t < 6.9 ? 5 : t - 1.9;
    ['#ff4f6d', '#2f9bff', '#3fd16a', '#ffd23f'].forEach((b, i) => { const k = hod * 0.19 - i * 0.16; figurica(-U * 12 + k * (W + U * 24), H * (0.8 + i % 2 * 0.05), b, stoj ? 0 : hod * 8 + i, stoj); });
    if (!stoj) zvuk('k' + Math.floor(t * 2.5), () => ton(320 + Math.random() * 100, 0.09, 'sine', 0.12, 160));
    const pad = ogr((t - 4.6) / 0.4);
    g.save(); g.translate(W * 0.82, H * 0.72); g.rotate(t > 4.6 && t < 6 ? Math.sin(t * 22) * 0.4 * ogr(6 - t) : 0);
    elipsa(0, -U * 8, U * 6, U * 8, '#3fc1c9', U); [-3, 0, 3].forEach((x, i) => zvijezda(x * U, -U * (18 + i % 2 * 3), U * 3, BOJE[i])); g.restore();
    if (pad > 0 && t < 6.6) { zvuk('dzin', () => [1900, 2500, 3300].forEach((f, i) => ton(f, 0.3, 'triangle', 0.18, 0, i * 0.08))); slovo('DZIN!', W * 0.73, H * 0.62, U * 11, '#ffd23f', -0.2, odskok(pad)); }
    if (oko > 0.5) { slovo('!!!', cx - U * 30, cy - U * 30, U * 16, '#ff5d5d', -0.25, 1 + Math.sin(t * 14) * 0.12); [0, 0.45, 0.9].forEach((d, i) => zvuk('srce' + i, () => ton(75, 0.25, 'sine', 0.8, 40, d))); }
    const ulaz = 1 - glatko(t / 0.8); if (ulaz > 0) { g.fillStyle = 'rgba(255,227,138,' + ulaz + ')'; g.fillRect(0, 0, W, H); }
  }

  /* 4) naslov */
  function naslov(t) {
    nebo(t, '#171347', '#6a2c6f');
    g.save(); g.translate(W / 2, H * 0.38); g.rotate(t * 0.12);
    for (let i = 0; i < 18; i++) { g.rotate(PI / 9); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, H, 0, PI / 18); g.closePath(); g.fillStyle = 'rgba(255,210,63,.10)'; g.fill(); }
    g.restore();
    const tr = ogr(1 - (t - 0.5) * 2) * (t > 0.5 ? 1 : 0);
    g.save(); g.translate((Math.random() - 0.5) * tr * U * 8, (Math.random() - 0.5) * tr * U * 8);
    zvuk('pst', () => ton(3200, 0.5, 'sine', 0.07, 2600));
    if (t > 0.3) { zvuk('bum', () => { ton(150, 1.2, 'sine', 0.9, 35); [60, 64, 67, 72].forEach(m => ton(nota(m), 1.6, 'triangle', 0.16, 0, 0.15)); }); }
    [['NE', 0.27, 28, '#ffd23f'], ['BUDI', 0.38, 31, '#ff5d5d'], ['TATU!', 0.50, 30, '#4db3ff']].forEach(([rijec, y, v, b], i) => {
      const k = (t - 0.3 - i * 0.25) / 0.8; if (k > 0) slovo(rijec, W / 2, H * y, U * v, b, Math.sin(t * 2 + i) * 0.04, odskok(k) * (1 + (1 - ogr(k)) * 2));
    });
    ['#ff4f6d', '#2f9bff', '#3fd16a', '#ffd23f'].forEach((b, i) => figurica(W * (0.2 + i * 0.2), H * 0.75, b, t * 5 + i, false));
    g.restore();
    if (t > 1.6) { glavno.style.display = ''; glavno.textContent = '🎲 Igraj!'; pomoc.style.display = ''; preskoci.style.display = 'none'; }
  }

  const SCENE = [[10.5, posveta], [6.8, kuca], [8.6, spavaonica], [1e9, naslov]];
  function crtaj(sad) {
    if (gotovo) return;
    if (!pocetak) { nebo(sad / 1000, '#07061c', '#2a1c52'); slovo('PSSST...', W / 2, H * 0.4, U * 20, '#ffd23f', Math.sin(sad / 500) * 0.05); }
    else {
      let t = (sad - pocetak) / 1000, i = 0; while (t > SCENE[i][0]) t -= SCENE[i++][0];
      SCENE[i][1](t);
    }
    requestAnimationFrame(crtaj);
  }
  const uIgru = () => {
    if (gotovo) return; gotovo = true; okvir.style.opacity = 0; okvir.style.pointerEvents = 'none';
    N.odabirIgraca(() => el('start').click());
    setTimeout(() => { okvir.remove(); if (ac) ac.close(); }, 900);
  };
  glavno.onclick = () => {
    if (pocetak) return uIgru();
    ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    pocetak = performance.now(); glavno.style.display = 'none'; preskoci.style.display = '';
  };
  preskoci.onclick = uIgru;
  requestAnimationFrame(crtaj);
})(window.NBT);
