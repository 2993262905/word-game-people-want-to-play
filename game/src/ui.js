import { NEW_RACK_COST, ROUND_SECONDS, currentWord, levelProgress } from './game.js';

const app = document.getElementById('app');
const statusEl = document.getElementById('status');

export function bestScore() {
  return Number(localStorage.getItem('pivot-best') || 0);
}

export function saveBest(score) {
  if (score > bestScore()) localStorage.setItem('pivot-best', String(score));
}

function esc(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function headerHtml(score, best, level, timeLeft) {
  const pct = Math.max(0, Math.min(100, (timeLeft / ROUND_SECONDS) * 100));
  const low = timeLeft <= 10 ? ' low' : '';
  return `
  <header class="hud">
    <div class="brand">PIVOT<span class="star">★</span></div>
    <div class="hud-stats">
      <div class="stat"><span class="label">SCORE</span><span class="value">${score}</span></div>
      <div class="stat"><span class="label">BEST</span><span class="value">${best}</span></div>
      <div class="stat"><span class="label">LEVEL</span><span class="value">${level}</span></div>
    </div>
    <div class="timer${low}">
      <div class="timer-fill" style="width:${pct}%"></div>
      <span class="timer-text">${Math.ceil(timeLeft)}s</span>
    </div>
  </header>`;
}

function rackHtml(state) {
  const tiles = state.rack.tiles.map((tile, i) => {
    const used = state.typed.includes(i);
    const pivot = tile.ch === state.rack.pivot;
    return `<button class="tile${pivot ? ' pivot' : ''}${used ? ' used' : ''}" data-tile="${i}" aria-label="letter ${tile.ch.toUpperCase()}${pivot ? ', pivot letter' : ''}">
      <span class="tile-letter">${tile.ch.toUpperCase()}</span>
      <span class="tile-points">${tilePoints(tile.ch)}</span>
      ${pivot ? '<span class="tile-star">★</span>' : ''}
    </button>`;
  }).join('');
  return `<div class="rack" role="group" aria-label="letter rack">${tiles}</div>`;
}

function tilePoints(ch) {
  const values = { a: 1, b: 3, c: 3, d: 2, e: 1, f: 4, g: 2, h: 4, i: 1, j: 8, k: 5, l: 1, m: 3, n: 1, o: 1, p: 3, q: 10, r: 1, s: 1, t: 1, u: 1, v: 4, w: 4, x: 8, y: 4, z: 10 };
  return values[ch] || 1;
}

function playedHtml(state) {
  if (state.played.length === 0) return '<p class="played-empty">No words yet — bank your first word to start a chain.</p>';
  const chips = state.played.slice(0, 8).map((p) => `<span class="chip">${p.word.toUpperCase()} <b>+${p.points}</b></span>`).join('');
  return `<div class="chips">${chips}</div>`;
}

export function renderTitle(best, onPlay) {
  app.innerHTML = `
  <div class="screen title-screen">
    <div class="title-kicker">A WORD GAME PEOPLE WANT TO PLAY</div>
    <h1 class="title">PIVOT<span class="star">★</span></h1>
    <p class="tagline">Every word you play must hold the <span class="gold">★ pivot letter</span>.</p>
    <div class="rules">
      <div class="rule"><span class="rule-num">1</span><p><b>Spell words from your 7 tiles.</b> Tap tiles or type — 3 letters or more, any real word.</p></div>
      <div class="rule"><span class="rule-num">2</span><p><b>Every word must contain the ★ letter.</b> No star, no points — that one rule changes everything.</p></div>
      <div class="rule"><span class="rule-num">3</span><p><b>Long words and rare letters pay more.</b> Chain words without a miss and your multiplier climbs to ×3.</p></div>
      <div class="rule"><span class="rule-num">4</span><p><b>150 points levels you up:</b> +10 seconds and a fresh rack with a new ★ letter. 75 seconds on the clock — how far can you climb?</p></div>
    </div>
    <p class="controls-line">Type or tap tiles &nbsp;·&nbsp; Enter banks a word &nbsp;·&nbsp; Backspace undoes &nbsp;·&nbsp; Esc clears</p>
    <button class="big-button" id="play-button">▶&nbsp; PLAY — 75 SECONDS</button>
    <p class="best-line">Best score: <b>${best > 0 ? best : '—'}</b></p>
  </div>`;
  document.getElementById('play-button').addEventListener('click', onPlay);
  statusEl.textContent = 'PIVOT. A word game. Every word must hold the star letter.';
}

export function renderGame(state, best, handlers) {
  const word = currentWord(state);
  const progress = levelProgress(state);
  const streakText = state.streak >= 2 ? `CHAIN ×${(1 + Math.min(state.streak, 8) * 0.25).toFixed(2).replace(/0$/, '')} — ${state.streak} in a row` : 'Bank a word to start a chain';
  app.innerHTML = `
  <div class="screen play-screen">
    ${headerHtml(state.score, best, state.level, state.timeLeft)}
    <p class="pivot-rule">Every word must hold the <span class="gold">★ ${state.rack.pivot.toUpperCase()}</span> &nbsp;·&nbsp; ${streakText}</p>
    <div class="word-line${state.feedbackKind === 'bad' ? ' shake' : ''}">
      <span class="word-display">${word ? esc(word.toUpperCase()) : '<span class="placeholder">TYPE A WORD…</span>'}</span>
    </div>
    <p class="feedback ${state.feedbackKind}">${state.feedback ? esc(state.feedback) : '&nbsp;'}</p>
    ${rackHtml(state)}
    <div class="actions">
      <button class="action" id="btn-shuffle">↻ Shuffle</button>
      <button class="action" id="btn-newrack">✦ Fresh letters −${NEW_RACK_COST}</button>
      <button class="action" id="btn-clear">✕ Clear</button>
      <button class="action primary" id="btn-bank">✓ Bank word ⏎</button>
    </div>
    <div class="played">
      <div class="played-head"><span>WORDS BANKED — ${state.played.length}</span><span>LEVEL ${state.level} · ${progress.into}/${progress.need} TO NEXT LEVEL</span></div>
      ${playedHtml(state)}
    </div>
    <p class="foot">PIVOT — every word must hold the ★ · 75-second blitz · dictionary of 4,500 common words</p>
  </div>`;
  if (!handlers) return;
  app.querySelectorAll('[data-tile]').forEach((el) => {
    el.addEventListener('click', () => handlers.onTile(Number(el.dataset.tile)));
  });
  document.getElementById('btn-shuffle').addEventListener('click', handlers.onShuffle);
  document.getElementById('btn-newrack').addEventListener('click', handlers.onNewRack);
  document.getElementById('btn-clear').addEventListener('click', handlers.onClear);
  document.getElementById('btn-bank').addEventListener('click', handlers.onBank);
  statusEl.textContent = `Score ${state.score}, ${Math.ceil(state.timeLeft)} seconds left, pivot letter ${state.rack.pivot.toUpperCase()}.`;
}

export function renderOver(state, best, onAgain) {
  saveBest(state.score);
  const finalBest = Math.max(best, state.score);
  const isRecord = state.score > 0 && state.score >= finalBest;
  const words = state.played.slice().reverse().map((p) => `<span class="chip">${p.word.toUpperCase()} <b>+${p.points}</b></span>`).join('');
  app.innerHTML = `
  <div class="screen over-screen">
    <div class="title-kicker">TIME UP</div>
    <h1 class="title small">GAME OVER</h1>
    ${isRecord ? '<p class="record">★ NEW BEST SCORE ★</p>' : ''}
    <div class="final-score">${state.score}</div>
    <p class="final-label">POINTS &nbsp;·&nbsp; BEST ${finalBest}</p>
    <div class="stats-grid">
      <div class="stat-box"><span class="stat-num">${state.played.length}</span><span class="stat-label">WORDS BANKED</span></div>
      <div class="stat-box"><span class="stat-num">${state.bestWord ? state.bestWord.word.toUpperCase() : '—'}</span><span class="stat-label">BEST WORD${state.bestWord ? ` · +${state.bestWord.points}` : ''}</span></div>
      <div class="stat-box"><span class="stat-num">${state.bestStreak}</span><span class="stat-label">LONGEST CHAIN</span></div>
      <div class="stat-box"><span class="stat-num">${state.level}</span><span class="stat-label">LEVEL REACHED</span></div>
    </div>
    <div class="played"><div class="played-head"><span>YOUR WORDS</span></div><div class="chips">${words || '<span class="played-empty">No words banked this round.</span>'}</div></div>
    <button class="big-button" id="again-button">↻&nbsp; PLAY AGAIN</button>
    <p class="best-line">Pivot letter this round was ★ ${state.rack.pivot.toUpperCase()} — a new rack waits next round.</p>
  </div>`;
  document.getElementById('again-button').addEventListener('click', onAgain);
  statusEl.textContent = `Game over. Final score ${state.score}, ${state.played.length} words banked.`;
}

export function updateTimer(state) {
  const fill = app.querySelector('.timer-fill');
  const text = app.querySelector('.timer-text');
  const timer = app.querySelector('.timer');
  if (!fill || !text) return;
  fill.style.width = `${Math.max(0, Math.min(100, (state.timeLeft / ROUND_SECONDS) * 100))}%`;
  text.textContent = `${Math.ceil(state.timeLeft)}s`;
  if (timer) timer.classList.toggle('low', state.timeLeft <= 10);
}
