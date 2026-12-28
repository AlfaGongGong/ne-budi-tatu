/* Igra preko interneta: poveznice, soba, pozivanje i veza s posluziteljem. */
(function (N) {
  const mem = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* bez pamcenja */ } }
  };
  const q = new URLSearchParams(location.search), novi = q.get('kljuc');
  if (novi && /^[0-9a-f]{32}$/.test(novi)) {
    mem.set('nbt-kljuc', novi); q.delete('kljuc');
    history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : ''));
  }
  const kljuc = () => mem.get('nbt-kljuc');
  let kod = q.get('soba'), ws = null, upis = null, ekran = null, usao = false, stop = false, tajmer = 0, skok = null, ponovo = 0, zadnji = 0, sakriveno = 0;

  const novo = (tag, tekst, css) => { const x = document.createElement(tag); if (tekst) x.textContent = tekst; if (css) x.style.cssText = css; return x; };
  const gumb = (tekst, fn) => { const b = novo('button', tekst); b.onclick = fn; return b; };
  const zatvori = () => { if (ekran) ekran.remove(); ekran = null; };
  const prikazi = (...djeca) => { zatvori(); ekran = novo('div', '', 'overflow:auto;padding:12px'); ekran.className = 'pz'; ekran.append(...djeca); document.body.appendChild(ekran); };
  const kako = () => { const d = novo('div'); d.append(gumb('❓ Kako se igra', () => N.pravila()), gumb('📜 Pravila', () => N.tekstPravila())); return d; };
  const salji = m => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); else N.veza.greska(); };

  /* NBT-VEZA: mrtva veza se otkrije i obnovi sama */
  const spoji = () => {
    stop = false; usao = false; clearTimeout(ponovo); zadnji = Date.now();
    const w = ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/api/soba/' + kod);
    w.onopen = () => {
      if (w !== ws) return;
      const k = kljuc(), t = mem.get('nbt-soba-' + kod);
      salji(k ? { t: 'udji', kljuc: k, ploca: N.veza.ploca } : t ? { t: 'udji', tajna: t } : Object.assign({ t: 'udji' }, upis));
    };
    w.onmessage = e => { if (w !== ws) return; zadnji = Date.now(); if (e.data !== 'pong') primi(JSON.parse(e.data)); };
    w.onclose = () => { if (w !== ws || stop) return; N.veza.javi('Veza je pukla, spajam ponovno…'); ponovo = setTimeout(spoji, 2500); };
  };
  const obnovi = () => { if (!ws || stop) return; const w = ws; ws = null; w.close(); spoji(); };
  setInterval(() => {
    if (!ws || stop) return;
    if (Date.now() - zadnji > 45000) obnovi(); else if (ws.readyState === 1) ws.send('ping');
  }, 15000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { sakriveno = Date.now(); return; }
    if (ws && (ws.readyState > 1 || Date.now() - sakriveno > 5000)) obnovi();
  });
  window.addEventListener('online', obnovi);

  function primi(m) {
    if (m.t === 'usao') { usao = true; mem.set('nbt-soba-' + kod, m.tajna); N.veza.spoji(m.ja, salji); if (N.dodaci) N.dodaci.mreza(salji); return; }
    if (m.t === 'reakcija') { if (m.r >= 9) N.veza.grimasa(m.tko, m.r - 9); else if (N.dodaci) N.dodaci.reakcija(m.ime, m.r); return; }
    if (m.t === 'greska') {
      if (usao) { N.veza.greska(); return N.veza.javi(m.poruka); }
      stop = true; ws.close();
      if (!kljuc() && !mem.get('nbt-soba-' + kod)) return obrazac(m.poruka);
      return prikazi(novo('b', m.poruka), gumb('Pokušaj ponovno', spoji), gumb('📱 Igraj na ovom uređaju', () => { zatvori(); if (N.dodaci) N.dodaci.lokalno(); N.veza.lokalno(); }));
    }
    const S = m.soba;
    stanjeSobe = S;
    N.veza.domacin(S.domacin === S.ja); N.veza.imena(S.igraci);
    if (!S.P) cekaonica(S); else { zatvori(); N.veza.primi(S.P, m.dogadjaj); }
    preskakanje(S);
  }

  function pozovi(b) {
    const url = location.origin + '/?soba=' + kod;
    if (navigator.share) navigator.share({ title: 'Ne budi tatu', text: 'Dođi na igru!', url }).catch(() => {});
    else navigator.clipboard.writeText(url).then(() => { b.textContent = 'Poveznica kopirana'; });
  }

  function cekaonica(S) {
    const djeca = [novo('b', 'Soba za igru')];
    S.igraci.forEach(i => djeca.push(novo('span', (i.prisutan ? '✅ ' : '💤 ') + i.ime + (i.figura === S.ja ? ' (ti)' : ''))));
    if (kljuc()) { const b = gumb('📨 Pozovi', () => pozovi(b)); djeca.push(b); }
    if (S.domacin === S.ja) {
      const ima = S.igraci.filter(i => i.bot).length, najvise = 3 - S.igraci.filter(i => !i.bot && i.figura < 3).length;
      djeca.push(gumb('🤖 Botovi: ' + ima, () => salji({ t: 'botovi', n: (ima + 1) % (najvise + 1) })));
    }
    if (S.domacin === S.ja && S.igraci.length > 1) djeca.push(gumb('▶ Kreni', () => salji({ t: 'kreni' })));
    else djeca.push(novo('i', S.domacin === S.ja ? 'Pozovi još nekoga…' : 'Čeka se početak…'));
    djeca.push(kako()); prikazi(...djeca);
  }

  function obrazac(greska) {
    const ime = novo('input', '', 'font-size:24px;padding:10px;border-radius:12px;text-align:center;max-width:80vw');
    ime.maxLength = 12; ime.placeholder = 'Tvoje ime'; ime.value = upis ? upis.ime : '';
    const red = novo('div');
    ['#ff4f6d', '#2f9bff', '#3fd16a'].forEach((boja, i) => {
      const b = gumb('', () => { const v = ime.value.trim(); if (!v) return ime.focus(); upis = { figura: i, ime: v }; prikazi(novo('b', 'Spajam…')); spoji(); });
      b.style.background = boja;
      if (N.slike && N.slike[i]) { const s = new Image(); s.src = N.slike[i]; s.style.cssText = 'display:block;width:64px;height:80px'; b.appendChild(s); } else b.textContent = '●';
      red.appendChild(b);
    });
    prikazi(novo('b', greska || 'Upiši ime pa dodirni figuricu'), ime, red, kako());
  }

  /* domacin moze preskociti igraca kojeg nema vise od minute */
  function preskakanje(S) {
    clearTimeout(tajmer); if (skok) skok.remove(); skok = null;
    const P = S.P;
    if (!P || P.faza === 'kraj' || S.domacin !== S.ja) return;
    const c = P.na;
    const i = S.igraci.find(x => x.figura === c);
    if (!i || i.prisutan) return;
    tajmer = setTimeout(() => {
      skok = gumb('⏭ Preskoči: ' + i.ime, () => salji({ t: 'preskoci' }));
      skok.style.cssText = 'position:fixed;top:140px;left:50%;transform:translateX(-50%);z-index:60';
      document.body.appendChild(skok);
    }, 61000);
  }

  const nova = () => {
    kod = [...crypto.getRandomValues(new Uint8Array(10))].map(x => (x % 36).toString(36)).join('');
    history.replaceState(null, '', '/?soba=' + kod); mem.set('nbt-zadnja', kod);
    prikazi(novo('b', 'Otvaram sobu…')); spoji();
  };

  /* NBT-POZOVI: poziv i naknadno, s bilo kojeg mjesta */
  let stanjeSobe = null;
  const pozoviNaknadno = b => {
    const uSobi = !stop && usao && ws && ws.readyState === 1 && stanjeSobe;
    if (uSobi && !stanjeSobe.P) return pozovi(b);
    if (uSobi && !confirm('Novi igrači mogu ući samo prije početka. Otvoriti novu sobu?')) return;
    const w = ws; ws = null; if (w) w.close();
    stanjeSobe = null;
    document.querySelectorAll('.pz').forEach(x => x.remove());
    nova();
  };

  N.net = {
    mogu: () => !!kljuc(),
    pozovi: pozoviNaknadno,
    ponudi() {
      if (kod && /^[a-z0-9]{8,16}$/.test(kod)) {
        if (kljuc() || mem.get('nbt-soba-' + kod)) { prikazi(novo('b', 'Spajam…')); spoji(); } else obrazac();
        return true;
      }
      if (!kljuc()) return false;
      const djeca = [novo('b', 'Kako igramo?'), gumb('📱 Na ovom uređaju', () => { zatvori(); N.veza.lokalno(); }), gumb('🌐 Nova soba', nova)];
      const zadnja = mem.get('nbt-zadnja');
      if (zadnja) djeca.push(gumb('↩ Vrati se u zadnju sobu', () => { kod = zadnja; history.replaceState(null, '', '/?soba=' + kod); prikazi(novo('b', 'Spajam…')); spoji(); }));
      prikazi(...djeca);
      return true;
    }
  };
})(window.NBT);
