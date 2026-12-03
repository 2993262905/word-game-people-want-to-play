import { createGame, findWords, submitWord, typeWord } from './game.js';

export function stageShot(name, seed) {
  const state = createGame(seed);
  state.started = true;
  localStorage.setItem('pivot-best', '312');
  if (name === 'play') {
    for (let i = 0; i < 4; i += 1) {
      const pick = findWords(state, 1)[0];
      if (!pick) break;
      typeWord(state, pick.word);
      submitWord(state);
    }
    const next = findWords(state, 1)[0];
    if (next) {
      const pivot = state.rack.pivot;
      const rest = next.word.replace(pivot, '').slice(0, 2);
      typeWord(state, pivot + rest);
    }
    state.timeLeft = 47;
    return { state, screen: 'play' };
  }
  if (name === 'end') {
    for (let i = 0; i < 9; i += 1) {
      const pick = findWords(state, 1)[0];
      if (!pick) break;
      typeWord(state, pick.word);
      submitWord(state);
    }
    state.timeLeft = 0;
    state.over = true;
    return { state, screen: 'over' };
  }
  return { state, screen: 'title' };
}
