// Der Mauszeiger in der Welt: Darüberfahren nennt den Namen, Anklicken geht hin und tut es
import * as THREE from 'three'; import { h } from '../ui/ui.js'; import { hypot, klemm, abs, max, min } from '../kern/mathe.js';
const V = new THREE.Vector3(), C = new THREE.Vector3(), WEIT = 46;
// Höhe der Mitte und Größe zum Treffen, in Metern
const MASS = { person: [.85, .85], truhe: [.35, .7], metro: [1.3, 1.5], stein: [1.1, 1.2], knospe: [.5, .8], holz: [.25, .5], fund: [.4, .6], aushang: [1.2, 1.1], raetsel: [.3, 1.6], schlaf: [.4, .8], buehne: [.8, 1.8], tor: [1.8, 2], riss: [.6, .9], flug: [1.1, 1.1], hain: [.8, 1.2], riese: [2, 3] };
export class Zeiger {
  constructor(sp) { this.sp = sp; this.e = h('div', { kl: 'schild zeig' }); sp.ui.w.prepend(this.e); this.T = 0; this.z = null; this.geh = null; this.f = sp.ein.f; }
  // Darf man gerade etwas in der Welt anklicken?
  get frei() { const s = this.sp, u = s.ui; return !!(s.laeuft && !s.titelAn && !s.szene && !s.kino.an && !u.offen && !u.redet && !u.ergAn && !s.duett.an && !s.mini.an && !s.foto && !s.glWeg); }
  masse(q) { if (q.t) { const g = (q.t.m.g || 1) * (q.t.gr || 1); return [q.t.p.x, q.t.p.y + .45 * g, q.t.p.z, .62 * g, .95 * g]; } const o = q.o, m = MASS[o.art] || [.6, .8], y = o.y || this.sp.boden(o.x, o.z, 999); return [o.x, y + m[0], o.z, m[1], m[0] + m[1]]; }
  verdeckt(x, y, z) { const sp = this.sp; C.copy(sp.kamera.position); for (let i = 1; i < 14; i++) { const t = i / 14, a = C.x + (x - C.x) * t, b = C.y + (y - C.y) * t, c = C.z + (z - C.z) * t; if (hypot(a - x, c - z) < 1.6) break; if (sp.welt.k.hoehe(a, c) > b + .2) return true; for (const k of sp.dinge.kaestenBei(a, c)) { const dx = a - k.x, dz = c - k.z; if (abs(dx * k.c - dz * k.s) < k.w && abs(dx * k.s + dz * k.c) < k.d && b < k.o && b > k.u) return true; } } return false; }
  // Was liegt unter dem Zeiger? Liefert { o } oder { t } mit Text und Tat
  suche(mx, my) {
    const sp = this.sp, k = sp.kamera, L = [], pr = innerHeight / (2 * Math.tan(k.fov * Math.PI / 360)); const pruef = (q, d) => { if (d > WEIT) return; const [x, y, z, r] = this.masse(q); V.set(x, y, z).applyMatrix4(k.matrixWorldInverse); const t = -V.z; if (t < .5) return; V.set(x, y, z).project(k); const px = max(20, r * pr / t), a = hypot((V.x * .5 + .5) * innerWidth - mx, (.5 - V.y * .5) * innerHeight - my) / px; if (a < 1) L.push([a + t * .02, q, x, y, z]); };
    for (const o of sp.tatenAn.L) if (o.r && !(o.an && !o.an(o))) pruef({ o }, o.d ?? 99); for (const t of sp.leben.L) { if (t.flieht || t.vers || t.unten || t.duett || t.tot || (t.rolle !== 'folgt' && !sp.st.instr)) continue; pruef({ t }, t.d ?? 99); }
    L.sort((a, b) => a[0] - b[0]); for (const [, q, x, y, z] of L.slice(0, 4)) if (!this.verdeckt(x, y, z)) { const T = q.t ? this.beiTonling(q.t) : q.o; if (!T) continue; return { ...q, text: T.text(T), tat: () => T.tat(T), sofort: T.sofort }; } return null;
  }
  beiTonling(t) { const sp = this.sp; if (t.rolle !== 'folgt') return sp.tatenAn.fuer(t); if (t === sp.fis) return { sofort: 1, text: () => (sp.st.gaben.lauschen ? 'Fis lauschen lassen' : 'Fis'), tat: () => (sp.st.gaben.lauschen ? sp.lausche() : (t.huepf(1.3), t.singe(1))) }; return { sofort: 1, text: () => t.a.n + ' kraulen', tat: () => sp.kraule(t) }; }
  nah(q) { const p = this.sp.held.p; if (q.t) return hypot(q.t.p.x - p.x, q.t.p.z - p.z) < 4.6 && abs(q.t.p.y - p.y) < 6; return hypot(q.o.x - p.x, q.o.z - p.z) <= q.o.r && !(q.o.y && abs(q.o.y - p.y) > 2.6); }
  tu(q) { this.sp.ui.tat(null); this.halt(); this.z = null; q.tat(); }
  halt() { this.geh = null; this.sp.held.auto = null; }
  // ---------- Klick ----------
  klick(x, y) {
    const sp = this.sp, q = this.suche(x, y); if (!q) { this.halt(); return; } if (q.sofort || this.nah(q)) return this.tu(q); const art = sp.held.art; if (art !== 'boden' && art !== 'luft' && art !== 'schwimm') { sp.ui.hinweis(art === 'boot' ? 'Vom Boot aus kommst du da nicht heran. Fahr ans Ufer und steig aus.' : 'Dafür musst du erst landen.'); return; }
    const [a, b, c] = this.masse(q); sp.fx.ring(a, b - .2, c, [1.3, 1.1, .7], 1.3, .8); sp.klang.knopf(); const T = q.t, leise = T && (T.a.tun === 'scheu' || T.a.tun === 'renn' || T.a.r >= 3); this.geh = { q, best: 1e9, fest: 0, v: 0, um: 0, t: 0 }; sp.held.auto = { x: a, z: c, v: 1, r: T ? 3.9 : min(q.o.r * .8, q.o.r - .3), leise };
  }
  schritt(dt) {
    const G = this.geh, sp = this.sp, H = sp.held, e = sp.ein; if (!G) return; const q = G.q, A = H.auto; if (e.mag > .1 || e.neu.has('sprung') || !A || (q.o && (sp.tatenAn.L.indexOf(q.o) < 0 || (q.o.an && !q.o.an(q.o)))) || (q.t && (q.t.tot || q.t.flieht || q.t.unten || q.t.duett)) || H.art === 'boot' || H.art === 'vogel') return this.halt();
    const [zx, , zz] = this.masse(q), d = hypot(zx - H.p.x, zz - H.p.z); if (d <= A.r + .05) { if (this.nah(q)) return this.tu(q); this.halt(); sp.ui.hinweis('Das liegt auf einer anderen Höhe. Such dir einen Weg dorthin.'); return; }
    G.t += dt; if (G.um > 0) { G.um -= dt; const w = Math.atan2(zx - H.p.x, zz - H.p.z) + G.seite; A.x = H.p.x + Math.sin(w) * 9; A.z = H.p.z + Math.cos(w) * 9; } else { A.x = zx; A.z = zz; } if (d < G.best - .4) { G.best = d; G.fest = 0; } else G.fest += dt * (G.um > 0 ? .3 : 1);
    if (G.fest > .9) { G.fest = 0; G.v++; if (G.v > 6 || G.t > 30) { this.halt(); sp.ui.hinweis('Von hier führt kein gerader Weg dorthin. Lauf ein Stück drum herum.'); return; } if (G.v === 1) H.sprT = .13; else { G.seite = G.v % 2 ? -1.25 : 1.25; G.um = .5 + G.v * .16; } }
  }
  // ---------- je Bild ----------
  bild(dt) {
    const sp = this.sp, e = sp.ein, Z = e.zeiger, f = this.frei; if (!f) { if (this.geh) this.halt(); } else this.schritt(dt); const an = f && e.art === 'taste' && !e.gefangen && Z && e.drauf && !e.zieht && performance.now() - (e.regT || 0) < 6000; if (!an) this.z = null; else if ((this.T -= dt) < 0) { this.T = .08; this.z = this.suche(Z.x, Z.y); }
    const q = this.z, c = e.zieht ? 'grabbing' : q ? 'pointer' : ''; if (this.c !== c) { this.c = c; this.f.style.cursor = c; } if (!q) { if (this.w) { this.w = 0; this.e.classList.remove('da'); } return; }
    const [x, y, z, , ho] = this.masse(q); V.set(x, y - .3 + ho * .9, z).project(sp.kamera); this.e.style.transform = `translate(${klemm((V.x * .5 + .5) * innerWidth, 90, innerWidth - 90) | 0}px,${klemm((.5 - V.y * .5) * innerHeight, 60, innerHeight - 20) | 0}px) translate(-50%,-100%)`; if (this.tx !== q.text) this.e.textContent = this.tx = q.text; if (!this.w) { this.w = 1; this.e.classList.add('da'); }
  }
}
