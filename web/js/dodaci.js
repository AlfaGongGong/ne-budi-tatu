/* NBT-DODACI: budan ekran, ikona na pocetnom ekranu, brze reakcije i vitrina pobjeda. */
(function (N) {
  const el = (tag, tekst, css) => { const x = document.createElement(tag); if (tekst) x.textContent = tekst; if (css) x.style.cssText = css; return x; };
  const kljuc = () => { try { return localStorage.getItem('nbt-kljuc'); } catch (e) { return null; } };

  /* ekran se ne gasi dok je igra otvorena */
  let brava = null, trazi = false;
  const budan = () => {
    if (!navigator.wakeLock || brava || trazi || document.hidden) return;
    trazi = true;
    navigator.wakeLock.request('screen').then(b => { brava = b; trazi = false; b.addEventListener('release', () => { brava = null; }); }, () => { trazi = false; });
  };
  document.addEventListener('click', budan, true);
  document.addEventListener('visibilitychange', budan);

  /* ikona na pocetnom ekranu */
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    const uvod = document.getElementById('uvod');
    if (!uvod || document.getElementById('instaliraj')) return;
    const b = el('button', '📲 Stavi na početni ekran', 'font-size:18px;background:#fff4d6'); b.id = 'instaliraj';
    b.onclick = () => { b.remove(); e.prompt(); };
    uvod.appendChild(b);
  });

  /* brze reakcije u igri preko interneta */
  const ZNAKOVI = ['🤫', '😂', '👏', '😱', '😜', '😏', '🤭', '🐌', '🥱']; /* NBT-PROVOKE: od petog su za bockanje */
  let traka = null, posalji = null;
  const mreza = salji => {
    posalji = salji;
    if (traka) return;
    traka = el('div', '', 'position:fixed;left:0;right:0;bottom:88px;display:flex;gap:10px;justify-content:center;z-index:4;pointer-events:none'); traka.id = 'reakcije';
    const red = () => el('div', '', 'display:flex;gap:8px;justify-content:center;pointer-events:none');
    const dolje = red(), bockanje = red();
    bockanje.style.display = 'none'; bockanje.id = 'bockanje';
    const tipka = (z, boja) => el('button', z, 'pointer-events:auto;font-size:24px;padding:5px 8px;background:' + boja);
    ZNAKOVI.forEach((z, i) => {
      const b = tipka(z, i < 4 ? '#fff4d6' : '#ffb3c1');
      b.onclick = () => { posalji({ t: 'reakcija', r: i }); bockanje.style.display = 'none'; };
      (i < 4 ? dolje : bockanje).appendChild(b);
    });
    const vrag = tipka('😈', '#ff6b7d'); vrag.title = 'Bockanje';
    vrag.onclick = () => { bockanje.style.display = bockanje.style.display === 'none' ? 'flex' : 'none'; };
    dolje.appendChild(vrag);
    traka.style.flexDirection = 'column';
    traka.append(bockanje, dolje);
    document.body.appendChild(traka);
  };
  const lokalno = () => { if (traka) traka.remove(); traka = null; };
  const reakcija = (ime, r) => {
    if (!ZNAKOVI[r]) return;
    const d = el('div', '', 'position:fixed;bottom:22%;z-index:220;pointer-events:none;text-align:center;left:' + (15 + Math.random() * 50) + '%');
    d.className = 'reakcija';
    d.append(el('div', ZNAKOVI[r], 'font-size:72px'), el('div', ime, 'font:bold 17px sans-serif;background:#fff4d6;color:#2a1530;border-radius:10px;padding:2px 10px'));
    document.body.appendChild(d);
    d.animate([{ transform: 'translateY(0) scale(.4)', opacity: 0 }, { transform: 'translateY(-30px) scale(1.2)', opacity: 1, offset: 0.2 }, { transform: 'translateY(-200px) scale(1)', opacity: 0 }], { duration: 2600 });
    setTimeout(() => d.remove(), 2600);
    if (navigator.vibrate) navigator.vibrate(60);
  };

  /* vitrina pobjeda: broji posluzitelj, ista je na svim uredjajima */
  const TROJE = [[4, 'Dani'], [5, 'Ira'], [6, 'Jasa']];
  const otvori = () => {
    if (document.getElementById('vitrina')) return;
    const w = el('div', '', 'position:fixed;inset:0;z-index:205;background:#141233f2;color:#fff4d6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center;padding:16px'); w.id = 'vitrina';
    const red = el('div', 'Brojim…', 'display:flex;gap:10px;align-items:flex-end;justify-content:center;font-size:20px');
    const x = el('button', '✔'); x.onclick = () => w.remove();
    w.append(el('div', '🏆 Vitrina pobjeda', "font:32px 'Luckiest Guy','Baloo 2',cursive;color:#ffd23f"), red, x);
    document.body.appendChild(w);
    fetch('/api/vitrina', { cache: 'no-store' }).then(r => { if (!r.ok) throw 0; return r.json(); }).then(v => {
      const naj = Math.max(...TROJE.map(([f]) => v[f] || 0));
      red.textContent = '';
      TROJE.forEach(([f, ime]) => {
        const n = v[f] || 0, k = el('div', '', 'display:flex;flex-direction:column;align-items:center;gap:6px;min-width:88px');
        k.append(el('div', naj && n === naj ? '👑' : ' ', 'font-size:40px;height:48px'));
        if (N.slike && N.slike[f]) { const s = el('img', '', 'width:80px;height:100px'); s.src = N.slike[f]; k.append(s); }
        k.append(el('b', ime), el('div', String(n), 'font-size:40px;color:#ffd23f'));
        red.appendChild(k);
      });
    }).catch(() => { red.textContent = 'Vitrina sada nije dostupna.'; });
  };
  /* pobjede preko interneta posluzitelj broji sam; ovdje se javlja samo igra na jednom uredjaju */
  const pobjeda = (tko, naUredjaju) => {
    const k = kljuc();
    if (!naUredjaju || tko < 4 || !k) return;
    fetch('/api/vitrina', { method: 'POST', body: JSON.stringify({ kljuc: k, tko }) }).catch(() => {});
  };
  const pehar = el('button', '🏆', 'position:fixed;right:12px;top:216px;z-index:19;padding:8px 12px'); pehar.title = 'Vitrina pobjeda';
  pehar.onclick = otvori; document.body.appendChild(pehar);

  N.dodaci = { mreza, lokalno, reakcija, pobjeda };
})(window.NBT);
