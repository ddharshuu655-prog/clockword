import { Game } from './game.js';
import { UIController } from './ui.js';

const ui = new UIController();

const game = new Game({
  onStateChange: (state) => ui.showScreen(state),
  onUpdate: (data) => ui.updateHUD(data),
  onFeedback: (msg, type) => ui.setFeedback(msg, type),
});

ui.bindActions({
  onStart: () => game.start(),
  onPause: () => game.pause(),
  onResume: () => game.resume(),
  onQuit: () => game.quitToMenu(),
  onSubmitWord: (word) => game.submitWord(word),
});

window.addEventListener('keydown', (e) => {
  const isArrow = e.code.startsWith('Arrow');
  const isWasd = ['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code);
  const typing = document.activeElement === ui.wordInput;

  if (isArrow || (isWasd && !typing)) {
    game.keys.add(e.code);
  }
});

window.addEventListener('keyup', (e) => {
  game.keys.delete(e.code);
});
