// main.js — Night Market: Spot the Difference. Wire-up only: creates the
// engine, binds input/audio/ui, runs the render loop, draws the magnifier
// lens overlay, miss/find flashes, and the per-frame canvas. All game rules
// live in engine.js; all drawing in render.js; all scenes in scenes.js.
import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import { drawPanels, drawFoundMarkers, drawHintPulse } from './render.js';
import { createGame } from './engine.js';
import { buildUi, updateHud, setMessage, showOverlay, hideOverlay, scoreBreakdown } from './ui.js';
import { bindInput } from './input.js';
import { sfx, setMuted, isMuted, toggleMusic } from './audio.js';

const GAP = 12;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = PANEL_W * 2 + GAP;
canvas.height = PANEL_H;
const ui = buildUi();

let lensOn = true;

function onEvent(kind, payload) {
  const st = game.state;
  if (kind === 'found') {
    sfx.good(st.streak);
    setMessage(ui, `Found: ${payload.lastFound.label}. +${payload.points} pts!`, 'good');
  } else if (kind === 'miss') {
    sfx.bad();
    setMessage(ui, 'Not a difference. −5 seconds, streak lost.', 'bad');
  } else if (kind === 'slowdown') {
    setMessage(ui, 'Slow down! Too many misses in a row.', 'bad');
  } else if (kind === 'hint') {
    sfx.hint(payload.hintLevel);
    const names = ['', 'A wide zone shimmers…', 'Narrower… look closer.', 'Right there! Click the ring.'];
    setMessage(ui, `${names[payload.hintLevel]} (−${payload.cost} pts)`, 'hint');
  } else if (kind === 'level-clear') {
    sfx.levelClear();
    const stars = '★'.repeat(payload.stars) + '☆'.repeat(3 - payload.stars);
    showOverlay(ui, {
      title: `Scene clear! ${stars}`,
      body: `<p>${st.scene.name} solved in ${Math.round(st.elapsed)}s${payload.underPar ? ' — under par!' : ''}. Time bonus +${payload.timeBonus}.</p>${scoreBreakdown(st)}`,
      primary: `Next scene →`,
      secondary: 'Replay scene',
    });
  } else if (kind === 'game-won') {
    sfx.levelClear();
    const stars = '★'.repeat(Math.max(1, st.stars)) + '☆'.repeat(3 - Math.max(1, st.stars));
    showOverlay(ui, {
      title: `Night Market mapped! ${stars}`,
      body: `<p>Every lantern lit, every shadow named. Final score <b>${st.score}</b> · best streak ×${st.bestStreak}<br>Best score: ${st.bestScore}</p>${scoreBreakdown(st)}`,
      primary: 'Play again',
      secondary: 'Replay last scene',
    });
  } else if (kind === 'time-up') {
    sfx.gameOver();
    showOverlay(ui, {
      title: 'The lanterns dim…',
      body: `<p>Time ran out in ${st.scene.name} with ${game.remaining()} difference${game.remaining() === 1 ? '' : 's'} still hidden.</p>${scoreBreakdown(st)}`,
      primary: 'Try this scene again',
      secondary: 'Restart from scene 1',
    });
  } else if (kind === 'pause') {
    showOverlay(ui, { title: 'Paused', body: '<p>The market holds its breath.</p>', primary: 'Resume', secondary: 'Restart run' });
  } else if (kind === 'resume') {
    hideOverlay(ui);
  } else if (kind === 'scene-start') {
    setMessage(ui, `${st.scene.name}: click a difference in either picture!`);
  }
}

const game = createGame(onEvent);

const hooks = {
  unlockAudio() { sfx.unlock(); },
  useHint() { game.useHint(); },
  togglePause() {
    const was = game.state.paused;
    const nowPaused = game.togglePause();
    if (!was && nowPaused) { /* overlay shown by event */ }
  },
};

bindInput(canvas, game, ui, hooks);

ui.hintBtn.addEventListener('click', () => { sfx.unlock(); game.useHint(); });
ui.pauseBtn.addEventListener('click', () => hooks.togglePause());
ui.soundBtn.addEventListener('click', (ev) => {
  const m = setMuted(!isMuted());
  ev.currentTarget.textContent = m ? '🔇 Sound' : '🔊 Sound';
  if (!m) sfx.click();
});
ui.musicBtn.addEventListener('click', (ev) => {
  sfx.unlock();
  const on = toggleMusic();
  ev.currentTarget.textContent = on ? '🎵 Music on' : '🎵 Music';
});
ui.lensBtn.addEventListener('click', (ev) => {
  lensOn = !lensOn;
  ev.currentTarget.textContent = lensOn ? '🔍 Lens on' : '🔍 Lens off';
  if (!lensOn) game.clearLens();
});
ui.restartBtn.addEventListener('click', () => { hideOverlay(ui); game.startRun(); });
ui.ovBtn.addEventListener('click', () => {
  hideOverlay(ui);
  const st = game.state;
  if (st.won) game.startRun();
  else if (st.over) { game.startRun(); }
  else game.nextScene();
});
ui.ovBtn2.addEventListener('click', () => {
  hideOverlay(ui);
  const st = game.state;
  if (st.paused) { game.state.paused = false; game.startRun(); }
  else if (st.won || st.sceneIdx === 0) game.startRun();
  else {
    // replay same scene: reload without resetting score completely
    const keep = { score: st.score, hints: st.hintsLeft };
    game.startRun();
    game.state.score = keep.score;
    game.state.hintsLeft = keep.hints;
  }
});

// ---- render loop ----
let lastTs = 0;
function frame(ts) {
  const dt = lastTs ? Math.min(0.1, (ts - lastTs) / 1000) : 0;
  lastTs = ts;
  const st = game.state;
  game.tick(dt);

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawPanels(ctx, st.scene, st.scene.parts, st.rightParts, ts);
  drawFoundMarkers(ctx, st.hits, st.found, ts, st.scene);

  // miss flash (red X)
  if (st.missFlash && ts < st.missFlash.until) {
    const f = st.missFlash;
    const ox = f.panel === 1 ? PANEL_W + GAP : 0;
    ctx.strokeStyle = '#ff4757'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ox + f.x - 14, f.y - 14); ctx.lineTo(ox + f.x + 14, f.y + 14);
    ctx.moveTo(ox + f.x + 14, f.y - 14); ctx.lineTo(ox + f.x - 14, f.y + 14);
    ctx.stroke();
  }

  // hint pulse
  if (st.hintPulse) {
    const hit = st.hits.get(st.hintPulse.id);
    if (hit) drawHintPulse(ctx, hit, st.hintPulse.level, ts);
  }

  // find flash sparkle
  if (st.findFlash && ts < st.findFlash.until) {
    const hit = st.hits.get(st.findFlash.id);
    if (hit) {
      for (const ox of [0, PANEL_W + GAP]) {
        ctx.strokeStyle = 'rgba(255,240,170,0.9)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(ox + hit.x, hit.y, hit.r * 1.05, 0, 7); ctx.stroke();
      }
    }
  }

  // lens (magnifier): clipped zoomed copy of the hovered panel region
  if (lensOn && st.lens.active && st.playing && !st.paused) {
    const ox = st.lensPanel === 1 ? PANEL_W + GAP : 0;
    const lx = ox + st.lens.x, ly = st.lens.y;
    const R = 64, zoom = 1.9;
    ctx.save();
    ctx.beginPath(); ctx.arc(lx, ly, R, 0, 7); ctx.clip();
    ctx.translate(lx, ly); ctx.scale(zoom, zoom); ctx.translate(-lx, -ly);
    // draw the hovered panel only, zoomed
    if (st.lensPanel === 1) {
      ctx.save(); ctx.translate(PANEL_W + GAP, 0);
      drawPanelsInto(ctx, st, ts);
      ctx.restore();
    } else {
      drawPanelsInto(ctx, st, ts);
    }
    ctx.restore();
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(lx, ly, R, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx + R * 0.72, ly + R * 0.72);
    ctx.lineTo(lx + R * 1.25, ly + R * 1.25);
    ctx.stroke();
    // crosshair
    ctx.strokeStyle = 'rgba(255,80,80,0.85)'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(lx - 9, ly); ctx.lineTo(lx - 3, ly);
    ctx.moveTo(lx + 3, ly); ctx.lineTo(lx + 9, ly);
    ctx.moveTo(lx, ly - 9); ctx.lineTo(lx, ly - 3);
    ctx.moveTo(lx, ly + 3); ctx.lineTo(lx, ly + 9);
    ctx.stroke();
  }

  updateHud(ui, st, game.remaining());
  requestAnimationFrame(frame);
}

function drawPanelsInto(c, st, ts) {
  // draw just the relevant panel content (backdrop + parts) inside the lens clip.
  const parts = st.lensPanel === 1 ? st.rightParts : st.scene.parts;
  // backdrop is complex; reuse drawPanels but only the matching half is visible via clip+offset:
  drawPanels(c, st.scene, st.scene.parts, st.rightParts, ts);
  void parts;
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const shotLevel = parseInt(params.get('level') || '0', 10) || 0;

function seedForShots() {
  // deterministic preview: start scene, pre-find some differences for cover shot
  game.startRun();
  const st = game.state;
  if (shot) {
    if (shotLevel > 0) { game.state.timeLeft = 999; /* keep playing */ }
    // pre-find first differences without scoring noise via direct state use:
    const ids = [...st.hits.keys()];
    const want = shot === 'play' ? 3 : shot === 'end' ? ids.length : 0;
    for (let i = 0; i < want && i < ids.length; i++) {
      const h = st.hits.get(ids[i]);
      // click through engine to keep foundLog consistent
      game.clickAt(0, h.x, h.y);
    }
    if (shot === 'end') {
      // last click triggers level-clear overlay; fine for the end screenshot
    }
    void shotLevel;
  }
  updateHud(ui, game.state, game.remaining());
}

// Start screen overlay (click Play) — hidden in shot mode so screenshots
// show live gameplay immediately.
if (shot) {
  seedForShots();
  if (shot === 'start') {
    // ensure no overlay, HUD zeroed, playing
  }
  hideOverlay(ui);
} else {
  showOverlay(ui, {
    title: '🌙 Night Market — Spot the Difference',
    body: `<p>Ten seconds ago the market was perfect. Now forty-one little things are quietly wrong.</p>
      <p>Click a difference in <b>either</b> picture. Wrong clicks cost 5 seconds. Chain finds for streak bonuses, spend points on layered hints, and steer the lens with arrow keys + <b>Space</b>.</p>
      <p><b>3 scenes</b> · Lantern Market → Harbor Pier → Apothecary Lane · 12–14 differences each</p>`,
    primary: 'Enter the market',
  });
  ui.ovBtn.addEventListener('click', () => { hideOverlay(ui); game.startRun(); }, { once: true });
  // also allow starting from the pause-style secondary path harmlessly
}

requestAnimationFrame(frame);
void SCENES;
