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
  if (e.code === 'Escape') {
    if (game.state === 'PLAYING') game.pause();
    else if (game.state === 'PAUSED') game.resume();
    return;
  }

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

// Mouse D-pad controls
document.querySelectorAll('.dpad-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (game.state === 'PLAYING') {
      game.boat.setGravityDirection(btn.dataset.dir);
    }
  });
});

// Click on pond to tilt gravity toward pointer
const pondScreen = document.getElementById('play-screen');
if (pondScreen) {
  pondScreen.addEventListener('pointerdown', (e) => {
    if (game.state !== 'PLAYING') return;
    if (e.target.closest('button, input, form')) return;

    const rect = pondScreen.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;
    const dx = clickX - game.boat.x;
    const dy = clickY - game.boat.y;

    if (Math.abs(dx) > Math.abs(dy)) {
      game.boat.setGravityDirection(dx > 0 ? 'right' : 'left');
    } else {
      game.boat.setGravityDirection(dy > 0 ? 'down' : 'up');
    }
  });
}
