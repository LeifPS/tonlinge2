// Liest die gerechneten Weltkarten und beantwortet Fragen nach Höhe, Wasser, Gebiet
/* global BAU */
import * as THREE from 'three'; import { gunzipSync } from 'fflate'; import { klemm, floor, hypot } from '../kern/mathe.js';
export async function entpacke(url) { const r = await fetch(url + '?v=' + BAU); if (!r.ok) throw new Error('Datei fehlt: ' + url); const b = new Uint8Array(await r.arrayBuffer()); if (b[0] !== 0x1f || b[1] !== 0x8b) return b; if (typeof DecompressionStream !== 'undefined') try { return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); } catch (e) { void e; } return gunzipSync(b); }
export class Karte {
  constructor(b) {
    const k = new DataView(b.buffer, b.byteOffset).getUint32(0, true), H = this.kopf = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + k))), basis = 4 + k, N = this.n = H.n, m = this.m = H.m, nn = N * N; const roh = (f) => { const [o, n] = H.felder[f]; return b.subarray(basis + o, basis + o + n); };
    const d16 = (u) => { const o = new Float32Array(nn); for (let j = 0; j < N; j++) { let v = 0; for (let i = 0; i < N; i++) { const q = i + j * N, t = u[q] | u[nn + q] << 8; v += (t >>> 1) ^ -(t & 1); o[q] = v / 64; } } return o; }; this.h = d16(roh('hoehe')); this.w = d16(roh('wasser'));
    const ma = roh('maske'); this.maske = new Uint8Array(nn * 4); for (let i = 0; i < nn; i++) for (let a = 0; a < 4; a++) this.maske[i * 4 + a] = ma[i + a * nn]; this.geb = roh('gebiet').slice(); this.gN = Math.sqrt(this.geb.length / 6); { const p = roh('pflanzen').slice(); this.pfl = new Int16Array(p.buffer); }
    this.wege = H.wege; this.bruecken = H.bruecken; this.arten = H.arten; this.platzH = H.platzH;
    const nt = new Uint8Array(nn * 4), h = this.h; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = h[(i + 1 < N ? i + 1 : i) + j * N] - h[(i ? i - 1 : i) + j * N], c = h[i + (j + 1 < N ? j + 1 : j) * N] - h[i + (j ? j - 1 : j) * N], L = Math.hypot(a, 2, c), q = (i + j * N) * 4; nt[q] = (-a / L * .5 + .5) * 255; nt[q + 1] = (2 / L * .5 + .5) * 255; nt[q + 2] = (-c / L * .5 + .5) * 255; nt[q + 3] = 255; }
    const t = (d, f, ty) => { const x = new THREE.DataTexture(d, N, N, f, ty); x.colorSpace = THREE.NoColorSpace; x.unpackAlignment = 1; x.needsUpdate = true; return x; }; this.tH = t(this.h, THREE.RedFormat, THREE.FloatType); this.tH.internalFormat = 'R32F'; this.tH.minFilter = this.tH.magFilter = THREE.NearestFilter; for (const [n, d] of [['tN', nt], ['tM', this.maske]]) { const x = this[n] = t(d, THREE.RGBAFormat, THREE.UnsignedByteType); x.generateMipmaps = true; x.minFilter = THREE.LinearMipmapLinearFilter; x.magFilter = THREE.LinearFilter; x.anisotropy = 4; }
  }
  hoehe(x, z) { const N = this.n, a = klemm(x + this.m, 0, N - 1.001), b = klemm(z + this.m, 0, N - 1.001), i = floor(a), j = floor(b), u = a - i, v = b - j, q = i + j * N, h = this.h; return (h[q] * (1 - u) + h[q + 1] * u) * (1 - v) + (h[q + N] * (1 - u) + h[q + N + 1] * u) * v; }
  wasser(x, z) { const N = this.n, i = klemm(floor(x + this.m + .5), 0, N - 1), j = klemm(floor(z + this.m + .5), 0, N - 1); return this.w[i + j * N]; }
  neigung(x, z) { const q = .7, a = this.hoehe(x + q, z) - this.hoehe(x - q, z), b = this.hoehe(x, z + q) - this.hoehe(x, z - q); return [a / (2 * q), b / (2 * q)]; }
  maskeAn(x, z, k) { const N = this.n, i = klemm(floor(x + this.m + .5), 0, N - 1), j = klemm(floor(z + this.m + .5), 0, N - 1); return this.maske[(i + j * N) * 4 + k] / 255; }
  gewicht(x, z) { const n = this.gN, i = klemm(Math.round((x + this.m) / 4), 0, n - 1), j = klemm(Math.round((z + this.m) / 4), 0, n - 1), o = []; let s = 0; for (let q = 0; q < 6; q++) { const v = this.geb[q * n * n + i + j * n]; o.push(v); s += v; } return o.map((v) => v / (s || 1)); }
}
void hypot;
