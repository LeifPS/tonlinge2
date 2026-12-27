// Räume zum Zusammenspielen. Nichts wird gespeichert: Ein Raum verteilt nur, wo gerade wer ist und was er spielt.
import { DurableObject } from 'cloudflare:workers';
const MAX = 8, KLEID = ['haut', 'haar', 'haarf', 'top', 'hose', 'stiefel', 'tuch', 'hut', 'hutf', 'umhang', 'umhangf'];
const name = (n) => String(n ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14) || 'Gast', id = (s) => (typeof s === 'string' && /^[a-z0-9_]{1,24}$/.test(s) ? s : ''), kleid = (k) => { const o = {}; for (const q of KLEID) { const v = Number(k?.[q]); o[q] = Number.isInteger(v) && v >= -1 && v < 12 ? v : 0; } o.instr = id(k?.instr); o.gef = id(k?.gef); o.gefF = Number(k?.gefF) | 0; return o; };
export class Raum extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.takt = new Map(); }
  alle() { return this.ctx.getWebSockets().map((ws) => [ws, ws.deserializeAttachment()]).filter(([, a]) => a); }
  sende(m, ausser) { const t = JSON.stringify(m); for (const [ws, a] of this.alle()) if (ws !== ausser && a.da) try { ws.send(t); } catch { /* Verbindung ist schon weg */ } }
  async fetch() { const L = this.alle(); if (L.length >= MAX) return new Response('Der Raum ist voll', { status: 409 }); const belegt = new Set(L.map(([, a]) => a.i)); let i; do i = 1 + Math.floor(Math.random() * 60000); while (belegt.has(i)); const [c, s] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(s); s.serializeAttachment({ i, da: 0 }); return new Response(null, { status: 101, webSocket: c }); }
  webSocketMessage(ws, roh) {
    if (typeof roh !== 'string' || roh.length > 900) return; const A = ws.deserializeAttachment(); if (!A) return; const jetzt = Date.now(), T = this.takt.get(A.i) || { t: jetzt, n: 0 }; if (jetzt - T.t > 1000) { T.t = jetzt; T.n = 0; } T.n++; this.takt.set(A.i, T); if (T.n > 40) return; let m; try { m = JSON.parse(roh); } catch { return; }
    if (m.a === 'hallo') { const neu = !A.da; A.da = 1; A.n = name(m.n); A.k = kleid(m.k); ws.serializeAttachment(A); if (neu) ws.send(JSON.stringify({ a: 'du', i: A.i, L: this.alle().filter(([w, a]) => w !== ws && a.da).map(([, a]) => ({ i: a.i, n: a.n, k: a.k })) })); this.sende({ a: neu ? 'neu' : 'kleid', i: A.i, n: A.n, k: A.k }, ws); return; } if (!A.da) return;
    if (m.a === 'z' && Array.isArray(m.d) && m.d.length <= 14) this.sende({ a: 'z', i: A.i, d: m.d.map((v) => (typeof v === 'number' && Number.isFinite(v) ? v : id(v))) }, ws); else if (m.a === 'ton' && Number.isFinite(m.m)) this.sende({ a: 'ton', i: A.i, s: id(m.s), m: Math.round(m.m), d: Math.min(4, Number(m.d) || .4) }, ws); else if (m.a === 'zeit' && Number.isFinite(m.t)) this.sende({ a: 'zeit', i: A.i, t: Math.max(0, Math.min(.999, m.t)), still: m.still ? 1 : 0 }, ws);
  }
  webSocketClose(ws) { const A = ws.deserializeAttachment(); if (A?.da) this.sende({ a: 'weg', i: A.i }, ws); if (A) { this.takt.delete(A.i); A.da = 0; ws.serializeAttachment(A); } try { ws.close(1000, 'bis bald'); } catch { /* war schon zu */ } }
  webSocketError(ws) { this.webSocketClose(ws); }
}
export default {
  async fetch(req, env) { const u = new URL(req.url), m = /^\/raum\/([a-z]{3,10}-\d{3})$/.exec(u.pathname); if (m) { if (req.headers.get('Upgrade') !== 'websocket') return new Response('Hier wartet ein Raum auf Musik.', { status: 426 }); return env.RAUM.get(env.RAUM.idFromName(m[1])).fetch(req); } return env.ASSETS.fetch(req); },
};
