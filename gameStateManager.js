// Game State Management System

const GameState = {
  START: 'START',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  GAMEOVER: 'GAMEOVER'
};

class GameStateManager {
  constructor() {
    this.currentState = GameState.START;
    this.score = 0;
    this.isPaused = false;
    this.listeners = [];
  }

  // State transition
  setState(newState) {
    if (newState !== this.currentState) {
      const previousState = this.currentState;
      this.currentState = newState;
      this.notifyListeners({
        previousState,
        newState,
        score: this.score,
        isPaused: this.isPaused
      });
    }
  }

  // Get current state
  getState() {
    return this.currentState;
  }

  // Start the game
  startGame() {
    if (this.currentState === GameState.START) {
      this.setState(GameState.PLAYING);
    }
  }

  // End the game with final score
  endGame(finalScore) {
    this.score = finalScore;
    this.setState(GameState.GAMEOVER);
  }

  // Reset game to initial state
  resetGame() {
    this.score = 0;
    this.isPaused = false;
    this.setState(GameState.START);
  }

  // Toggle pause state
  togglePause() {
    if (this.currentState === GameState.PLAYING || this.currentState === GameState.PAUSED) {
      this.isPaused = !this.isPaused;
      const newState = this.isPaused ? GameState.PAUSED : GameState.PLAYING;
      this.setState(newState);
    }
  }

  // Check if game is paused
  getIsPaused() {
    return this.isPaused;
  }

  // Set current score
  setScore(score) {
    this.score = score;
    this.notifyListeners({
      previousState: this.currentState,
      newState: this.currentState,
      score: this.score,
      isPaused: this.isPaused
    });
  }

  // Get current score
  getScore() {
    return this.score;
  }

  // Subscribe to state changes
  subscribe(listener) {
    this.listeners.push(listener);
    return () => this.unsubscribe(listener);
  }

  // Unsubscribe from state changes
  unsubscribe(listener) {
    this.listeners = this.listeners.filter(l => l !== listener);
  }

  // Notify all listeners of state changes
  notifyListeners(event) {
    this.listeners.forEach(listener => listener(event));
  }
}

// UI Renderer for game screens
class GameUIRenderer {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.gameStateManager = new GameStateManager();
    this.setupKeyboardControls();
  }

  // Main render function
  render() {
    const state = this.gameStateManager.getState();

    switch (state) {
      case GameState.START:
        this.renderStartScreen();
        break;
      case GameState.PLAYING:
        this.renderPlayingScreen();
        break;
      case GameState.PAUSED:
        this.renderPausedScreen();
        break;
      case GameState.GAMEOVER:
        this.renderGameOverScreen();
        break;
    }
  }

  // Render start screen with "Press SPACE to start"
  renderStartScreen() {
    this.ctx.fillStyle = '#1a1a1a';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = '#00ff00';
    this.ctx.font = 'bold 48px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('GAME START', this.canvas.width / 2, this.canvas.height / 2 - 60);

    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = '24px Arial';
    this.ctx.fillText('Press SPACE to start', this.canvas.width / 2, this.canvas.height / 2 + 60);
  }

  // Render playing screen with score display
  renderPlayingScreen() {
    this.ctx.fillStyle = '#1a1a1a';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = '#00ff00';
    this.ctx.font = '20px Arial';
    this.ctx.textAlign = 'left';
    this.ctx.textBaseline = 'top';
    this.ctx.fillText(`Score: ${this.gameStateManager.getScore()}`, 20, 20);
    this.ctx.fillText('Press P to pause', 20, 50);
  }

  // Render paused screen overlay
  renderPausedScreen() {
    // Semi-transparent overlay
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = '#ffff00';
    this.ctx.font = 'bold 48px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('PAUSED', this.canvas.width / 2, this.canvas.height / 2 - 60);

    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = '24px Arial';
    this.ctx.fillText('Press P to resume', this.canvas.width / 2, this.canvas.height / 2 + 60);
  }

  // Render game over screen with score and "Press R to restart"
  renderGameOverScreen() {
    this.ctx.fillStyle = '#1a1a1a';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = '#ff0000';
    this.ctx.font = 'bold 48px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2 - 100);

    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = '32px Arial';
    this.ctx.fillText(`Final Score: ${this.gameStateManager.getScore()}`, this.canvas.width / 2, this.canvas.height / 2 - 20);

    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = '24px Arial';
    this.ctx.fillText('Press R to restart', this.canvas.width / 2, this.canvas.height / 2 + 80);
  }

  // Setup keyboard controls for state transitions
  setupKeyboardControls() {
    document.addEventListener('keydown', (e) => {
      const state = this.gameStateManager.getState();

      // SPACE to start game
      if (e.code === 'Space') {
        if (state === GameState.START) {
          this.gameStateManager.startGame();
          e.preventDefault();
        }
      }

      // P to pause/resume
      if (e.code === 'KeyP') {
        if (state === GameState.PLAYING || state === GameState.PAUSED) {
          this.gameStateManager.togglePause();
          e.preventDefault();
        }
      }

      // R to restart
      if (e.code === 'KeyR') {
        if (state === GameState.GAMEOVER) {
          this.gameStateManager.resetGame();
          e.preventDefault();
        }
      }
    });
  }

  // Get the state manager instance
  getGameStateManager() {
    return this.gameStateManager;
  }
}

// Export for use in browser and module systems
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { GameState, GameStateManager, GameUIRenderer };
} else {
  window.GameState = GameState;
  window.GameStateManager = GameStateManager;
  window.GameUIRenderer = GameUIRenderer;
}
