/* NBT-TEKST: pisana pravila sa slikama iz igre; otvara ih tipka 📜 */
(function (N) {
  const CSS = `
  #tekstp{position:fixed;inset:0;z-index:210;background:#141233;color:#fff4d6;overflow-y:auto;overscroll-behavior:contain;padding:0 14px calc(24px + env(safe-area-inset-bottom,0px));font:17px/1.45 "Comic Sans MS","Baloo 2",sans-serif}
  #tekstp>div{max-width:460px;margin:0 auto}
  #tekstp .vrh{position:sticky;top:0;background:#141233;display:flex;justify-content:space-between;align-items:center;padding:12px 0;z-index:1}
  #tekstp h2,#tekstp h3{font-family:'Luckiest Guy','Baloo 2',cursive;color:#ffd23f;text-shadow:0 3px 0 #2a1530;margin:0}
  #tekstp h3{margin:20px 0 8px;font-size:22px}
  #tekstp h2{font-size:28px}
  #tekstp ul{padding-left:20px;margin:6px 0}
  #tekstp li{margin:6px 0}
  #tekstp img{display:block;width:100%;height:auto;border:4px solid #fff4d6;border-radius:18px;margin:10px 0}
  #tekstp button{font-size:18px;padding:8px 14px}`;
  const slika = (i, opis) => '<img src="slike/pravila/' + i + '.jpg" alt="' + opis + '" loading="lazy">';
  const HTML = '<h3>Cilj igre</h3><p>Budi prvi koji će se na prstima ušuljati iz svog kreveta, pored svih bučnih prepreka, do frižidera po ponoćnu užinu, a da pritom ne probudi tatu.</p>' + slika(1, 'Kuća s putem') +
    '<h3>Priprema</h3><p>Promiješa se 16 kartica sa slikama i podijeli licem prema gore, svakom igraču jednako. Višak ostaje sa strane: nitko nema te kartice, pa su na tim poljima svi sigurni. Igra to radi sama; kartice gledaš u izborniku ☰. Fali igrača? Uključi botove 🤖, ukupno najviše 6.</p>' + slika(2, 'Kartice igrača') +
    '<h3>Tok igre</h3><p>Najmlađi igra prvi (njegovu figuru dodirnite prvu). Kad si na redu, zavrti kotač.</p>' + slika(3, 'Kotač s bojama') +
    '<ul><li><b>Boja:</b> pomakni svoju figuru na prvo slobodno polje te boje.</li><li><b>Zvijezda u svim bojama:</b> skačeš na prvo polje ispred najdaljeg igrača. Ako si već sam najdalje, ideš 1 polje naprijed.</li></ul>' +
    '<h3>Gdje si stao?</h3><ul><li><b>Polje u boji, bez slike i broja:</b> siguran si.</li><li><b>Polje sa slikom i brojem:</b> ako imaš karticu te slike, siguran si i zadržavaš je. Ako je nemaš, pritisni ⏰ budilnik onoliko puta koliko piše na polju.</li></ul>' + slika(4, 'Bučno polje') +
    '<h3>Tata se probudio!</h3><p>Ako tata naglo sjedne u krevetu:</p><ul><li>uzimaš karticu te slike od igrača koji je ima, pa si idući put na tom polju siguran;</li><li>vraćaš se skroz natrag u svoj krevet, na START.</li></ul>' + slika(5, 'Tata se probudio') +
    '<p>Ako tata prespava alarm, ostaješ na tom polju do svog sljedećeg poteza.</p>' +
    '<h3>Dugin frižider i pobjeda</h3><p>Kad si blizu kraja i zavrtiš boju za koju ispred tebe više nema slobodnog polja, ideš na Dugin frižider (CILJ), jer on ima sve boje. Prvi koji stigne do njega pobjeđuje. Nemoj previše pojesti!</p>' + slika(6, 'Frižider u kuhinji');

  N.tekstPravila = () => {
    if (document.getElementById('tekstp')) return;
    const w = document.createElement('div'); w.id = 'tekstp';
    w.innerHTML = '<div><div class="vrh"><h2>Pravila igre</h2><button>✕</button></div>' + HTML + '</div>';
    w.querySelector('button').onclick = () => w.remove();
    document.body.appendChild(w);
  };
  const stil = document.createElement('style'); stil.textContent = CSS; document.head.appendChild(stil);
  const b = document.createElement('button'); b.textContent = '📜'; b.title = 'Pravila igre';
  b.style.cssText = 'position:fixed;right:12px;top:156px;z-index:19;padding:8px 12px';
  b.onclick = N.tekstPravila; document.body.appendChild(b);
})(window.NBT);
