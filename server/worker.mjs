/* Cloudflare: staticka igra iz web/ i jedan Durable Object po sobi (WebSocket s hibernacijom). */
import L from './soba.js';
import KLJUCEVI from './kljucevi.js';

const TJEDAN = 7 * 24 * 3600 * 1000;
const rnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sazetak = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(s))));

/* ime je krace od koda sobe pa se ne moze sudariti */
const vitrinaSobe = env => env.SOBE.get(env.SOBE.idFromName('vitrina'));

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/api/zivo') return Response.json({ ok: true });
    const m = u.pathname.match(/^\/api\/soba\/([a-z0-9]{8,16})$/);
    if (m) {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Treba WebSocket', { status: 426 });
      const izvor = req.headers.get('Origin');
      if (izvor && new URL(izvor).host !== u.host) return new Response('Zabranjeno', { status: 403 });
      return env.SOBE.get(env.SOBE.idFromName(m[1])).fetch(req);
    }
    if (u.pathname === '/api/vitrina') {
      if (req.method === 'GET') return vitrinaSobe(env).fetch('https://soba/vitrina');
      if (req.method !== 'POST') return new Response('Ne tako', { status: 405 });
      const izvor = req.headers.get('Origin');
      if (izvor && new URL(izvor).host !== u.host) return new Response('Zabranjeno', { status: 403 });
      let m;
      try { m = JSON.parse((await req.text()).slice(0, 300)); } catch (e) { return new Response('Neispravno', { status: 400 }); }
      if (!m || !m.kljuc || KLJUCEVI[await sazetak(m.kljuc)] === undefined || ![4, 5, 6].includes(m.tko)) return new Response('Zabranjeno', { status: 403 });
      return vitrinaSobe(env).fetch('https://soba/vitrina?tko=' + m.tko);
    }
    return env.ASSETS.fetch(req);
  }
};

export class Soba {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async fetch(req) {
    const u = new URL(req.url);
    if (u.pathname === '/vitrina') {
      let v = (await this.ctx.storage.get('vitrina')) || {};
      const tko = Number(u.searchParams.get('tko'));
      if (tko) { v = L.vitrina(v, tko); await this.ctx.storage.put('vitrina', v); }
      return Response.json(v);
    }
    const [van, unutra] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(unutra);
    return new Response(null, { status: 101, webSocket: van });
  }

  prisutni(bez) {
    const s = new Set();
    for (const ws of this.ctx.getWebSockets()) {
      const a = ws !== bez && ws.deserializeAttachment();
      if (a) s.add(a.figura);
    }
    return s;
  }

  javi(soba, dogadjaj, bez) {
    const p = this.prisutni(bez);
    for (const ws of this.ctx.getWebSockets()) {
      const a = ws !== bez && ws.deserializeAttachment();
      if (!a) continue;
      try { ws.send(JSON.stringify({ t: 'stanje', soba: L.pogled(soba, a.figura, p), dogadjaj })); } catch (e) { /* veza se upravo zatvara */ }
    }
  }

  /* jedna budilica: potez bota dok netko gleda, inace brisanje sobe nakon tjedan dana */
  async spremi(soba, pauza, bez) {
    const sada = Date.now();
    soba.brisi = sada + TJEDAN;
    let kad = soba.brisi;
    if (L.botNaRedu(soba) && this.prisutni(bez).size) kad = soba.botKad = pauza ? sada + pauza : Math.max(soba.botKad || 0, sada + 2500);
    await this.ctx.storage.put('soba', soba);
    await this.ctx.storage.setAlarm(kad);
  }

  async webSocketMessage(ws, tekst) {
    if (typeof tekst !== 'string' || tekst.length > 4000) return;
    let m;
    try { m = JSON.parse(tekst); } catch (e) { return; }
    if (!m || typeof m.t !== 'string') return;
    const kljuc = m.t === 'udji' && m.kljuc ? await sazetak(m.kljuc) : null;
    const soba = (await this.ctx.storage.get('soba')) || null;
    const greska = poruka => ws.send(JSON.stringify({ t: 'greska', poruka }));
    if (m.t === 'udji') {
      const o = L.udji(soba, m, { kljucevi: KLJUCEVI, sazetak: kljuc, tajna: hex(crypto.getRandomValues(new Uint8Array(16))) });
      if (o.greska) return greska(o.greska);
      delete o.soba.otisao[o.ja];
      ws.serializeAttachment({ figura: o.ja });
      await this.spremi(o.soba);
      ws.send(JSON.stringify({ t: 'usao', ja: o.ja, tajna: o.tajna }));
      return this.javi(o.soba, { vrsta: 'usao', tko: o.ja });
    }
    const a = ws.deserializeAttachment();
    if (!a || !soba) return greska('Prvo uđi u sobu');
    if (m.t === 'reakcija') {
      const r = L.reakcija(soba, a, m, Date.now());
      if (!r) return;
      ws.serializeAttachment({ figura: a.figura, rt: Date.now() });
      for (const x of this.ctx.getWebSockets()) {
        if (!x.deserializeAttachment()) continue;
        try { x.send(JSON.stringify(r)); } catch (e) { /* veza se upravo zatvara */ }
      }
      return;
    }
    const bioKraj = soba.P && soba.P.faza === 'kraj';
    const od = soba.otisao[L.cekaSe(soba)];
    const o = L.potez(soba, a.figura, m, { rnd, prisutni: this.prisutni(), odsutanMs: od ? Date.now() - od : 0 });
    if (o.greska) return greska(o.greska);
    await this.spremi(soba, L.pauza(o.dogadjaj));
    this.javi(soba, o.dogadjaj);
    if (!bioKraj && soba.P && soba.P.faza === 'kraj' && soba.P.na >= 4) {
      try { await vitrinaSobe(this.env).fetch('https://soba/vitrina?tko=' + soba.P.na); } catch (e) { /* partija ide dalje i bez vitrine */ }
    }
  }

  async webSocketClose(ws) { await this.otisao(ws); }
  async webSocketError(ws) { await this.otisao(ws); }

  async otisao(ws) {
    const a = ws.deserializeAttachment();
    try { ws.close(1000); } catch (e) { /* vec zatvoreno */ }
    const soba = a && (await this.ctx.storage.get('soba'));
    if (!soba || this.prisutni(ws).has(a.figura)) return;
    soba.otisao[a.figura] = Date.now();
    await this.spremi(soba, 0, ws);
    this.javi(soba, { vrsta: 'otisao', tko: a.figura }, ws);
  }

  async alarm() {
    const soba = await this.ctx.storage.get('soba');
    if (!soba || Date.now() >= (soba.brisi || 0)) return this.ctx.storage.deleteAll();
    const prisutni = this.prisutni();
    const o = prisutni.size ? L.botPotez(soba, { rnd, prisutni, odsutanMs: 0 }) : null;
    if (!o || !o.dogadjaj) return this.ctx.storage.setAlarm(soba.brisi);
    await this.spremi(soba, L.pauza(o.dogadjaj));
    this.javi(soba, o.dogadjaj);
  }
}
