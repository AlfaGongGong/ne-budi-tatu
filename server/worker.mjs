/* Cloudflare: staticka igra iz web/ i jedan Durable Object po sobi (WebSocket s hibernacijom). */
import L from './soba.js';
import KLJUCEVI from './kljucevi.js';

const TJEDAN = 7 * 24 * 3600 * 1000;
const rnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sazetak = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(s))));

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
    return env.ASSETS.fetch(req);
  }
};

export class Soba {
  constructor(ctx) {
    this.ctx = ctx;
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async fetch() {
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

  async spremi(soba) {
    await this.ctx.storage.put('soba', soba);
    await this.ctx.storage.setAlarm(Date.now() + TJEDAN);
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
      await this.spremi(o.soba);
      ws.serializeAttachment({ figura: o.ja });
      ws.send(JSON.stringify({ t: 'usao', ja: o.ja, tajna: o.tajna }));
      return this.javi(o.soba, { vrsta: 'usao', tko: o.ja });
    }
    const a = ws.deserializeAttachment();
    if (!a || !soba) return greska('Prvo uđi u sobu');
    const od = soba.otisao[L.cekaSe(soba)];
    const o = L.potez(soba, a.figura, m, { rnd, prisutni: this.prisutni(), odsutanMs: od ? Date.now() - od : 0 });
    if (o.greska) return greska(o.greska);
    await this.spremi(soba);
    this.javi(soba, o.dogadjaj);
  }

  async webSocketClose(ws) { await this.otisao(ws); }
  async webSocketError(ws) { await this.otisao(ws); }

  async otisao(ws) {
    const a = ws.deserializeAttachment();
    try { ws.close(1000); } catch (e) { /* vec zatvoreno */ }
    const soba = a && (await this.ctx.storage.get('soba'));
    if (!soba || this.prisutni(ws).has(a.figura)) return;
    soba.otisao[a.figura] = Date.now();
    await this.spremi(soba);
    this.javi(soba, { vrsta: 'otisao', tko: a.figura }, ws);
  }

  async alarm() { await this.ctx.storage.deleteAll(); }
}
