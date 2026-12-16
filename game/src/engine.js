// engine.js — game state: scenes, timer, scoring with combo, hint ladder,
// wrong-click penalties, lens (magnifier) position, win/lose transitions.
// Pure logic handed to render/input/ui; no DOM here except none.
import { SCENES, buildRightPanel, diffHit, PANEL_W, PANEL_H } from './scenes.js';

export const HINT_COSTS = [15, 30, 60]; // zone -> quadrant -> tight ring
export const WRONG_PENALTY_SEC = 5;
export const BASE_POINTS = 100;

export const LEVEL_TIME = [180, 200, 220];
export const LEVEL_PAR = [120, 140, 160];

export function createGame(onEvent) {
  const emit = onEvent || (() => {});
  const state = {
    sceneIdx: 0,
    scene: SCENES[0],
    rightParts: [],
    hits: new Map(),
    found: new Set(),
    foundLog: [], // {id,label,type,at,points}
    score: 0,
    streak: 0,
    bestStreak: 0,
    comboEndsAt: 0,
    timeLeft: LEVEL_TIME[0],
    elapsed: 0,
    playing: false,
    paused: false,
    over: false,
    won: false,
    hintsLeft: 3,
    hintCostTotal: 0,
    wrongClicks: 0,
    missFlash: null, // {x,y,until,panel}
    findFlash: null, // {id,until}
    hintPulse: null, // {id,level,until}
    lens: { x: PANEL_W / 2, y: PANEL_H / 2, active: false },
    lensPanel: 0,
    slowUntil: 0, // anti-spam after 3 misses in a row
    missRun: 0,
    stars: 0,
    bestScore: Number(localStorage.getItem('nightMarketBest') || 0),
  };

  function loadScene(i) {
    state.sceneIdx = i;
    state.scene = SCENES[i];
    state.rightParts = buildRightPanel(state.scene);
    state.hits = new Map(state.scene.diffs.map((d) => [d.id, diffHit(state.scene, d)]));
    state.found = new Set();
    state.foundLog = [];
    state.streak = 0;
    state.timeLeft = LEVEL_TIME[i];
    state.elapsed = 0;
    state.hintPulse = null;
    state.missFlash = null;
    state.findFlash = null;
    state.slowUntil = 0;
    state.missRun = 0;
  }

  function startRun() {
    state.score = 0;
    state.hintsLeft = 3;
    state.hintCostTotal = 0;
    state.wrongClicks = 0;
    state.bestStreak = 0;
    state.over = false;
    state.won = false;
    state.playing = true;
    state.paused = false;
    loadScene(0);
    emit('scene-start', state);
  }

  function foundCount() { return state.found.size; }
  function remaining() { return state.scene.diffs.length - state.found.size; }

  function clickAt(panel, x, y) {
    if (!state.playing || state.paused || state.over) return;
    const now = performance.now();
    if (now < state.slowUntil) { emit('slowdown', state); return; }
    // find nearest unfound difference within its hit radius
    let best = null;
    for (const d of state.scene.diffs) {
      if (state.found.has(d.id)) continue;
      const h = state.hits.get(d.id);
      const dist = Math.hypot(h.x - x, h.y - y);
      if (dist <= h.r && (!best || dist < best.dist)) best = { d, h, dist };
    }
    if (best) {
      state.found.add(best.d.id);
      state.missRun = 0;
      state.streak++;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.comboEndsAt = now + 8000;
      const streakBonus = state.streak >= 2 ? (state.streak - 1) * 25 : 0;
      const timeBonus = Math.round(Math.max(0, state.timeLeft) * 0.5);
      const pts = BASE_POINTS + streakBonus + timeBonus;
      state.score += pts;
      state.foundLog.push({ id: best.d.id, label: best.d.label, type: best.d.type, at: Math.round(state.elapsed), points: pts });
      state.findFlash = { id: best.d.id, until: now + 650 };
      state.hintPulse = null;
      emit('found', { ...state, lastFound: best.d, points: pts });
      if (remaining() === 0) levelComplete(now);
    } else {
      state.wrongClicks++;
      state.missRun++;
      state.streak = 0;
      state.timeLeft = Math.max(0, state.timeLeft - WRONG_PENALTY_SEC);
      state.missFlash = { x, y, until: now + 550, panel };
      if (state.missRun >= 3) {
        state.slowUntil = now + 1600;
        state.missRun = 0;
        emit('slowdown', state);
      }
      emit('miss', state);
      if (state.timeLeft <= 0) timeUp();
    }
  }

  function levelComplete(now) {
    const par = LEVEL_PAR[state.sceneIdx];
    const underPar = state.elapsed <= par;
    const timeBonus = Math.round(Math.max(0, state.timeLeft));
    state.score += timeBonus;
    state.stars = underPar ? 3 : state.timeLeft > LEVEL_TIME[state.sceneIdx] * 0.3 ? 2 : 1;
    void now;
    if (state.sceneIdx >= SCENES.length - 1) {
      state.won = true;
      state.over = true;
      state.playing = false;
      if (state.score > state.bestScore) {
        state.bestScore = state.score;
        localStorage.setItem('nightMarketBest', String(state.bestScore));
      }
      emit('game-won', state);
    } else {
      emit('level-clear', { ...state, underPar, timeBonus });
    }
  }

  function nextScene() {
    if (state.sceneIdx < SCENES.length - 1) {
      loadScene(state.sceneIdx + 1);
      state.playing = true;
      state.paused = false;
      emit('scene-start', state);
    }
  }

  function timeUp() {
    state.over = true;
    state.playing = false;
    emit('time-up', state);
  }

  function useHint() {
    if (!state.playing || state.paused || state.over || state.hintsLeft <= 0) return null;
    const missing = state.scene.diffs.filter((d) => !state.found.has(d.id));
    if (!missing.length) return null;
    const pick = missing[Math.floor(Math.random() * missing.length)];
    const level = state.hintPulse && state.hintPulse.id === pick.id ? Math.min(3, state.hintPulse.level + 1) : 1;
    const cost = HINT_COSTS[level - 1];
    state.score = Math.max(0, state.score - cost);
    state.hintCostTotal += cost;
    if (level === 3) state.hintsLeft--;
    state.hintPulse = { id: pick.id, level, until: performance.now() + 6000 };
    emit('hint', { ...state, hintId: pick.id, hintLevel: level, cost });
    return state.hintPulse;
  }

  function earnHint() {
    // +1 hint every 3 scenes cleared without using one is too fiddly; simple:
    // completing a scene under par earns a hint back (max 5).
    if (state.hintsLeft < 5) state.hintsLeft++;
  }

  function togglePause() {
    if (!state.playing || state.over) return state.paused;
    state.paused = !state.paused;
    emit(state.paused ? 'pause' : 'resume', state);
    return state.paused;
  }

  function tick(dtSec) {
    if (!state.playing || state.paused || state.over) return;
    state.elapsed += dtSec;
    state.timeLeft -= dtSec;
    const now = performance.now();
    if (state.streak > 0 && now > state.comboEndsAt) state.streak = 0;
    if (state.hintPulse && now > state.hintPulse.until) state.hintPulse = null;
    if (state.timeLeft <= 0) { state.timeLeft = 0; timeUp(); }
  }

  function setLens(panel, x, y) {
    state.lensPanel = panel;
    state.lens = { x, y, active: true };
  }
  function clearLens() { state.lens.active = false; }

  loadScene(0);
  return {
    state, startRun, clickAt, useHint, earnHint, togglePause, tick,
    nextScene, setLens, clearLens, remaining, foundCount,
  };
}
