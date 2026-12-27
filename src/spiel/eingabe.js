// Tastatur, Maus, Finger und Gamepad ergeben dieselben Befehle
const T = { KeyW: 'vor', ArrowUp: 'vor', KeyS: 'zur', ArrowDown: 'zur', KeyA: 'li', ArrowLeft: 'li', KeyD: 're', ArrowRight: 're', Space: 'sprung', ShiftLeft: 'renn', ShiftRight: 'renn', KeyC: 'schleich', ControlLeft: 'schleich', KeyE: 'tat', Enter: 'tat', KeyQ: 'spiel', KeyF: 'lausch', KeyM: 'karte', KeyB: 'buch', Tab: 'buch', KeyI: 'instr', Escape: 'pause', KeyP: 'pause', KeyR: 'vogel', KeyG: 'foto' };
export class Eingabe {
  constructor(flaeche) {
    this.x = this.z = this.mag = 0; this.dx = this.dy = this.zoom = 0; this.an = {}; this.neu = new Set(); this.finger = matchMedia('(pointer:coarse)').matches; this.art = this.finger ? 'finger' : 'taste'; this.f = flaeche; this.stick = null; this.dreh = null; this.zeiger = null; this.sperr = 0; this.fangen = 0; this.druck = null; this.empf = 1; this.gross = 0;
    addEventListener('keydown', (e) => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const k = T[e.code]; if (k) { if (!e.repeat) { this.neu.add(k); this.an[k] = 1; } if (['Space', 'Enter', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); } this.setze('taste'); if (e.code.startsWith('Digit')) this.neu.add('z' + e.code[5]); }); addEventListener('keyup', (e) => { const k = T[e.code]; if (k) this.an[k] = 0; }); addEventListener('blur', () => { this.an = {}; this.stick = this.dreh = this.druck = null; this.zieht = 0; this.x = this.z = this.mag = 0; });
    const f = flaeche; f.addEventListener('contextmenu', (e) => e.preventDefault());
    // Maus: Der Zeiger bleibt sichtbar. Ziehen dreht die Kamera, ein kurzer Klick ist ein Klick. Nur wer es einstellt, gibt die Maus ganz ab (fangen)
    f.addEventListener('pointerdown', (e) => {
      const finger = e.pointerType === 'touch'; this.setze(finger ? 'finger' : 'taste'); this.zeiger = { x: e.clientX, y: e.clientY, an: 1 }; if (this.gefangen) { if (e.button === 0) this.neu.add('klick'); return; }
      if (!this.druck) this.druck = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), weg: 0, b: e.button }; if (finger) { if (this.fest) return; if (e.clientX < innerWidth * .45 && !this.stick) { this.stick = { id: e.pointerId, x: e.clientX, y: e.clientY, a: e.clientX, b: e.clientY }; this.zeigStick?.(this.stick); } else if (!this.dreh) this.dreh = { id: e.pointerId, x: e.clientX, y: e.clientY }; }
      else if (this.fangen && !this.sperr && !this.fest && this.darf?.()) { this.druck = null; this.fange(); return; } else if (!this.fest) this.dreh = { id: e.pointerId, x: e.clientX, y: e.clientY, maus: 1 }; try { f.setPointerCapture(e.pointerId); } catch (x) { void x; }
    });
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'touch') { this.drauf = e.target === f; this.regT = performance.now(); this.zeiger ||= { an: 0 }; } if (this.zeiger) { this.zeiger.x = e.clientX; this.zeiger.y = e.clientY; } const D = this.druck; if (D?.id === e.pointerId) { D.weg = Math.max(D.weg, Math.hypot(e.clientX - D.x, e.clientY - D.y)); if (D.weg > 6 && this.dreh?.maus) this.zieht = 1; }
      if (this.gefangen) { this.dx += Math.max(-90, Math.min(90, e.movementX)) * .0024 * this.empf; this.dy += Math.max(-90, Math.min(90, e.movementY)) * .0020 * this.empf; return; }
      if (this.stick?.id === e.pointerId) { this.stick.a = e.clientX; this.stick.b = e.clientY; this.zeigStick?.(this.stick); } else if (this.dreh?.id === e.pointerId) { const g = this.dreh.maus ? .0045 : .0062; this.dx += (e.clientX - this.dreh.x) * g * this.empf; this.dy += (e.clientY - this.dreh.y) * g * .8 * this.empf; this.dreh.x = e.clientX; this.dreh.y = e.clientY; }
    });
    const hoch = (e) => { const D = this.druck; if (D?.id === e.pointerId) { this.druck = null; this.zieht = 0; if (e.type === 'pointerup' && D.b === 0 && D.weg <= 6 && performance.now() - D.t < 600) { this.klickP = [e.clientX, e.clientY]; this.neu.add('klick'); } } if (this.stick?.id === e.pointerId) { this.stick = null; this.zeigStick?.(null); } if (this.dreh?.id === e.pointerId) this.dreh = null; if (this.zeiger) this.zeiger.an = 0; };
    addEventListener('pointerup', hoch); addEventListener('pointercancel', hoch); f.addEventListener('wheel', (e) => { this.zoom += Math.sign(e.deltaY) * .12; e.preventDefault(); }, { passive: false }); document.addEventListener('mouseleave', () => { this.drauf = 0; });
    document.addEventListener('pointerlockchange', () => { const an = this.gefangen; if (!an && this.war) { this.wieder = 0; this.gelöst?.(); } this.war = an; });
  }
  get gefangen() { return document.pointerLockElement === this.f; }
  fange() { if (!this.f.requestPointerLock || this.gefangen) return; try { this.f.requestPointerLock()?.catch?.(() => {}); } catch (x) { void x; } }
  setze(a) { if (this.art !== a) { this.art = a; this.gewechselt?.(a); } }
  // Maus freigeben, solange ein Fenster, Gespräch oder Film läuft. Danach holt das Spiel sie bei Bedarf zurück
  frei() { if (this.gefangen) { this.wieder = 1; document.exitPointerLock(); } this.war = 0; this.dreh = null; this.zieht = 0; }
  drueck(k) { this.neu.add(k); this.an[k] = 1; } los(k) { this.an[k] = 0; }
  lies(dt) {
    let x = (this.an.re ? 1 : 0) - (this.an.li ? 1 : 0), z = (this.an.vor ? 1 : 0) - (this.an.zur ? 1 : 0), m = Math.hypot(x, z); if (m > 1) { x /= m; z /= m; m = 1; } if (this.stick) { const a = (this.stick.a - this.stick.x) / 52, b = (this.stick.b - this.stick.y) / 52, l = Math.hypot(a, b); m = Math.min(1, l); if (l > .12) { x = a / l * m; z = -b / l * m; } else x = z = m = 0; this.gross = l > 1.5 ? 1 : 0; } else this.gross = 0;
    const P = navigator.getGamepads?.() || []; for (const p of P) { if (!p || !p.connected) continue; const ax = (i) => (Math.abs(p.axes[i] || 0) > .16 ? p.axes[i] : 0), a = ax(0), b = ax(1); if (a || b) { x = a; z = -b; m = Math.min(1, Math.hypot(a, b)); this.setze('pad'); } if (ax(2) || ax(3)) { this.dx += ax(2) * 2.6 * dt * this.empf; this.dy += ax(3) * 1.8 * dt * this.empf; this.setze('pad'); } const B = { 0: 'sprung', 1: 'schleich', 2: 'tat', 3: 'spiel', 4: 'lausch', 5: 'renn', 7: 'renn', 6: 'schleich', 8: 'karte', 9: 'pause', 12: 'buch', 13: 'instr', 14: 'vogel' }; this.pad ||= {}; for (const i in B) { const an = p.buttons[i]?.pressed; if (an && !this.pad[i]) { this.neu.add(B[i]); this.an[B[i]] = 1; this.setze('pad'); } else if (!an && this.pad[i]) this.an[B[i]] = 0; this.pad[i] = an; } break; }
    this.x = x; this.z = z; this.mag = m;
  }
  ende() { this.neu.clear(); this.dx = this.dy = this.zoom = 0; }
}
