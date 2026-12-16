// HUD, overlays, end card and the hover magnifier lens.

export function el(id) { return document.getElementById(id); }

export function paintHud(game) {
  el("hud-level").textContent = `Scene ${game.levelIndex + 1}/3 — ${game.scene().title}`;
  el("hud-score").textContent = `Score ${game.score}`;
  el("hud-left").textContent = `${game.remaining()} to go`;
  el("hud-combo").textContent = game.combo > 1 ? `Combo ×${game.combo}` : "";
  el("hud-time").textContent = `${game.elapsed()}s`;
  el("hud-wrong").textContent = `Miss ${game.wrong}`;
  el("hud-hints").textContent = `Hints bought ${game.hintsUsed}`;
}

export function showToast(text, good) {
  const t = el("toast");
  t.textContent = text;
  t.className = good ? "toast good show" : "toast bad show";
  clearTimeout(t._hide);
  t._hide = setTimeout(() => t.classList.remove("show"), 1100);
}

export function showIntro(onStart) {
  el("overlay").hidden = false;
  el("overlay-title").textContent = "Night Market";
  el("overlay-body").innerHTML =
    "Find every difference between the two panels.<br>" +
    "Hover for the magnifier lens. Arrow keys nudge the lens, Enter clicks it.<br>" +
    "Keys h = buy a hint. Wrong taps cost points and break your combo.";
  const btn = el("overlay-btn");
  btn.textContent = "Start hunting";
  btn.onclick = () => { el("overlay").hidden = true; onStart(); };
}

export function showEnd(game, onRestart) {
  const s = game.summary();
  const stars = s.score >= 6000 ? "★★★" : s.score >= 4200 ? "★★☆" : "★☆☆";
  const rows = s.levelTimes.map((t, i) => `Scene ${i + 1}: ${t}s`).join(" · ");
  el("overlay").hidden = false;
  el("overlay-title").textContent = "Market closed — you hunted them all";
  el("overlay-body").innerHTML =
    `<div class="stars">${stars}</div>` +
    `Final score <b>${s.score}</b> · time ${s.time}s · best combo ×${s.bestCombo}<br>` +
    `${rows}<br>Missed taps ${s.wrong} · hints bought ${s.hintsUsed}<br>` +
    `Formula: find 100 + combo step 25 · hint −15/−30/−60 · miss −40 · under-par bonus 2/sec`;
  const btn = el("overlay-btn");
  btn.textContent = "Play again";
  btn.onclick = () => { el("overlay").hidden = true; onRestart(); };
}

// Magnifier lens: a circular div following the pointer, showing a zoomed
// copy of the hovered canvas region via the same draw to an offscreen.
export function createLens(getCanvas) {
  const lens = el("lens");
  return {
    x: 0, y: 0, visible: false,
    move(x, y) { this.x = x; this.y = y; this.visible = true; this.paint(); },
    hide() { this.visible = false; lens.style.display = "none"; },
    nudge(dx, dy) { this.x += dx; this.y += dy; this.visible = true; this.paint(); },
    confirm() { if (this.confirmPoint) this.confirmPoint(this.x, this.y); },
    paint() {
      const canvas = getCanvas();
      if (!canvas) return;
      const R = 70, zoom = 2.2;
      lens.style.display = "block";
      lens.style.left = `${this.x / (canvas.width / canvas.clientWidth) - R}px`;
      lens.style.top = `${this.y / (canvas.height / canvas.clientHeight) - R}px`;
      const ctx = lens.getContext("2d");
      ctx.clearRect(0, 0, lens.width, lens.height);
      ctx.save();
      ctx.beginPath(); ctx.arc(R, R, R - 2, 0, Math.PI * 2); ctx.clip();
      ctx.translate(R, R); ctx.scale(zoom, zoom); ctx.translate(-this.x, -this.y);
      ctx.drawImage(canvas, 0, 0);
      ctx.restore();
      ctx.strokeStyle = "#ffe9a8"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(R, R, R - 3, 0, Math.PI * 2); ctx.stroke();
    },
  };
}
