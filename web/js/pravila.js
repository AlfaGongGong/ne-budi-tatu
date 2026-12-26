/* Kako se igra: animirani vodic u kojem se svaki korak moze isprobati. */
(function (N) {
  const BOJE = ['#ff5d5d', '#4db3ff', '#5fd97a', '#ffd23f', '#c084fc'];
  const IMENA_BOJA = ['crvena', 'plava', 'zelena', 'žuta', 'ljubičasta', 'crna'];
  const CSS = `
  #pravila{position:fixed;inset:0;z-index:200;background:radial-gradient(circle at 50% 30%,#4a3f8f,#141233 75%);color:#fff4d6;display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 10px calc(14px + env(safe-area-inset-bottom,0px));box-sizing:border-box;text-align:center;touch-action:manipulation;user-select:none;-webkit-user-select:none;font-family:"Comic Sans MS","Baloo 2",sans-serif}
  #pravila *{box-sizing:border-box}
  #pravila .vrh{align-self:stretch;display:flex;justify-content:space-between;align-items:center}
  #pravila h3{margin:0;font:26px 'Luckiest Guy','Baloo 2',cursive;color:#ffd23f;text-shadow:0 3px 0 #2a1530}
  #pravila p{margin:0;font-size:17px;line-height:1.35;max-width:420px;min-height:70px}
  #pravila .scena{flex:1;min-height:0;width:100%;max-width:420px;position:relative;overflow:hidden;border:4px solid #fff4d6;border-radius:24px;background:#2b2a6b}
  #pravila .tocke{display:flex;gap:7px}
  #pravila .tocke i{width:10px;height:10px;border-radius:50%;background:#ffffff44;transition:.3s}
  #pravila .tocke i.da{background:#ffd23f;transform:scale(1.4)}
  #pravila .dno{display:flex;gap:14px}
  #pravila button{font-size:17px;padding:9px 16px;margin:0}
  #pravila .a{position:absolute;transform:translate(-50%,-50%);transform-origin:0 0}
  #pravila .krug{width:44px;height:44px;border-radius:50%;border:4px solid #2a1530;display:flex;align-items:center;justify-content:center;font-size:22px}
  #pravila .fig{font-size:40px;line-height:40px;z-index:3;filter:drop-shadow(0 4px 0 #2a1530)}
  #pravila .nap{left:0;right:0;bottom:8px;position:absolute;font-size:18px;font-weight:bold;text-shadow:0 2px 0 #2a1530;pointer-events:none;z-index:4}
  #pravila .kart{width:62px;height:88px;border-radius:12px;border:3px solid #2a1530;background:#fff4d6;box-shadow:0 4px 0 #2a1530;display:flex;align-items:center;justify-content:center;font-size:32px;transition:left .5s,top .5s,transform .5s}
  #pravila .puls{animation:prPuls .8s infinite}
  #pravila .dise{animation:prDise 2.8s ease-in-out infinite;transform-origin:50% 100%}
  @keyframes prPuls{50%{scale:1.18}}
  @keyframes prDise{50%{transform:scaleY(1.05)}}`;

  let ac;
  const ton = (hz, traj, vrsta, za, kraj) => {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
      const t = ac.currentTime + (za || 0), o = ac.createOscillator(), g = ac.createGain();
      o.type = vrsta || 'sine'; o.frequency.setValueAtTime(hz, t); if (kraj) o.frequency.exponentialRampToValueAtTime(kraj, t + traj);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + traj);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + traj + 0.05);
    } catch (e) {}
  };
  const klik = () => ton(520, 0.08, 'triangle');
  const bravo = () => [523, 659, 784, 1047].forEach((h, i) => ton(h, 0.25, 'triangle', i * 0.09));

  N.pravila = () => {
    if (document.getElementById('pravila')) return;
    if (!document.getElementById('pravila-stil')) {
      const s = document.createElement('style'); s.id = 'pravila-stil'; s.textContent = CSS; document.head.appendChild(s);
    }
    const w = document.createElement('div'); w.id = 'pravila';
    w.innerHTML = '<div class="vrh"><h3></h3><button class="x">✕</button></div><div class="scena"></div><p></p><div class="tocke"></div><div class="dno"><button class="nz">◀ Natrag</button><button class="dj">Dalje ▶</button></div>';
    document.body.appendChild(w);
    const q = s => w.querySelector(s), scena = q('.scena');
    let n = 0, sati = [];
    const kasnije = (ms, fn) => sati.push(setTimeout(fn, ms));
    const ocisti = () => { sati.forEach(clearTimeout); sati = []; scena.innerHTML = ''; };

    /* sve se postavlja u postocima scene, pa stane na svaki telefon */
    const stavi = (x, y, html, razred, tag) => {
      const d = document.createElement(tag || 'div'); d.className = 'a ' + (razred || ''); d.style.left = x + '%'; d.style.top = y + '%';
      d.innerHTML = html || ''; scena.appendChild(d); return d;
    };
    const krug = (x, y, boja, sadrzaj) => { const d = stavi(x, y, sadrzaj, 'krug'); d.style.background = boja; return d; };
    const natpis = tekst => { let d = scena.querySelector('.nap'); if (!d) { d = document.createElement('div'); d.className = 'nap'; scena.appendChild(d); } d.textContent = tekst; };
    const gumb = (x, y, tekst, fn) => { const b = stavi(x, y, tekst, '', 'button'); b.onclick = () => fn(b); return b; };
    const skoci = (el, tocke, gotovo) => {
      let i = 0;
      const korak = () => {
        if (i >= tocke.length) return gotovo && gotovo();
        const [x, y] = tocke[i++]; el.style.left = x + '%'; el.style.top = y + '%'; klik();
        el.animate([{ translate: '0 0' }, { translate: '0 -22px' }, { translate: '0 0' }], 320); kasnije(340, korak);
      };
      el.style.transition = 'left .3s,top .3s'; korak();
    };

    /* tata koji spava (ili se budi) */
    const tata = y => {
      const d = stavi(50, y, '<svg viewBox="0 0 200 150" width="190">' +
        '<g class="dise"><ellipse cx="100" cy="75" rx="48" ry="44" fill="#f7bf92" stroke="#2a1530" stroke-width="4"/>' +
        '<path d="M55 52 Q95 -12 160 40 L142 46 Q105 30 62 56Z" fill="#e63d5a" stroke="#2a1530" stroke-width="4"/><circle cx="163" cy="42" r="10" fill="#fff4d6" stroke="#2a1530" stroke-width="3"/>' +
        '<g class="zatv" fill="none" stroke="#2a1530" stroke-width="4"><path d="M70 70 q11 9 22 0"/><path d="M108 70 q11 9 22 0"/></g>' +
        '<g class="otv" display="none" fill="#fff" stroke="#2a1530" stroke-width="3"><circle cx="80" cy="70" r="13"/><circle cx="120" cy="70" r="13"/><circle cx="82" cy="71" r="4" fill="#2a1530"/><circle cx="118" cy="71" r="4" fill="#2a1530"/></g>' +
        '<ellipse cx="100" cy="85" rx="11" ry="9" fill="#f29f7c"/><ellipse class="usta" cx="100" cy="104" rx="9" ry="6" fill="#6b1f33"/></g>' +
        '<rect x="30" y="112" width="140" height="36" rx="16" fill="#4db3ff" stroke="#2a1530" stroke-width="4"/></svg><div class="zz" style="position:absolute;right:0;top:0;font-size:30px">💤</div>');
      d.querySelector('.zz').animate([{ transform: 'translate(0,10px)', opacity: 0 }, { opacity: 1 }, { transform: 'translate(18px,-26px)', opacity: 0 }], { duration: 2400, iterations: Infinity });
      d.budan = da => {
        d.querySelector('.otv').setAttribute('display', da ? '' : 'none'); d.querySelector('.zatv').setAttribute('display', da ? 'none' : '');
        d.querySelector('.usta').setAttribute('ry', da ? 18 : 6); d.querySelector('.zz').style.display = da ? 'none' : '';
      };
      return d;
    };

    const KORACI = [
      ['Cilj igre', 'Tata spava. Prvi koji se došulja od <b>START</b>-a do frižidera u kuhinji pobjeđuje.', () => {
        const put = [[14, 78], [34, 66], [20, 50], [42, 40], [66, 50], [80, 34], [62, 20], [84, 14]];
        put.forEach(([x, y], i) => krug(x, y, i === put.length - 1 ? '#fff4d6' : BOJE[i % 5], i === put.length - 1 ? '🧊' : ''));
        stavi(14, 88, '<b>START</b>');
        const f = stavi(14, 75, '🧒', 'fig');
        natpis('Dodirni figuru 👆');
        f.onclick = () => { f.onclick = null; skoci(f, put.slice(1).map(([x, y]) => [x, y - 3]), () => { bravo(); natpis('Pobjeda! 🎉'); }); };
      }],
      ['Tko igra?', 'Igra od <b>2 do 7</b> igrača. Svatko dodirne svoju figuru, pa pritisne <b>▶ Igraj</b>.', () => {
        const odabrani = new Set();
        ['#ff4f6d', '#2f9bff', '#3fd16a', '#ffd23f', '#a9bd62', '#ff7fd0', '#b9bfd1'].forEach((b, i) => {
          const d = krug(i < 4 ? 17 + i * 22 : 28 + (i - 4) * 22, i < 4 ? 30 : 55, b, ['1', '2', '3', '4', 'D', 'I', 'J'][i]);
          d.style.color = '#2a1530'; d.style.opacity = 0.4; d.style.scale = 1.2;
          d.onclick = () => {
            klik(); odabrani.has(i) ? odabrani.delete(i) : odabrani.add(i); d.style.opacity = odabrani.has(i) ? 1 : 0.4;
            d.animate([{ rotate: '0deg' }, { rotate: '360deg' }], 400);
            natpis(odabrani.size < 2 ? 'Treba još ' + (2 - odabrani.size) : 'Spremni! Igrača: ' + odabrani.size + ' ✔');
          };
        });
        natpis('Probaj odabrati 👆');
      }],
      ['Kartice', '16 kartica s bučnim stvarima dijeli se <b>jednako</b>, a višak ostaje sa strane. Svi ih vide: tipka <b>🃏</b>.', () => {
        stavi(20, 74, '<b>Ana</b>'); stavi(80, 74, '<b>Leo</b>');
        const spil = ['🥁', '🐶', '🍲', '🏺', '🤖', '📺'].map((s, i) => { const k = stavi(50, 28, s, 'kart'); k.style.marginTop = -i * 3 + 'px'; return k; });
        gumb(50, 88, '🃏 Podijeli', b => {
          b.disabled = true;
          spil.forEach((k, i) => kasnije(i * 350, () => { klik(); k.style.zIndex = i; k.style.left = (i % 2 ? 68 : 8) + Math.floor(i / 2) * 12 + '%'; k.style.top = '56%'; k.style.rotate = (Math.floor(i / 2) - 1) * 10 + 'deg'; }));
          kasnije(2500, () => { b.disabled = false; });
        });
      }],
      ['Zavrti kotač', 'Kad si na redu, pritisni <b>🎡 Zavrti</b>. Kotač daje boju. Ako padne <b>crna</b>, preskačeš krug.', () => {
        const boje = BOJE.concat('#111111');
        const k = stavi(50, 46, '', ''); k.style.cssText += 'width:210px;height:210px;border-radius:50%;border:8px solid #fff4d6;transition:rotate 2.4s cubic-bezier(.15,.7,.15,1);background:conic-gradient(' + boje.map((b, i) => b + ' ' + i * 60 + 'deg ' + (i + 1) * 60 + 'deg').join(',') + ')';
        const s = stavi(50, 46, '▼'); s.style.cssText += 'margin-top:-118px;font-size:34px;text-shadow:0 2px 0 #2a1530';
        let kut = 0;
        gumb(50, 88, '🎡 Zavrti', b => {
          b.disabled = true; natpis('');
          const r = Math.floor(Math.random() * 6);
          kut += 1440 - (kut % 360) + 360 - (r + 0.5) * 60; k.style.rotate = kut + 'deg';
          for (let i = 0; i < 10; i++) kasnije(i * i * 24, klik);
          kasnije(2500, () => { b.disabled = false; natpis(r === 5 ? 'Crna: preskačeš krug!' : 'Pala je ' + IMENA_BOJA[r] + '!'); });
        });
      }],
      ['Povuci figuru', 'Prstom odvuci svoju figuru na <b>prvo sljedeće polje te boje</b>. Ako te boje više nema ispred tebe, ideš ravno do frižidera.', () => {
        const mjesta = [[14, 68], [33, 46], [52, 62], [68, 38], [86, 56]];
        const polja = mjesta.map(([x, y], i) => krug(x, y, BOJE[i]));
        const meta = polja[3]; meta.classList.add('puls');
        natpis('Pala je žuta: povuci figuru! 👆');
        const f = stavi(14, 63, '🧒', 'fig'); f.style.touchAction = 'none'; f.style.scale = 1.3;
        const ruka = stavi(16, 74, '👆', 'fig'); ruka.style.pointerEvents = 'none';
        ruka.animate([{ left: '16%', top: '74%' }, { left: '70%', top: '44%' }], { duration: 1600, iterations: 3, fill: 'forwards' }).onfinish = () => ruka.remove();
        let vuce = false;
        f.onpointerdown = e => { vuce = true; ruka.remove(); f.setPointerCapture(e.pointerId); };
        f.onpointermove = e => { if (!vuce) return; const r = scena.getBoundingClientRect(); f.style.left = (e.clientX - r.left) / r.width * 100 + '%'; f.style.top = (e.clientY - r.top) / r.height * 100 + '%'; };
        f.onpointerup = f.onpointercancel = () => {
          if (!vuce) return; vuce = false;
          const a = f.getBoundingClientRect(), b = meta.getBoundingClientRect();
          if (Math.hypot(a.left + a.width / 2 - b.left - b.width / 2, a.top + a.height / 2 - b.top - b.height / 2) < 50) {
            f.style.left = '68%'; f.style.top = '33%'; f.onpointerdown = null; meta.classList.remove('puls'); bravo(); natpis('Točno! ⭐');
          } else { f.style.left = '14%'; f.style.top = '63%'; ton(160, 0.25, 'square'); natpis('Nije to polje, probaj opet'); }
        };
      }],
      ['Bučna stvar', 'Staneš na stvar čiju karticu ima <b>drugi igrač</b>? On bira jednu tvoju karticu, daš mu je i nastaje <b>BUKA</b>. Tvoja ili ničija stvar je sigurna.', () => {
        krug(50, 24, '#ffd23f', '🥁').style.scale = 1.6;
        stavi(50, 37, '🧒', 'fig'); stavi(18, 82, '<b>Ti</b>'); stavi(80, 82, '<b>Leo</b>');
        const leo = stavi(80, 66, '🥁', 'kart');
        natpis('');
        const upit = stavi(50, 52, 'Leo, koju karticu tražiš? 👇');
        upit.style.whiteSpace = 'nowrap';
        const moje = ['🐶', '🏺'].map((s, i) => stavi(14 + i * 17, 66, s, 'kart puls'));
        moje.forEach(k => k.onclick = () => {
          moje.forEach(m => { m.onclick = null; m.classList.remove('puls'); }); upit.remove(); klik();
          k.style.left = '62%'; k.style.zIndex = 2; leo.style.left = '86%';
          kasnije(700, () => {
            const b = stavi(50, 52, '<b style="font-size:44px;color:#ff5d5d;text-shadow:0 4px 0 #2a1530">BUKA!</b>');
            b.animate([{ scale: 0 }, { scale: 1.4 }, { scale: 1 }], 500);
            [0, 0.16, 0.32, 0.48].forEach(d => ton(160, 0.14, 'sine', d, 70));
            scena.animate([{ translate: '0' }, { translate: '-9px' }, { translate: '9px' }, { translate: '0' }], { duration: 180, iterations: 4 });
          });
        });
      }],
      ['Budilnik', 'Poslije buke pritisni <b>⏰</b> onoliko puta koliko piše na polju. Tata se može probuditi <b>bilo kad</b>, a onda ideš na START. Izdržiš li, tata spava dalje.', () => {
        const d = tata(36);
        let jos = 3, ceka = false;
        const b = gumb(50, 74, '⏰ Pritisni (još 3)', () => {
          if (ceka) return;
          if (!jos) { jos = 3; d.budan(false); natpis(''); b.textContent = '⏰ Pritisni (još 3)'; return; }
          ceka = true; natpis('. . .'); ton(1900, 0.2); ton(2450, 0.16, 'sine', 0.05);
          kasnije(1100, () => {
            ceka = false;
            if (Math.random() < 0.15) {
              jos = 0; d.budan(true); natpis('TATA SE PROBUDIO! Natrag na START 🏃'); b.textContent = '🔁 Opet';
              d.animate([{ rotate: '0deg' }, { rotate: '-9deg' }, { rotate: '9deg' }, { rotate: '0deg' }], { duration: 220, iterations: 6 });
              ton(150, 1.2, 'sawtooth', 0, 40); if (navigator.vibrate) navigator.vibrate([250, 80, 250]);
            } else if (--jos) { natpis('Još spava... 😴'); b.textContent = '⏰ Pritisni (još ' + jos + ')'; }
            else { bravo(); natpis('Uffff... tata spava! 😮‍💨'); b.textContent = '🔁 Opet'; }
          });
        });
        b.classList.add('puls'); b.style.whiteSpace = 'nowrap';
      }],
      ['Prsti i tipke', 'Jedan prst pomiče kuću, dva prsta zumiraju i okreću. Dodirni tipku da vidiš čemu služi.', () => {
        const kuca = stavi(50, 34, '🏠'); kuca.style.fontSize = '80px';
        const p1 = stavi(34, 50, '👆'), p2 = stavi(66, 50, '👆'); p1.style.fontSize = p2.style.fontSize = '38px';
        const DUG = 1700;
        const vrti = () => {
          natpis('Jedan prst: pomicanje'); p2.style.display = 'none';
          [p1, kuca].forEach(e => e.animate([{ translate: '-30px' }, { translate: '30px' }, { translate: '-30px' }], DUG));
          kasnije(DUG, () => {
            natpis('Dva prsta: zum'); p2.style.display = '';
            p1.animate([{ translate: '0' }, { translate: '-45px' }, { translate: '0' }], DUG); p2.animate([{ translate: '0' }, { translate: '45px' }, { translate: '0' }], DUG);
            kuca.animate([{ scale: 1 }, { scale: 1.6 }, { scale: 1 }], DUG);
            kasnije(DUG, () => {
              natpis('Dva prsta: okretanje');
              p1.animate([{ translate: '0' }, { translate: '0 -30px' }, { translate: '0' }], DUG); p2.animate([{ translate: '0' }, { translate: '0 30px' }, { translate: '0' }], DUG);
              kuca.animate([{ rotate: '0deg' }, { rotate: '30deg' }, { rotate: '0deg' }], DUG);
              kasnije(DUG, vrti);
            });
          });
        };
        vrti();
        [['🎡', 'Zavrti kotač'], ['⏰', 'Budilnik nakon buke'], ['🃏', 'Tko ima koje kartice'], ['👀', 'Sakrij kartice, vidi tablu'], ['✔', 'Zatvori kartice'], ['🏠', 'Pogled na cijelu kuću'], ['🔊', 'Uključi ili ugasi zvuk']].forEach(([ik, opis], i) => {
          const b = gumb(i < 4 ? 14 + i * 24 : 26 + (i - 4) * 24, i < 4 ? 70 : 83, ik, () => { klik(); natpisTipke.textContent = opis; });
          b.style.padding = '5px 12px';
        });
        const natpisTipke = stavi(50, 57, ''); natpisTipke.style.cssText += 'font-weight:bold;white-space:nowrap;color:#ffd23f';
      }],
      ['Igra s više uređaja', 'Dani, Ira i Jasa otvore svoju poveznicu, dodirnu <b>🌐 Nova soba</b> pa <b>📨 Pozovi</b>. Gost otvori poziv, upiše ime i odabere figuricu. Strelica <b>TI</b> je tvoja figura, a <b>🎯 Prati</b> vraća pogled na igru.', () => {
        const a = stavi(22, 36, '📱'), b = stavi(78, 36, '📱'); a.style.fontSize = b.style.fontSize = '64px';
        const pismo = stavi(30, 36, '📨'); pismo.style.fontSize = '34px';
        const g = gumb(50, 72, '📨 Pozovi', () => {
          klik(); natpis('');
          pismo.animate([{ left: '30%', top: '36%' }, { left: '50%', top: '18%' }, { left: '70%', top: '36%' }], { duration: 900, fill: 'forwards' });
          kasnije(950, () => { bravo(); natpis('Gost je ušao u sobu! 🎉'); });
        });
        g.classList.add('puls'); g.style.whiteSpace = 'nowrap';
      }]
    ];

    const tocke = q('.tocke'); KORACI.forEach(() => tocke.appendChild(document.createElement('i')));
    const zatvori = () => { ocisti(); w.remove(); };
    const pokazi = () => {
      ocisti();
      const [naslov, tekst, crtaj] = KORACI[n];
      q('h3').textContent = (n + 1) + '. ' + naslov; q('p').innerHTML = tekst;
      [...tocke.children].forEach((t, i) => t.classList.toggle('da', i === n));
      q('.nz').disabled = !n; q('.dj').textContent = n === KORACI.length - 1 ? 'Gotovo ✔' : 'Dalje ▶';
      crtaj();
      scena.animate([{ opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'none' }], 300);
    };
    q('.x').onclick = zatvori;
    q('.nz').onclick = () => { if (n) { n--; klik(); pokazi(); } };
    q('.dj').onclick = () => { if (n === KORACI.length - 1) return zatvori(); n++; klik(); pokazi(); };
    pokazi();
  };
})(window.NBT = window.NBT || {});
