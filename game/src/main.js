import { createGame, tick, typeTile, untypeTile, untypeLast, clearTyped, submitWord, shuffleRack, buyNewRack } from './game.js';
import { bestScore, renderTitle, renderGame, renderOver, updateTimer } from './ui.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '7');

let state = null;
let timerId = null;

function stopTimer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

function startTimer() {
  stopTimer();
  timerId = setInterval(() => {
    if (!state || state.over) {
      stopTimer();
      return;
    }
    tick(state, 0.1);
    updateTimer(state);
    if (state.over) {
      stopTimer();
      renderOver(state, bestScore(), startGame);
    }
  }, 100);
}

function handlers() {
  return {
    onTile(i) {
      if (!state || state.over) return;
      if (state.typed.includes(i)) untypeTile(state, i);
      else typeTile(state, i);
      renderGame(state, bestScore(), handlers());
    },
    onShuffle() {
      if (!state || state.over) return;
      shuffleRack(state);
      renderGame(state, bestScore(), handlers());
    },
    onNewRack() {
      if (!state || state.over) return;
      buyNewRack(state);
      renderGame(state, bestScore(), handlers());
    },
    onClear() {
      if (!state || state.over) return;
      clearTyped(state);
      renderGame(state, bestScore(), handlers());
    },
    onBank() {
      if (!state || state.over) return;
      submitWord(state);
      renderGame(state, bestScore(), handlers());
    },
  };
}

function startGame() {
  state = createGame((Math.random() * 1000000000) | 0);
  state.started = true;
  renderGame(state, bestScore(), handlers());
  startTimer();
}

document.addEventListener('keydown', (event) => {
  if (shot) return;
  if (!state || state.over) {
    if ((event.key === 'Enter' || event.key === ' ') && document.querySelector('.title-screen, .over-screen')) {
      event.preventDefault();
      startGame();
    }
    return;
  }
  if (event.key === 'Enter') {
    event.preventDefault();
    submitWord(state);
    renderGame(state, bestScore(), handlers());
  } else if (event.key === 'Backspace') {
    event.preventDefault();
    untypeLast(state);
    renderGame(state, bestScore(), handlers());
  } else if (event.key === 'Escape') {
    clearTyped(state);
    renderGame(state, bestScore(), handlers());
  } else if (/^[a-zA-Z]$/.test(event.key)) {
    const ch = event.key.toLowerCase();
    const tileIndex = state.rack.tiles.findIndex((t, i) => t.ch === ch && !state.typed.includes(i));
    if (tileIndex !== -1) {
      typeTile(state, tileIndex);
      renderGame(state, bestScore(), handlers());
    }
  }
});

if (shot) {
  const staged = stageShot(shot, seed);
  if (staged.screen === 'title') renderTitle(bestScore(), () => {});
  else if (staged.screen === 'play') renderGame(staged.state, bestScore(), null);
  else renderOver(staged.state, bestScore(), () => {});
} else {
  renderTitle(bestScore(), startGame);
}
