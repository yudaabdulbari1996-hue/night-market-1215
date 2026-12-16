// Game state: scenes, scoring, combo, hints, timer, win/lose.

import { SCENES } from "./scenes.js";
import { buildVariant, zoneOf } from "./render.js";

export const SCORE = { find: 100, comboStep: 25, hintZone: -15, hintSub: -30, hintRing: -60, wrong: -40, timeBonusPerSec: 2 };

export class Game {
  constructor() { this.reset(); }
  reset() {
    this.levelIndex = 0;
    this.score = 0;
    this.found = new Set();
    this.wrong = 0;
    this.hintsUsed = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.startedAt = Date.now();
    this.levelStartedAt = Date.now();
    this.levelTimes = [];
    this.hintTier = null;
    this.hintTarget = null;
    this.finished = false;
  }
  scene() { return SCENES[this.levelIndex]; }
  diffs() { return this.scene().differences; }
  variantParts() { return buildVariant(this.scene(), this.diffs()); }
  baseParts() { return this.scene().parts; }
  remaining() { return this.diffs().length - this.found.size; }
  elapsed() { return Math.round((Date.now() - this.startedAt) / 1000); }

  partFor(diff) {
    if (diff.type === "added") return diff.part;
    return this.scene().parts.find((p) => p.id === diff.part);
  }
  hitTest(nx, ny) {
    for (const d of this.diffs()) {
      if (this.found.has(d.part)) continue;
      const part = this.partFor(d);
      const z = zoneOf(part);
      const dist = Math.hypot(nx - z.x, ny - z.y);
      if (dist <= z.r + 14) return d.part;
    }
    return null;
  }
  find(id) {
    if (this.found.has(id)) return null;
    this.found.add(id);
    this.combo += 1;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    const gained = SCORE.find + (this.combo - 1) * SCORE.comboStep;
    this.score += gained;
    this.hintTier = null; this.hintTarget = null;
    if (this.remaining() === 0) this.completeLevel();
    return gained;
  }
  miss() {
    this.wrong += 1;
    this.combo = 0;
    this.score = Math.max(0, this.score + SCORE.wrong);
    // A miss also clears any active hint ring so players re-hunt.
    this.hintTier = null;
    this.hintTarget = null;
    return SCORE.wrong;
  }
  completeLevel() {
    const secs = Math.round((Date.now() - this.levelStartedAt) / 1000);
    this.levelTimes.push(secs);
    const par = 90 + this.levelIndex * 30;
    const bonus = Math.max(0, (par - secs) * SCORE.timeBonusPerSec);
    this.score += bonus;
    this.lastBonus = bonus;
    if (this.levelIndex >= SCENES.length - 1) {
      this.finished = true;
    } else {
      this.levelIndex += 1;
      this.found = new Set();
      this.combo = 0;
      this.levelStartedAt = Date.now();
    }
  }
  buyHint() {
    const open = this.diffs().filter((d) => !this.found.has(d.part));
    if (!open.length) return null;
    const target = open[Math.floor(Math.random() * open.length)];
    this.hintTier = this.hintTier === "zone" ? "sub" : this.hintTier === "sub" ? "ring" : "zone";
    this.hintTarget = target.part;
    const cost = this.hintTier === "zone" ? SCORE.hintZone : this.hintTier === "sub" ? SCORE.hintSub : SCORE.hintRing;
    this.score = Math.max(0, this.score + cost);
    this.hintsUsed += 1;
    return { target, tier: this.hintTier, cost };
  }
  summary() {
    const byType = {};
    for (const d of this.diffs()) byType[d.type] = (byType[d.type] || 0) + 1;
    return {
      score: this.score, time: this.elapsed(), wrong: this.wrong,
      hints: this.hintsUsed, bestCombo: this.bestCombo,
      levelTimes: this.levelTimes.slice(), byType,
      totalFound: SCENES.reduce((n, s) => n + s.differences.length, 0),
    };
  }
}
