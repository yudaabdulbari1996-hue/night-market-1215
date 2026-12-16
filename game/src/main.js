// Night Market entry point: wires engine, renderer, input, audio and UI.

import { Game } from "./engine.js";
import { renderScene, zoneOf } from "./render.js";
import { bindInput } from "./input.js";
import { el, paintHud, showToast, showIntro, showEnd, createLens } from "./ui.js";
import { playFind, playMiss, playHint, playLevel, playFinish, setMuted } from "./audio.js";

const left = el("panel-left");
const right = el("panel-right");
const game = new Game();
const markers = [];

let lens;
function draw() {
  const scene = game.scene();
  renderScene(left.getContext("2d"), scene, game.baseParts(), performance.now());
  renderScene(right.getContext("2d"), scene, game.variantParts(), performance.now());
  drawMarkers();
  drawHint();
  lens?.paint();
}

function drawMarkers() {
  for (const canvas of [left, right]) {
    const ctx = canvas.getContext("2d");
    for (const m of markers) {
      ctx.strokeStyle = "#7CFC9A"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r + 6, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(124,252,154,.5)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r + 13, 0, Math.PI * 2); ctx.stroke();
    }
  }
}

function drawHint() {
  if (!game.hintTarget) return;
  const diff = game.diffs().find((d) => d.part === game.hintTarget);
  if (!diff) return;
  const part = game.partFor(diff);
  const z = zoneOf(part);
  const radius = game.hintTier === "zone" ? 170 : game.hintTier === "sub" ? 95 : z.r + 22;
  for (const canvas of [left, right]) {
    const ctx = canvas.getContext("2d");
    ctx.strokeStyle = "#ffb84e"; ctx.fillStyle = "rgba(255,184,78,.12)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(z.x, z.y, radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
}

function guess(x, y) {
  if (game.finished) return;
  const id = game.hitTest(x, y);
  if (id) {
    const gained = game.find(id);
    const diff = game.diffs().find((d) => d.part === id);
    const part = game.partFor(diff);
    const z = zoneOf(part);
    markers.push(z);
    playFind(game.combo);
    showToast(`Found +${gained}`, true);
    if (game.finished) { playFinish(); }
    else if (game.remaining() === 0) { /* level advanced inside find() */ playLevel(); markers.length = 0; }
  } else {
    game.miss();
    playMiss();
    showToast("Not there (−40)", false);
  }
  paintHud(game);
  draw();
  if (game.finished) showEnd(game, restart);
}

function buyHint() {
  const h = game.buyHint();
  if (!h) return;
  playHint();
  showToast(`Hint: ${h.tier} ${h.cost}`, true);
  paintHud(game);
  draw();
}

function restart() {
  game.reset();
  markers.length = 0;
  paintHud(game);
  draw();
}

lens = createLens(() => left);
lens.confirmPoint = (x, y) => guess(x, y);

bindInput({
  canvases: [left, right],
  onGuess: guess,
  onHintKey: buyHint,
  lens,
});

el("btn-hint").addEventListener("click", buyHint);
el("btn-pause").addEventListener("click", () => {
  const paused = el("overlay").hidden === false;
  if (paused) { el("overlay").hidden = true; return; }
  el("overlay").hidden = false;
  el("overlay-title").textContent = "Paused";
  el("overlay-body").textContent = "Take a breath. The market waits.";
  const btn = el("overlay-btn");
  btn.textContent = "Resume";
  btn.onclick = () => { el("overlay").hidden = true; };
});
el("btn-mute").addEventListener("click", (ev) => {
  const next = ev.currentTarget.dataset.muted !== "1";
  ev.currentTarget.dataset.muted = next ? "1" : "0";
  ev.currentTarget.textContent = next ? "Sound off" : "Sound on";
  setMuted(next);
});

setInterval(() => { paintHud(game); }, 500);
paintHud(game);
draw();
// Demo hook for screenshot capture: ?demo=cover finds three differences and
// buys a hint; ?demo=end clears every scene so the end card is shown live.
window.__nightMarket = { game, guess, buyHint, draw, markers };
const demoMode = new URLSearchParams(location.search).get("demo");
if (demoMode) {
  el("overlay").hidden = true;
  const findCurrent = (count) => {
    const open = game.diffs().filter((d) => !game.found.has(d.part)).slice(0, count);
    for (const d of open) {
      const part = game.partFor(d);
      const z = zoneOf(part);
      guess(z.x, z.y);
    }
  };
  if (demoMode === "cover") { findCurrent(3); buyHint(); }
  if (demoMode === "play") { findCurrent(6); }
  if (demoMode === "end") {
    while (!game.finished) findCurrent(99);
  }
} else {
  showIntro(() => { game.startedAt = Date.now(); game.levelStartedAt = Date.now(); draw(); });
}
