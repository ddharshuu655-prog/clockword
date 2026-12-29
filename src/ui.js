import { GameState } from './game.js';

export class UIController {
  constructor() {
    this.scoreEl = document.getElementById('score-value');
    this.levelEl = document.getElementById('level-value');
    this.timerEl = document.getElementById('timer-value');
    this.gravityEl = document.getElementById('gravity-value');
    this.energyEl = document.getElementById('energy-value');
    this.promptEl = document.getElementById('prompt-display');
    this.finalScoreEl = document.getElementById('final-score');
    this.gameOverTitleEl = document.getElementById('gameover-title');
    this.gameOverSubtitleEl = document.getElementById('gameover-subtitle');
    this.feedbackEl = document.getElementById('feedback-msg');
    this.wordForm = document.getElementById('word-form');
    this.wordInput = document.getElementById('word-input');
    this.boatEl = document.getElementById('pond-boat');
    this.dockEl = document.getElementById('pond-dock');
    this.blockerEl = document.getElementById('pond-blocker');

    this.screens = {
      [GameState.MENU]: document.getElementById('menu-screen'),
      [GameState.PLAYING]: document.getElementById('play-screen'),
      [GameState.PAUSED]: document.getElementById('pause-screen'),
      [GameState.GAME_OVER]: document.getElementById('gameover-screen'),
    };

    this.buttons = {
      start: document.getElementById('start-btn'),
      pause: document.getElementById('pause-btn'),
      resume: document.getElementById('resume-btn'),
      quit: document.getElementById('quit-btn'),
      restart: document.getElementById('restart-btn'),
    };
  }

  bindActions(handlers) {
    this.buttons.start.addEventListener('click', handlers.onStart);
    this.buttons.pause.addEventListener('click', handlers.onPause);
    this.buttons.resume.addEventListener('click', handlers.onResume);
    this.buttons.quit.addEventListener('click', handlers.onQuit);
    this.buttons.restart.addEventListener('click', handlers.onStart);

    this.wordForm.addEventListener('submit', (event) => {
      event.preventDefault();
      handlers.onSubmitWord(this.wordInput.value);
      this.wordInput.value = '';
      this.wordInput.focus();
    });
  }

  showScreen(state) {
    Object.entries(this.screens).forEach(([key, el]) => {
      el.classList.toggle('active', key === state);
    });

    if (state === GameState.PLAYING) {
      this.wordInput.focus();
    }
  }

  updateHUD({ score, timeLeft, prompt, boat, docked, outcome, level }) {
    this.scoreEl.textContent = String(score);
    if (this.levelEl && level) {
      this.levelEl.textContent = String(level);
    }
    if (this.screens[GameState.PLAYING] && level) {
      this.screens[GameState.PLAYING].classList.toggle('level-2', level === 2);
    }
    this.timerEl.textContent = String(timeLeft);
    this.finalScoreEl.textContent = String(score);
    if (this.gameOverTitleEl && this.gameOverSubtitleEl) {
      if (outcome === 'win') {
        this.gameOverTitleEl.textContent = level === 2 ? 'You Beat Clockword!' : 'Level 1 Complete!';
        this.gameOverSubtitleEl.textContent =
          level === 2
            ? 'You navigated the Level 2 pond and reached the dock!'
            : 'You reached the dock in time (+50 pts)! Click Play Again for Level 2.';
      } else if (outcome === 'lose') {
        this.gameOverTitleEl.textContent = "Time's Up!";
        this.gameOverSubtitleEl.textContent = "You didn't reach the dock in time.";
      }
    }
    if (prompt) {
      this.promptEl.textContent = prompt;
    }
    if (boat && this.boatEl) {
      this.boatEl.style.left = `${boat.x}%`;
      this.boatEl.style.top = `${boat.y}%`;
      this.boatEl.style.transform = `translate(-50%, -50%) scaleX(${boat.facing})`;
      if (this.blockerEl && boat.blocker) {
        this.blockerEl.style.left = `${boat.blocker.x}%`;
        this.blockerEl.style.top = `${boat.blocker.y}%`;
      }
      if (this.gravityEl) {
        const arrow = boat.gx < 0 ? '←' : boat.gx > 0 ? '→' : boat.gy < 0 ? '↑' : '↓';
        this.gravityEl.textContent = arrow;
      }
      if (this.energyEl) {
        this.energyEl.textContent = `${Math.round(boat.energy)}%`;
      }
    }
    if (this.dockEl) {
      this.dockEl.classList.toggle('docked', Boolean(docked));
    }
  }

  setFeedback(message, type = 'neutral') {
    this.feedbackEl.textContent = message;
    this.feedbackEl.className = 'feedback-msg';
    if (type === 'success' || type === 'error') {
      this.feedbackEl.classList.add(type);
    }
  }
}
