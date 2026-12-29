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
