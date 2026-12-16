// input.js — pointer + keyboard for the two-panel canvas: click to check a
// difference, hover lens (magnifier) that follows the mouse over a panel,
// arrow keys steer the lens, Space taps it, H = hint, P/Esc = pause.
import { PANEL_W, PANEL_H } from './scenes.js';

const GAP = 12;

export function panelsFromPoint(canvas, clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  const sx = canvas.width / r.width;
  const sy = canvas.height / r.height;
  const x = (clientX - r.left) * sx;
  const y = (clientY - r.top) * sy;
  if (y < 0 || y > PANEL_H) return null;
  if (x >= 0 && x <= PANEL_W) return { panel: 0, x, y };
  if (x >= PANEL_W + GAP && x <= PANEL_W * 2 + GAP) return { panel: 1, x: x - PANEL_W - GAP, y };
  return null;
}

export function bindInput(canvas, game, ui, hooks) {
  let hover = null;

  canvas.addEventListener('pointermove', (ev) => {
    hover = panelsFromPoint(canvas, ev.clientX, ev.clientY);
    if (hover) game.setLens(hover.panel, hover.x, hover.y);
    else game.clearLens();
  });
  canvas.addEventListener('pointerleave', () => { hover = null; game.clearLens(); });
  canvas.addEventListener('pointerdown', (ev) => {
    hooks.unlockAudio();
    const p = panelsFromPoint(canvas, ev.clientX, ev.clientY);
    if (p) game.clickAt(p.panel, p.x, p.y);
  });

  window.addEventListener('keydown', (ev) => {
    const st = game.state;
    const step = ev.shiftKey ? 30 : 12;
    if (ev.key === 'p' || ev.key === 'P' || ev.key === 'Escape') {
      if (st.playing) hooks.togglePause();
      return;
    }
    if (!st.playing || st.paused) return;
    if (ev.key === 'h' || ev.key === 'H') { hooks.useHint(); return; }
    if (ev.key === ' ') {
      ev.preventDefault();
      if (st.lens.active) game.clickAt(st.lensPanel, st.lens.x, st.lens.y);
      return;
    }
    let { x, y } = st.lens;
    let moved = true;
    if (ev.key === 'ArrowLeft') x -= step;
    else if (ev.key === 'ArrowRight') x += step;
    else if (ev.key === 'ArrowUp') y -= step;
    else if (ev.key === 'ArrowDown') y += step;
    else moved = false;
    if (moved) {
      ev.preventDefault();
      x = Math.max(0, Math.min(PANEL_W, x));
      y = Math.max(0, Math.min(PANEL_H, y));
      game.setLens(st.lensPanel, x, y);
    }
    if (ev.key === 'Tab') {
      ev.preventDefault();
      game.setLens(st.lensPanel === 0 ? 1 : 0, st.lens.x, st.lens.y);
    }
  });

  return () => hover;
}
