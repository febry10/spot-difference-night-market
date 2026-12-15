// main.js — game state machine and loop for "Cari Bedanya: Pasar Malam".
// One job: own the rules (timer, score, hints, level flow) and wire input +
// renderer + audio together. Drawing lives in render.js, art in scenes.js,
// differences in differences.js.
//
// Screenshot staging (real renders of this code, via URL params):
//   ?shot=title              title screen
//   ?shot=start&level=1      level 1, nothing found yet
//   ?shot=mid&level=2&found=4  level 2 with 4 differences already marked
//   ?shot=complete&level=1   level-complete overlay
//   ?shot=win                win screen
// In staged mode the timer is frozen so the shot is deterministic.

import { CANVAS_H, CANVAS_W, LEVELS, PANEL_A, PANEL_B, PANEL_H, PANEL_W, SCORE } from './config.js';
import { DIFFS } from './differences.js';
import { Input } from './input.js';
import { Renderer } from './render.js';
import { SoundFX } from './audio.js';

const params = new URLSearchParams(location.search);

class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new Renderer(canvas);
    this.audio = new SoundFX();
    this.input = new Input(canvas, {
      onTap: (x, y) => this.tap(x, y),
      onKey: (k) => this.key(k),
      onMove: (x, y) => this.renderer.setHover(x, y),
    });
    this.screen = 'title';
    this.level = 0;
    this.found = new Set();
    this.foundTimes = new Map();
    this.score = 0;
    this.totalScore = 0;
    this.levelScore = 0;
    this.levelBonus = 0;
    this.timeLeft = LEVELS[0].time;
    this.hintsLeft = LEVELS[0].hints;
    this.hint = null;
    this.wrong = null;
    this.message = 'Klik perbedaan yang kamu temukan di gambar kanan!';
    this.muted = false;
    this.frozen = params.has('shot'); // staged screenshots: timer does not run
    this._lastTickSecond = -1;
    this._last = performance.now();
    this._stageFromParams();
    requestAnimationFrame((t) => this.loop(t));
  }

  // ------------------------------------------------------------ staging

  _stageFromParams() {
    const shot = params.get('shot');
    if (!shot) return;
    const level = Math.max(0, Math.min(2, (parseInt(params.get('level') || '1', 10) || 1) - 1));
    if (shot === 'title') {
      this.screen = 'title';
      return;
    }
    this.startLevel(level);
    if (shot === 'start') {
      this.timeLeft = LEVELS[level].time - 12; // a few seconds in, feels live
      return;
    }
    if (shot === 'mid') {
      const n = Math.max(0, Math.min(DIFFS[level].length - 1, parseInt(params.get('found') || '3', 10) || 3));
      const now = performance.now();
      DIFFS[level].slice(0, n).forEach((d, i) => {
        this.found.add(d.id);
        this.foundTimes.set(d.id, now - (n - i) * 400); // staggered pop, oldest first
      });
      this.score = n * SCORE.find;
      this.timeLeft = LEVELS[level].time - 47;
      this.message = `Ketemu! ${DIFFS[level][n - 1].label} (+${SCORE.find})`;
      return;
    }
    if (shot === 'complete') {
      DIFFS[level].forEach((d) => {
        this.found.add(d.id);
        this.foundTimes.set(d.id, performance.now() - 1000);
      });
      this.score = DIFFS[level].length * SCORE.find;
      this.timeLeft = 64;
      this._finishLevel();
      return;
    }
    if (shot === 'win') {
      // Win screen over level 3 with every difference found, as in real play.
      DIFFS[level].forEach((d) => {
        this.found.add(d.id);
        this.foundTimes.set(d.id, performance.now() - 1000);
      });
      this.score = DIFFS[level].length * SCORE.find;
      this.totalScore = 3450;
      this.screen = 'win';
    }
  }

  // ------------------------------------------------------------ flow

  startLevel(n) {
    this.level = n;
    this.found = new Set();
    this.foundTimes = new Map();
    this.score = 0;
    this.levelScore = 0;
    this.levelBonus = 0;
    this.timeLeft = LEVELS[n].time;
    this.hintsLeft = LEVELS[n].hints;
    this.hint = null;
    this.wrong = null;
    this.message = `Level ${n + 1}: ${LEVELS[n].name} — temukan ${DIFFS[n].length} perbedaan!`;
    this.screen = 'playing';
    this.renderer.prerender(n);
  }

  _finishLevel() {
    this.levelBonus = Math.ceil(this.timeLeft) * SCORE.timeBonusPerSecond;
    this.levelScore = this.score + this.levelBonus;
    this.totalScore += this.levelScore;
    this.screen = 'complete';
    this.audio.fanfare();
  }

  _nextAfterComplete() {
    if (this.level < 2) this.startLevel(this.level + 1);
    else this.screen = 'win';
  }

  // ------------------------------------------------------------ input

  tap(x, y) {
    this.audio.ensure();
    // Buttons first (last drawn = topmost).
    const btns = this.renderer.buttons;
    for (let i = btns.length - 1; i >= 0; i--) {
      const b = btns[i];
      if (b.disabled) continue;
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        this._press(b.id);
        return;
      }
    }
    if (this.screen === 'title') {
      this.audio.click();
      this.startLevel(0);
      return;
    }
    if (this.screen === 'complete') {
      this._nextAfterComplete();
      return;
    }
    if (this.screen === 'win') {
      this.totalScore = 0;
      this.startLevel(0);
      return;
    }
    if (this.screen === 'timeout') {
      this.startLevel(this.level);
      return;
    }
    if (this.screen !== 'playing') return;
    this._tapPanel(x, y);
  }

  _press(id) {
    this.audio.ensure();
    this.audio.click();
    if (id === 'start') this.startLevel(0);
    else if (id === 'hint') this._useHint();
    else if (id === 'restart') this.startLevel(this.level);
    else if (id === 'mute') this.muted = this.audio.toggleMute();
    else if (id === 'menu') this.screen = 'title';
    else if (id === 'next') this._nextAfterComplete();
    else if (id === 'again') {
      this.totalScore = 0;
      this.startLevel(0);
    } else if (id === 'retry') this.startLevel(this.level);
  }

  key(k) {
    if (k === 'h' || k === 'H') {
      if (this.screen === 'playing') this._useHint();
    } else if (k === 'r' || k === 'R') {
      if (this.screen === 'playing' || this.screen === 'timeout') this.startLevel(this.level);
    } else if (k === 'm' || k === 'M') {
      this.muted = this.audio.toggleMute();
    }
  }

  _tapPanel(x, y) {
    // Which panel was tapped? Only the right panel (B) counts as a find;
    // tapping the left panel marks the same spot on the right — classic
    // spot-the-difference lets you click either side, so accept both.
    let px = null;
    let py = null;
    for (const pos of [PANEL_A, PANEL_B]) {
      if (x >= pos.x && x <= pos.x + PANEL_W && y >= pos.y && y <= pos.y + PANEL_H) {
        px = x - pos.x;
        py = y - pos.y;
        break;
      }
    }
    if (px === null) return; // tapped outside the pictures
    const now = performance.now();
    for (const d of DIFFS[this.level]) {
      if (this.found.has(d.id)) continue;
      const dx = px - d.x;
      const dy = py - d.y;
      if (dx * dx + dy * dy <= d.r * d.r) {
        this.found.add(d.id);
        this.foundTimes.set(d.id, now);
        this.score += SCORE.find;
        this.audio.found();
        this.message = `Ketemu! ${d.label} (+${SCORE.find})`;
        if (this.found.size === DIFFS[this.level].length) this._finishLevel();
        return;
      }
    }
    // wrong spot
    this.wrong = { x, y, at: now, until: now + 700 };
    this.score = Math.max(0, this.score + SCORE.wrong);
    this.timeLeft = Math.max(0, this.timeLeft - SCORE.wrongTimePenalty);
    this.audio.wrong();
    this.message = `Bukan itu — bukan perbedaan. (−${SCORE.wrongTimePenalty} detik, ${SCORE.wrong} poin)`;
  }

  _useHint() {
    if (this.hintsLeft <= 0 || this.screen !== 'playing') return;
    const remaining = DIFFS[this.level].filter((d) => !this.found.has(d.id));
    if (remaining.length === 0) return;
    const diff = remaining[Math.floor(Math.random() * remaining.length)];
    this.hintsLeft -= 1;
    this.score = Math.max(0, this.score + SCORE.hint);
    this.hint = { diff, until: performance.now() + 2600 };
    this.audio.hint();
    this.message = `Hint: perhatikan baik-baik lingkaran kuning itu! (${SCORE.hint} poin)`;
  }

  // ------------------------------------------------------------ loop

  loop(t) {
    const dt = Math.min(0.1, (t - this._last) / 1000);
    this._last = t;
    if (this.screen === 'playing' && !this.frozen) {
      this.timeLeft -= dt;
      const whole = Math.ceil(this.timeLeft);
      if (whole <= 30 && whole !== this._lastTickSecond && whole > 0) {
        this._lastTickSecond = whole;
        this.audio.tick();
      }
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.screen = 'timeout';
        this.audio.wrong();
      }
    }
    this.renderer.draw(this._state(), t);
    requestAnimationFrame((n) => this.loop(n));
  }

  _state() {
    return {
      screen: this.screen,
      level: this.level,
      found: this.found,
      foundTimes: this.foundTimes,
      score: this.score,
      totalScore: this.totalScore,
      levelScore: this.levelScore,
      levelBonus: this.levelBonus,
      timeLeft: Math.max(0, this.timeLeft),
      hintsLeft: this.hintsLeft,
      hint: this.hint,
      wrong: this.wrong,
      message: this.message,
      muted: this.muted,
      cursor: this.input.cursor,
    };
  }
}

const canvas = document.getElementById('game');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const game = new Game(canvas);

// Test hook for automated play-testing (headless Chrome via CDP). Not part of play.
window.__game = {
  state: () => ({
    screen: game.screen,
    level: game.level,
    found: [...game.found],
    score: game.score,
    totalScore: game.totalScore,
    timeLeft: game.timeLeft,
    hintsLeft: game.hintsLeft,
  }),
  tap: (x, y) => game.tap(x, y),
  key: (k) => game.key(k),
  startLevel: (n) => game.startLevel(n),
};
