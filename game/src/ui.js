// ui.js — DOM HUD: score/streak/timer/scene counters, message line, found
// checklist, hint button, overlays (start, pause, level-clear, game over,
// win) and score breakdown. No canvas work here.
import { HINT_COSTS } from './engine.js';

const $ = (id) => document.getElementById(id);

export function buildUi() {
  const el = {
    scene: $('sceneName'), left: $('leftCount'), score: $('score'),
    streak: $('streak'), timer: $('timer'), hints: $('hintsLeft'),
    msg: $('message'), checkList: $('checklist'),
    hintBtn: $('hintBtn'), pauseBtn: $('pauseBtn'), soundBtn: $('soundBtn'),
    musicBtn: $('musicBtn'), lensBtn: $('lensBtn'), restartBtn: $('restartBtn'),
    overlay: $('overlay'), ovTitle: $('ovTitle'), ovBody: $('ovBody'),
    ovBtn: $('ovBtn'), ovBtn2: $('ovBtn2'),
    comboBar: $('comboBar'),
  };
  return el;
}

export function updateHud(el, state, remaining) {
  el.scene.textContent = `${state.sceneIdx + 1} · ${state.scene.name}`;
  el.left.textContent = String(remaining);
  el.score.textContent = String(state.score);
  el.streak.textContent = state.streak > 0 ? `×${state.streak}` : '—';
  const t = Math.max(0, Math.ceil(state.timeLeft));
  el.timer.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  el.timer.style.color = t <= 15 ? '#ff6b6b' : '';
  el.hints.textContent = String(state.hintsLeft);
  el.hintBtn.disabled = state.hintsLeft <= 0 || state.paused || state.over;
  const nextCost = state.hintPulse ? HINT_COSTS[Math.min(2, state.hintPulse.level)] : HINT_COSTS[0];
  el.hintBtn.querySelector('.hint-cost').textContent = state.hintPulse && state.hintPulse.level >= 3
    ? 'best hint' : `-${nextCost} pts`;
  // combo timer bar
  const now = performance.now();
  const frac = state.streak > 0 ? Math.max(0, (state.comboEndsAt - now) / 8000) : 0;
  el.comboBar.style.width = `${Math.round(frac * 100)}%`;
  el.comboBar.style.opacity = state.streak > 0 ? '1' : '0';
  // checklist of found differences (narrated finds)
  el.checkList.innerHTML = state.foundLog
    .map((f) => `<li><span class="chk-kind">${iconFor(f.type)}</span> ${escapeHtml(f.label)} <span class="chk-pts">+${f.points}</span></li>`)
    .join('');
}

function iconFor(type) {
  return { color: '🎨', remove: '👻', add: '✨', move: '↔', bigger: '🔍', flip: '🔄' }[type] || '•';
}
function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function setMessage(el, text, kind = '') {
  el.msg.textContent = text;
  el.msg.className = `message ${kind}`;
}

export function showOverlay(el, { title, body, primary, secondary, showPrimary = true }) {
  el.ovTitle.textContent = title;
  el.ovBody.innerHTML = body;
  el.ovBtn.textContent = primary || '';
  el.ovBtn.style.display = showPrimary ? '' : 'none';
  el.ovBtn2.textContent = secondary || '';
  el.ovBtn2.style.display = secondary ? '' : 'none';
  el.overlay.style.display = 'flex';
}
export function hideOverlay(el) { el.overlay.style.display = 'none'; }

export function scoreBreakdown(state) {
  const lines = state.foundLog.map(
    (f) => `<div class="bd-row"><span>${iconFor(f.type)} ${escapeHtml(f.label)}</span><span class="bd-pts">+${f.points}</span></div>`,
  ).join('');
  const byType = {};
  for (const f of state.foundLog) byType[f.type] = (byType[f.type] || 0) + 1;
  const typeLine = Object.entries(byType).map(([k, v]) => `${k} ×${v}`).join(' · ');
  return `
    <div class="bd">${lines || '<div class="bd-row">no differences found</div>'}</div>
    <p class="bd-sum">Found by type: ${typeLine || '—'}<br>
    Wrong clicks: ${state.wrongClicks} (−${state.wrongClicks * 5}s) · Hints spent: ${state.hintCostTotal} pts<br>
    Best streak ×${Math.max(1, state.bestStreak)} · Score <b>${state.score}</b></p>`;
}
