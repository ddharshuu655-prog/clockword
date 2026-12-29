import { GameState } from './game.js';

export class UIController {
  constructor() {
    this.scoreEl = document.getElementById('score-value');
    this.timerEl = document.getElementById('timer-value');
    this.gravityEl = document.getElementById('gravity-value');
    this.promptEl = document.getElementById('prompt-display');
    this.finalScoreEl = document.getElementById('final-score');
    this.feedbackEl = document.getElementById('feedback-msg');
    this.wordForm = document.getElementById('word-form');
    this.wordInput = document.getElementById('word-input');
    this.boatEl = document.getElementById('pond-boat');
    this.dockEl = document.getElementById('pond-dock');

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

  updateHUD({ score, timeLeft, prompt, boat, docked }) {
    this.scoreEl.textContent = String(score);
    this.timerEl.textContent = String(timeLeft);
    this.finalScoreEl.textContent = String(score);
    if (prompt) {
      this.promptEl.textContent = prompt;
    }
    if (boat && this.boatEl) {
      this.boatEl.style.left = `${boat.x}%`;
      this.boatEl.style.top = `${boat.y}%`;
      this.boatEl.style.transform = `translate(-50%, -50%) scaleX(${boat.facing})`;
      if (this.gravityEl) {
        const arrow = boat.gx < 0 ? '←' : boat.gx > 0 ? '→' : boat.gy < 0 ? '↑' : '↓';
        this.gravityEl.textContent = arrow;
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
