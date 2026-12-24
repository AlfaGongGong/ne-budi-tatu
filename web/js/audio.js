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
      sljedece += 0.27 - n * 0.09; korak++;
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
  Z.budjenje = () => {
    if (!Z.ukljucen) return;
    const t = ac.currentTime;
    muz.gain.setValueAtTime(0.0001, t); muz.gain.linearRampToValueAtTime(0.55, t + 5);
    for (let i = 0; i < 28; i++) ton(t + i * 0.055, i % 2 ? 1750 : 2150, 0.07, 'square', 0.09);
    ton(t + 0.3, 140, 0.5, 'sawtooth', 0.35, null, 330); ton(t + 0.8, 330, 1.3, 'sawtooth', 0.35, null, 95);
    suskanje(t + 0.3, 1.8, 500, 900, 0.5, 1.2);
  };
})(window.NBT);
