/* Sav zvuk se pravi u pregledniku (WebAudio), bez fajlova. */
(function (N) {
  let ac, glavni, muz, sum, tikac, korak = 0, sljedece = 0;
  const Z = N.zvuk = { napetost: 0, ukljucen: false };
  const f = n => 440 * Math.pow(2, (n - 69) / 12);
  function ton(t, hz, traj, vrsta, jac, cilj, kraj) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = vrsta; o.frequency.setValueAtTime(hz, t);
    if (kraj) o.frequency.exponentialRampToValueAtTime(kraj, t + traj);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(jac, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + traj);
    o.connect(g); g.connect(cilj || glavni); o.start(t); o.stop(t + traj + 0.05);
  }
  function suskanje(t, traj, hz0, hz1, jac, q) {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = sum; s.loop = true; b.type = 'bandpass'; b.Q.value = q || 2;
    b.frequency.setValueAtTime(hz0, t); b.frequency.linearRampToValueAtTime(hz1, t + traj);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(jac, t + traj * 0.6); g.gain.linearRampToValueAtTime(0.0001, t + traj);
    s.connect(b); b.connect(g); g.connect(glavni); s.start(t); s.stop(t + traj + 0.05);
  }
  /* napeta, sunjajuca tema u a-molu: pizzicato bas, zvoncici i sat */
  const BAS = [45, 0, 52, 0, 45, 0, 51, 52, 44, 0, 52, 0, 41, 0, 40, 0];
  const MEL = [0, 0, 0, 0, 69, 72, 71, 68, 0, 0, 0, 0, 69, 76, 75, 0, 0, 0, 0, 0, 72, 71, 69, 68, 0, 0, 65, 0, 64, 0, 0, 0];
  function zakazi() {
    while (sljedece < ac.currentTime + 0.3) {
      const t = sljedece, n = Z.napetost;
      const b = BAS[korak % 16], m = MEL[korak % 32];
      if (b) { ton(t, f(b), 0.22, 'triangle', 0.5, muz); ton(t, f(b + 12), 0.1, 'square', 0.04, muz); }
      if (m) { ton(t, f(m), 0.5, 'sine', 0.14, muz); ton(t, f(m + 24), 0.18, 'sine', 0.025, muz); }
      if (korak % 2 === 0) ton(t, korak % 4 ? 1500 : 2100, 0.03, 'square', 0.035 + n * 0.05, muz);
      if (n > 0.4 && korak % 4 === 0) { ton(t, 70, 0.18, 'sine', n * 0.6, muz, 40); ton(t + 0.17, 62, 0.16, 'sine', n * 0.4, muz, 38); }
      if (n > 0.65) ton(t, f(81 + (korak % 2)), 0.14, 'sawtooth', 0.018, muz);
      sljedece += 0.27; korak++;
    }
  }
  Z.pokreni = () => {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      glavni = ac.createGain(); glavni.connect(ac.destination);
      muz = ac.createGain(); muz.gain.value = 0.55; muz.connect(glavni);
      sum = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = sum.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    ac.resume(); glavni.gain.value = 1; sljedece = ac.currentTime + 0.1;
    clearInterval(tikac); tikac = setInterval(zakazi, 80); Z.ukljucen = true;
  };
  Z.ugasi = () => { if (!ac) return; clearInterval(tikac); glavni.gain.value = 0; Z.ukljucen = false; };
  /* udah (krkljanje) pa izdah (zvizduk) */
  Z.hrkanje = () => {
    if (!Z.ukljucen) return;
    const t = ac.currentTime;
    for (let i = 0; i < 22; i++) { suskanje(t + i * 0.065, 0.06, 180 + i * 9, 160 + i * 9, 0.5 * Math.sin((i + 1) / 23 * Math.PI), 3); ton(t + i * 0.065, 55 + i, 0.06, 'sawtooth', 0.09 * Math.sin((i + 1) / 23 * Math.PI)); }
    suskanje(t + 1.9, 1.3, 1500, 700, 0.12, 9); ton(t + 1.95, 900, 1.1, 'sine', 0.03, null, 520);
  };
  Z.budilnik = () => { if (!Z.ukljucen) return; const t = ac.currentTime; ton(t, 190, 0.09, 'square', 0.2, null, 90); ton(t + 0.02, 1900, 0.2, 'sine', 0.2); ton(t + 0.02, 2450, 0.16, 'sine', 0.12); };
  Z.korak = () => { if (!Z.ukljucen) return; const t = ac.currentTime; ton(t, 320 + Math.random() * 90, 0.09, 'sine', 0.25, null, 150); };
  Z.predmet = ime => {
    if (!Z.ukljucen) return;
    const t = ac.currentTime;
    if (ime === 'vlak') { [0, 0.5].forEach(d => { ton(t + d, 620, 0.4, 'triangle', 0.35); ton(t + d, 780, 0.4, 'triangle', 0.25); }); for (let i = 0; i < 8; i++) suskanje(t + 0.9 + i * 0.12, 0.08, 1200, 700, 0.3, 1); }
    if (ime === 'gitara') [52, 59, 64, 68, 71, 76].forEach((n, i) => ton(t + i * 0.06, f(n), 1, 'sawtooth', 0.11));
    if (ime === 'lonci') [0, 0.14, 0.3, 0.52, 0.8].forEach((d, i) => { ton(t + d, 520 + i * 130, 0.35, 'square', 0.14); ton(t + d, 1370 + i * 90, 0.3, 'triangle', 0.2); suskanje(t + d, 0.1, 3000, 2000, 0.4, 1); });
    if (ime === 'mikser') { ton(t, 90, 1.4, 'sawtooth', 0.3, null, 420); suskanje(t, 1.4, 600, 3200, 0.45, 2); }
    if (ime === 'cajnik') { ton(t, 900, 1.3, 'sine', 0.25, null, 2300); suskanje(t, 1.3, 2500, 5000, 0.2, 6); }
    if (ime === 'toster') { ton(t, 200, 0.12, 'square', 0.35, null, 700); ton(t + 0.13, 2100, 0.7, 'sine', 0.3); }
    if (ime === 'bubanj') [0, 0.16, 0.32, 0.4, 0.48, 0.72].forEach(d => { ton(t + d, 160, 0.14, 'sine', 0.6, null, 70); suskanje(t + d, 0.08, 900, 600, 0.3, 1); });
    if (ime === 'robot') [60, 72, 64, 76, 67, 79].forEach((n, i) => ton(t + i * 0.11, f(n), 0.09, 'square', 0.14));
    if (ime === 'patka') [0, 0.35, 0.62].forEach(d => ton(t + d, 700, 0.2, 'sawtooth', 0.3, null, 380));
    if (ime === 'pas') [0, 0.3, 0.75].forEach(d => { ton(t + d, 420, 0.16, 'sawtooth', 0.35, null, 180); suskanje(t + d, 0.14, 700, 500, 0.4, 2); });
    if (ime === 'tv') [72, 76, 79, 76, 72, 67, 72, 84].forEach((n, i) => ton(t + i * 0.13, f(n), 0.12, 'square', 0.12));
    if (ime === 'radio') { suskanje(t, 0.4, 800, 3000, 0.3, 4); [67, 67, 70, 72, 70, 74].forEach((n, i) => ton(t + 0.4 + i * 0.16, f(n), 0.15, 'sawtooth', 0.14)); }
    if (ime === 'macka') { ton(t, 500, 0.25, 'sawtooth', 0.22, null, 900); ton(t + 0.24, 900, 0.55, 'sawtooth', 0.22, null, 420); }
    if (ime === 'kukavica') [0, 0.6].forEach(d => { ton(t + d, f(76), 0.22, 'triangle', 0.4); ton(t + d + 0.24, f(72), 0.3, 'triangle', 0.4); });
    if (ime === 'papagaj') [0, 0.28, 0.56].forEach(d => { ton(t + d, 1300, 0.2, 'sawtooth', 0.14, null, 2200); suskanje(t + d, 0.2, 2000, 3000, 0.25, 5); });
    if (ime === 'vaza') { [0, 0.18, 0.34, 0.47].forEach(d => ton(t + d, 1900 + d * 800, 0.12, 'sine', 0.25)); suskanje(t + 0.7, 0.35, 4000, 2500, 0.5, 1); [2600, 3300, 4100].forEach((h, i) => ton(t + 0.75 + i * 0.05, h, 0.3, 'triangle', 0.15)); }
  };
  /* napetost: otkucaji srca i mukli ton koji raste; muzika se stisa, ne ubrzava */
  /* NBT-ZVUKLIKA: 0 prepad, 1 plac, 2 ljutnja, 3 zvizdanje, 4 nesvijest, 5 skrivanje, 6 slavlje, 7 uf, 8 zvijezda, 9 durenje */
  let zadnjiLik = 0;
  Z.reakcija = k => {
    if (!Z.ukljucen) return;
    const t = ac.currentTime + 0.02;
    if (t - zadnjiLik < 0.3) return;
    zadnjiLik = t;
    const niz = (n, razmak, traj, vrsta, jac) => n.forEach((x, i) => ton(t + i * razmak, f(x), traj, vrsta, jac));
    if (k === 0) { ton(t, 350, 0.3, 'sine', 0.5, null, 1400); ton(t + 0.35, 1400, 0.5, 'triangle', 0.3, null, 600); }
    if (k === 1) for (let i = 0; i < 4; i++) ton(t + i * 0.55, 760 - i * 40, 0.45, 'sawtooth', 0.2, null, 380);
    if (k === 2) for (let i = 0; i < 6; i++) ton(t + i * 0.22, 130 + (i % 2) * 35, 0.2, 'sawtooth', 0.4, null, 90);
    if (k === 3) niz([79, 83, 81, 86, 84, 79], 0.28, 0.26, 'sine', 0.3);
    if (k === 4) { ton(t, 900, 1.1, 'sine', 0.35, null, 150); niz([88, 91, 88, 91], 0.3, 0.2, 'triangle', 0.2); }
    if (k === 5) for (let i = 0; i < 10; i++) ton(t + i * 0.11, 1200 + (i % 2) * 180, 0.08, 'square', 0.1);
    if (k === 6) niz([72, 76, 79, 84, 79, 84], 0.17, 0.3, 'square', 0.18);
    if (k === 7) { suskanje(t, 0.7, 1600, 400, 0.35, 1.5); ton(t + 0.75, f(84), 0.4, 'triangle', 0.3); }
    if (k === 8) niz([84, 88, 91, 96], 0.09, 0.3, 'sine', 0.25);
    if (k === 9) { ton(t, 300, 0.25, 'triangle', 0.35, null, 180); ton(t + 0.3, 220, 0.3, 'triangle', 0.3, null, 140); }
  };
  let srce, dron, razina = 0;
  const muzika = (v, za) => { muz.gain.cancelScheduledValues(ac.currentTime); muz.gain.setTargetAtTime(v, ac.currentTime, za || 0.3); };
  function otkucaj() {
    if (Z.ukljucen) { const t = ac.currentTime; ton(t, 75, 0.2, 'sine', 0.35 + razina * 0.6, null, 40); ton(t + 0.19, 64, 0.18, 'sine', 0.25 + razina * 0.45, null, 36); }
    srce = setTimeout(otkucaj, 1100 - razina * 640);
  }
  function stani() {
    clearTimeout(srce); srce = null;
    if (dron) { const t = ac.currentTime; dron.g.gain.cancelScheduledValues(t); dron.g.gain.setTargetAtTime(0.0001, t, 0.05); dron.o.forEach(o => o.stop(t + 0.3)); dron = null; }
  }
  Z.napni = r => {
    if (!ac) return;
    razina = r; muzika(0.1);
    if (!dron) {
      const g = ac.createGain(), filtar = ac.createBiquadFilter(); g.gain.value = 0.0001; filtar.type = 'lowpass'; filtar.frequency.value = 600;
      const o = [110, 116.5].map(hz => { const x = ac.createOscillator(); x.type = 'sawtooth'; x.frequency.value = hz; x.connect(filtar); x.start(); return x; });
      filtar.connect(g); g.connect(glavni); dron = { g, o, filtar };
    }
    const t = ac.currentTime;
    dron.g.gain.setTargetAtTime(0.02 + r * 0.09, t, 0.6);
    dron.filtar.frequency.setTargetAtTime(300 + r * 1500, t, 0.8);
    dron.o.forEach((x, i) => x.frequency.setTargetAtTime([110, 116.5][i] * (1 + r * 0.5), t, 1.2));
    if (!srce) otkucaj();
  };
  Z.smiri = () => { if (!ac) return; stani(); muzika(0.55, 1); };
  Z.tisina = () => { if (!ac) return; stani(); muzika(0.0001, 0.02); };
  /* sat koji otkucava i zvuk koji se penje dok se ceka ishod */
  Z.cekanje = traje => {
    if (!Z.ukljucen) return;
    const t = ac.currentTime;
    for (let s = 0.25; s < traje - 0.1; s += 0.42) ton(t + s, 2400, 0.04, 'square', 0.07);
    ton(t + 0.1, 300, traje, 'sine', 0.07, null, 900);
  };
  Z.skripa = () => { if (!Z.ukljucen) return; const t = ac.currentTime; ton(t, 210, 0.45, 'sawtooth', 0.2, null, 640); suskanje(t, 0.4, 700, 1900, 0.3, 8); };
  Z.olaksanje = () => {
    if (!ac) return;
    stani(); muzika(0.55, 1.5);
    if (!Z.ukljucen) return;
    const t = ac.currentTime;
    suskanje(t, 1.3, 1800, 300, 0.45, 1.5);
    [60, 64, 67, 72, 76, 79].forEach((n, i) => ton(t + 0.6 + i * 0.11, f(n), 0.7, 'triangle', 0.22));
  };
  Z.prasak = () => {
    if (!ac) return;
    stani(); muzika(0.0001, 0.02);
    const t = ac.currentTime;
    muz.gain.setTargetAtTime(0.55, t + 5.5, 1.2);
    if (!Z.ukljucen) return;
    ton(t, 160, 1.6, 'sine', 1, null, 28); ton(t, 90, 1.2, 'square', 0.4, null, 30);
    suskanje(t, 0.5, 3500, 600, 0.9, 0.6); suskanje(t + 0.05, 2.2, 700, 90, 0.7, 0.8);
    for (let i = 0; i < 34; i++) ton(t + 0.25 + i * 0.055, i % 2 ? 1750 : 2150, 0.07, 'square', 0.12);
    [[0.5, 140, 360, 0.6], [1.15, 360, 110, 1.4], [2.7, 130, 300, 0.4], [3.15, 300, 80, 1.3]].forEach(([s, x, y, d]) => { ton(t + s, x, d, 'sawtooth', 0.45, null, y); ton(t + s, x * 1.02, d, 'square', 0.12, null, y); suskanje(t + s, d, 500, 1000, 0.35, 1.2); });
  };
})(window.NBT);
