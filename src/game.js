import { pickPrompt, isValidWord } from './words.js';
import { Boat } from './boat.js';

export const GameState = Object.freeze({
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  GAME_OVER: 'GAME_OVER',
});

export class Game {
  /**
   * @param {object} callbacks
   * @param {(state: string) => void} callbacks.onStateChange
   * @param {(data: {score: number, timeLeft: number, prompt: string}) => void} callbacks.onUpdate
   * @param {(msg: string, type: 'success'|'error'|'neutral') => void} callbacks.onFeedback
   */
  constructor({ onStateChange, onUpdate, onFeedback }) {
    this.onStateChange = onStateChange;
    this.onUpdate = onUpdate;
    this.onFeedback = onFeedback;

    this.durationSeconds = 60;
    this.state = GameState.MENU;
    this.score = 0;
    this.timeLeft = this.level === 2 ? 45 : this.durationSeconds;
    this.currentPrompt = '';
    this.usedWords = new Set();
    this.boat = new Boat();
    this.keys = new Set();
    this.docked = false;
    this.outcome = null;
    this.level = 1;

    this._rafId = null;
    this._lastTick = 0;
  }

  start() {
    if (this.outcome === 'win' && this.level === 1) {
      this.level = 2;
    } else if (this.outcome === 'lose' || this.state === GameState.MENU) {
      this.level = 1;
      this.score = 0;
    }
    this.timeLeft = this.level === 2 ? 45 : this.durationSeconds;
    this.usedWords.clear();
    this.boat.setLevel(this.level);
    this.keys.clear();
    this.docked = false;
    this.outcome = null;
    this.currentPrompt = pickPrompt();
    this._setState(GameState.PLAYING);
    this.onFeedback('', 'neutral');
    this._emitUpdate();
    this._startLoop();
  }

  pause() {
    if (this.state !== GameState.PLAYING) return;
    this._stopLoop();
    this._setState(GameState.PAUSED);
  }

  resume() {
    if (this.state !== GameState.PAUSED) return;
    this._setState(GameState.PLAYING);
    this._startLoop();
  }

  quitToMenu() {
    this._stopLoop();
    this.score = 0;
    this.timeLeft = this.level === 2 ? 45 : this.durationSeconds;
    this._setState(GameState.MENU);
    this._emitUpdate();
  }

  submitWord(rawInput) {
    if (this.state !== GameState.PLAYING) return;

    const word = rawInput.trim().toLowerCase();
    if (!word) return;

    if (this.usedWords.has(word)) {
      this.onFeedback(`Already used "${word}"`, 'error');
      return;
    }

    if (!isValidWord(word, this.currentPrompt)) {
      this.onFeedback(`"${word}" must include "${this.currentPrompt}"`, 'error');
      return;
    }

    this.usedWords.add(word);
    const points = word.length * 10;
    this.score += points;
    this.boat.addEnergy(20);
    this.currentPrompt = pickPrompt();
    this.onFeedback(`+${points} pts! +20 Energy`, 'success');
    this._emitUpdate();
  }

  _setState(nextState) {
    this.state = nextState;
    this.onStateChange(nextState);
  }

  _emitUpdate() {
    this.onUpdate({
      score: this.score,
      timeLeft: Math.ceil(this.timeLeft),
      prompt: this.currentPrompt,
      boat: this.boat,
      docked: this.docked,
      outcome: this.outcome,
      level: this.level,
    });
  }

  _startLoop() {
    this._stopLoop();
    this._lastTick = performance.now();
    const tick = (now) => {
      const dt = (now - this._lastTick) / 1000;
      this._lastTick = now;

      this.timeLeft = Math.max(0, this.timeLeft - dt);
      this.boat.update(dt, this.keys);

      if (this.boat.isAtDock()) {
        this.docked = true;
        this.score += 50;
        this.outcome = 'win';
        this._stopLoop();
        this._emitUpdate();
        this._setState(GameState.GAME_OVER);
        return;
      }

      if (this.timeLeft <= 0) {
        this.outcome = 'lose';
        this._stopLoop();
        this._emitUpdate();
        this._setState(GameState.GAME_OVER);
        return;
      }

      this._emitUpdate();
      this._rafId = requestAnimationFrame(tick);
    };
    this._rafId = requestAnimationFrame(tick);
  }

  _stopLoop() {
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }
}
