import { WORD_SET, WORDS, LETTER_VALUES } from './words.js';
import { mulberry32, shuffleInPlace } from './random.js';

export const ROUND_SECONDS = 75;
export const RACK_SIZE = 7;
export const LEVEL_EVERY = 150;
export const LEVEL_BONUS_SECONDS = 10;
export const NEW_RACK_COST = 15;
export const MIN_WORD = 3;

const FILLER_LETTERS = 'aaaaaabbccddeeeeeeffgghiiiijkllmmnnooooppqrrrssssttttuuvvwwxyyz';
const SEED_WORDS = WORDS.filter((w) => w.length >= 4 && w.length <= 6);

export function letterScore(ch) {
  return LETTER_VALUES[ch] || 1;
}

export function wordScore(word) {
  let total = 0;
  for (const ch of word) total += letterScore(ch);
  return total + Math.max(0, word.length - 3) * 3;
}

export function comboMultiplier(streak) {
  return 1 + Math.min(streak, 8) * 0.25;
}

function randomLetter(rng) {
  return FILLER_LETTERS[Math.floor(rng() * FILLER_LETTERS.length)];
}

function dealRack(state) {
  const rng = state.rng;
  const seedWord = SEED_WORDS[Math.floor(rng() * SEED_WORDS.length)];
  const pivot = seedWord[Math.floor(rng() * seedWord.length)];
  const tiles = seedWord.split('').map((ch, i) => ({ ch, id: i }));
  let nextId = seedWord.length;
  while (tiles.length < RACK_SIZE) {
    tiles.push({ ch: randomLetter(rng), id: nextId });
    nextId += 1;
  }
  shuffleInPlace(tiles, rng);
  return { tiles, pivot, seedWord };
}

export function createGame(seed) {
  const state = {
    seed,
    rng: mulberry32(seed),
    score: 0,
    streak: 0,
    bestStreak: 0,
    level: 1,
    timeLeft: ROUND_SECONDS,
    over: false,
    started: false,
    played: [],
    used: new Set(),
    bestWord: null,
    typed: [],
    feedback: '',
    feedbackKind: '',
  };
  state.rack = dealRack(state);
  return state;
}

export function currentWord(state) {
  return state.typed.map((i) => state.rack.tiles[i].ch).join('');
}

export function typeTile(state, tileIndex) {
  if (state.over || state.typed.includes(tileIndex)) return false;
  state.typed.push(tileIndex);
  return true;
}

export function untypeTile(state, tileIndex) {
  const at = state.typed.indexOf(tileIndex);
  if (at !== -1) state.typed.splice(at, 1);
}

export function untypeLast(state) {
  state.typed.pop();
}

export function clearTyped(state) {
  state.typed = [];
}

function fail(state, message) {
  state.feedback = message;
  state.feedbackKind = 'bad';
  state.streak = 0;
  return { ok: false, message };
}

export function submitWord(state) {
  const word = currentWord(state);
  if (word.length < MIN_WORD) return fail(state, 'Too short — words need 3 letters or more.');
  if (!word.includes(state.rack.pivot)) return fail(state, 'Every word must hold the ★ letter.');
  if (state.used.has(word)) return fail(state, 'Already played — find a fresh word.');
  if (!WORD_SET.has(word)) return fail(state, 'Not in the dictionary — try another.');
  const mult = comboMultiplier(state.streak);
  const points = Math.round(wordScore(word) * mult);
  state.score += points;
  state.streak += 1;
  if (state.streak > state.bestStreak) state.bestStreak = state.streak;
  state.played.unshift({ word, points });
  state.used.add(word);
  if (!state.bestWord || points > state.bestWord.points) state.bestWord = { word, points };
  state.typed = [];
  state.feedback = `+${points} — ${word.toUpperCase()}${mult > 1 ? `  ×${mult.toFixed(2).replace(/0$/, '')}` : ''}`;
  state.feedbackKind = 'good';
  while (state.score >= state.level * LEVEL_EVERY) {
    state.level += 1;
    state.timeLeft += LEVEL_BONUS_SECONDS;
    state.rack = dealRack(state);
    state.feedback += `  Level ${state.level}! +${LEVEL_BONUS_SECONDS}s, fresh rack.`;
  }
  return { ok: true, word, points };
}

export function shuffleRack(state) {
  clearTyped(state);
  shuffleInPlace(state.rack.tiles, state.rng);
}

export function buyNewRack(state) {
  if (state.score < NEW_RACK_COST) {
    state.feedback = `Fresh letters cost ${NEW_RACK_COST} points — keep playing.`;
    state.feedbackKind = 'bad';
    return false;
  }
  state.score -= NEW_RACK_COST;
  state.rack = dealRack(state);
  clearTyped(state);
  state.feedback = `Fresh letters — ${NEW_RACK_COST} points.`;
  state.feedbackKind = '';
  return true;
}

export function tick(state, dt) {
  if (state.over || !state.started) return;
  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.over = true;
  }
}

export function levelProgress(state) {
  const into = state.score - (state.level - 1) * LEVEL_EVERY;
  return { into, need: LEVEL_EVERY };
}

function formable(word, tiles) {
  const counts = new Map();
  for (const t of tiles) counts.set(t.ch, (counts.get(t.ch) || 0) + 1);
  for (const ch of word) {
    const left = counts.get(ch) || 0;
    if (left === 0) return false;
    counts.set(ch, left - 1);
  }
  return true;
}

export function findWords(state, limit) {
  const found = [];
  for (const word of WORDS) {
    if (word.length < MIN_WORD) continue;
    if (!word.includes(state.rack.pivot)) continue;
    if (state.used.has(word)) continue;
    if (!formable(word, state.rack.tiles)) continue;
    found.push({ word, points: wordScore(word) });
  }
  found.sort((a, b) => b.points - a.points);
  return found.slice(0, limit);
}

export function typeWord(state, word) {
  for (const ch of word) {
    const tileIndex = state.rack.tiles.findIndex((t, i) => t.ch === ch && !state.typed.includes(i));
    if (tileIndex === -1) return false;
    state.typed.push(tileIndex);
  }
  return true;
}
