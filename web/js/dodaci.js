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
  const popis = el('div'); /* sadrzaj izbornika */
  const mreza = salji => {
    posalji = salji;
    if (traka) return;
    traka = el('div', '', 'position:fixed;left:4px;right:4px;bottom:calc(92px + env(safe-area-inset-bottom,0px));z-index:18;display:flex;gap:3px'); traka.id = 'reakcije';
    ZNAKOVI.forEach((z, i) => {
      const b = el('button', z, 'flex:1;min-width:0;font-size:22px;padding:5px 0;border-width:2px;border-radius:12px;box-shadow:0 3px 0 #2a1530;background:' + (i < 4 ? '#fff4d6' : '#ffb3c1')); /* NBT-PROVOKE */
      b.onclick = () => posalji({ t: 'reakcija', r: i });
      traka.appendChild(b);
    });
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

  /* NBT-MENI: sve osim poteza i budilnika u jednom izborniku */
  document.head.appendChild(el('style', `
  #meni-gumb{position:fixed;top:10px;right:10px;z-index:19;padding:10px 18px;font-size:24px;background:#ff5fc8;color:#fff;border:4px solid #fff4d6;box-shadow:0 5px 0 #2a1530,0 0 18px 6px #ffd23f;animation:meniSjaj 1.6s ease-in-out infinite}
  @keyframes meniSjaj{50%{scale:1.08}}
  #spil{position:fixed;left:10px;top:64px;z-index:20;padding:8px 14px;font-size:30px}
  body:has(#uvod) #spil,body:has(#uvod) #reakcije,body:has(#ploca) #reakcije{display:none}
  #meni{position:fixed;inset:0;z-index:150;background:#141233aa;display:none;justify-content:flex-end;align-items:flex-start;padding:12px;box-sizing:border-box}
  #meni.da{display:flex}
  #meni>div{display:flex;flex-direction:column;gap:12px;width:260px;max-width:100%;max-height:100%;overflow-y:auto;box-sizing:border-box;padding:14px;background:#1d1a4a;border:4px solid #ffd23f;border-radius:22px}
  #meni>div>button{position:static!important;width:100%;flex-shrink:0;margin:0;text-align:left;font-size:19px;padding:10px 14px}
  #glazba::after{content:' Zvuk'}
  #karta::after{content:' Cijela kuća'}
  .m-pravila::after{content:' Pravila'}
  .m-vitrina::after{content:' Vitrina pobjeda'}`));
  const meni = el('div'); meni.id = 'meni';
  const gumbMeni = el('button', '☰ Meni'); gumbMeni.id = 'meni-gumb'; gumbMeni.title = 'Izbornik';
  const vodic = el('button', '❓ Kako se igra'); vodic.onclick = () => N.pravila();
  const nova = el('button', '🆕 Nova igra'); nova.onclick = () => N.veza.novaIgra();
  const brzo = () => { try { return localStorage.getItem('nbt-brzina') === 'brzo'; } catch (e) { return false; } };
  const natpisBrzine = () => '🤖 Botovi: ' + (brzo() ? 'brzo' : 'normalno');
  const brzina = el('button', natpisBrzine());
  brzina.onclick = () => { try { localStorage.setItem('nbt-brzina', brzo() ? 'normalno' : 'brzo'); } catch (e) { /* bez pamcenja */ } brzina.textContent = natpisBrzine(); };
  const po = id => document.getElementById(id);
  const pisana = document.querySelector('button[title="Pravila igre"]');
  pisana.className = 'm-pravila'; pehar.className = 'm-vitrina';
  popis.prepend(vodic, pisana, po('prati'), po('karta'), po('glazba'), pehar, brzina, nova);
  popis.appendChild(el('small', 'Verzija 28.12. 11:31', 'color:#fff4d6;text-align:center;flex-shrink:0'));
  if (N.net && N.net.mogu()) { const zovi = el('button', '📨 Pozovi'); zovi.onclick = () => N.net.pozovi(zovi); popis.prepend(zovi); }
  meni.appendChild(popis);
  gumbMeni.onclick = () => meni.classList.add('da');
  meni.onclick = e => { if (e.target === meni || e.target.closest('button')) meni.classList.remove('da'); };
  document.body.append(gumbMeni, meni);

  N.dodaci = { mreza, lokalno, reakcija, pobjeda };
})(window.NBT);
