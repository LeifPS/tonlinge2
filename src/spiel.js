import { Spiel, ARTEN, AUFGABEN } from './spiel/spiel.js'; import * as O from './inhalt/orte.js'; import { WEGE } from './welt/plan.js';
const b = document.getElementById('lbalken'), t = document.getElementById('ltext'), S = ['Die Farben werden angerührt …', 'Die Wolken trocknen noch …', 'Die Instrumente werden gestimmt …', 'Die Tonlinge wachen auf …', 'Gleich geht es los …'];
const sp = new Spiel(); window.TL2 = sp; sp.ARTEN = ARTEN; sp.AUFGABEN = AUFGABEN;
sp.ORTE = O; sp.WEGE = WEGE;
sp.lade((p) => { b.style.width = p * 100 + '%'; t.textContent = S[Math.min(4, Math.floor(p * 5))]; }).then(() => { sp.start(); try { sessionStorage.removeItem('tl2-neu'); } catch (e) { void e; } setTimeout(() => { const l = document.getElementById('laden'); l.style.opacity = 0; l.style.pointerEvents = 'none'; setTimeout(() => l.remove(), 1000); }, 350); if (sp.liesLokal('tonlinge2-neu')) { try { localStorage.removeItem('tonlinge2-neu'); localStorage.removeItem('tonlinge2'); } catch (e) { void e; } sp.alt = null; sp.los('neu'); } }).catch((e) => {
  console.error(e.stack || e); const g = sp.bild?.r.getContext(), art = e?.grafik || (g && (sp.glWeg || g.isContextLost()) ? 'verloren' : '');
  // Einmal selbst neu laden, danach dem Menschen erklären, was hilft
  if (art === 'verloren') { try { if (!sessionStorage.getItem('tl2-neu')) { sessionStorage.setItem('tl2-neu', '1'); setTimeout(() => location.reload(), 600); return; } sessionStorage.removeItem('tl2-neu'); } catch (f) { void f; } }
  t.textContent = art === 'verloren' ? 'Dein Browser gibt gerade keine 3D-Grafik frei. Schließe ihn ganz (in der App-Übersicht nach oben wischen) und öffne das Spiel noch einmal. Dein Spielstand bleibt erhalten.' : art === 'fehlt' ? 'Dieser Browser zeigt gerade keine 3D-Grafik an (WebGL 2 fehlt). Schalte in seinen Einstellungen die Hardwarebeschleunigung ein oder nimm einen anderen Browser.' : 'Das Spiel konnte nicht geladen werden. (' + String(e?.message || e).slice(0, 160) + ')';
  const k = document.createElement('button'); k.className = 'kn'; k.textContent = 'Noch einmal versuchen'; k.onclick = () => location.reload(); t.after(k);
});
