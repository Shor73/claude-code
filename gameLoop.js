/**
 * Canvas-based Game Loop Engine
 * 60 FPS game loop with delta time calculation
 */

class GameLoop {
  constructor(canvasId, width = 800, height = 600) {
    // Canvas setup
    this.canvas = document.getElementById(canvasId);
    this.canvas.width = width;
    this.canvas.height = height;
    this.ctx = this.canvas.getContext('2d');

    // Game state
    this.isRunning = false;
    this.lastFrameTime = 0;
    this.deltaTime = 0;
    this.frameCount = 0;
    this.fps = 60;
    this.targetFrameTime = 1000 / this.fps; // ~16.67ms per frame

    // Bind methods to preserve context
    this.gameLoopTick = this.gameLoopTick.bind(this);
  }

  /**
   * Initialize the game loop
   */
  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastFrameTime = performance.now();
    requestAnimationFrame(this.gameLoopTick);
  }

  /**
   * Stop the game loop
   */
  stop() {
    this.isRunning = false;
  }

  /**
   * Main game loop tick
   * @param {number} currentTime - Current timestamp from requestAnimationFrame
   */
  gameLoopTick(currentTime) {
    // Calculate delta time in seconds
    this.deltaTime = (currentTime - this.lastFrameTime) / 1000;
    this.lastFrameTime = currentTime;

    // Cap delta time to prevent large jumps (e.g., when tab is unfocused)
    if (this.deltaTime > 0.1) {
      this.deltaTime = 0.1;
    }

    // Update game state
    this.update(this.deltaTime);

    // Render game
    this.render();

    // Increment frame counter
    this.frameCount++;

    // Continue the loop
    if (this.isRunning) {
      requestAnimationFrame(this.gameLoopTick);
    }
  }

  /**
   * Clear the canvas with black background
   */
  clearCanvas() {
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  /**
   * Update game logic
   * Override this method in your game class
   * @param {number} deltaTime - Time elapsed since last frame (in seconds)
   */
  update(deltaTime) {
    // Override in subclass
  }

  /**
   * Render game graphics
   * Override this method in your game class
   */
  render() {
    // Clear canvas each frame
    this.clearCanvas();

    // Override in subclass to draw game objects
    this.drawDebugInfo();
  }

  /**
   * Draw debug information (FPS counter)
   */
  drawDebugInfo() {
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.font = '14px monospace';
    this.ctx.fillText(`FPS: ${Math.round(1 / this.deltaTime)}`, 10, 20);
    this.ctx.fillText(`Frames: ${this.frameCount}`, 10, 40);
    this.ctx.fillText(`Delta: ${(this.deltaTime * 1000).toFixed(2)}ms`, 10, 60);
  }

  /**
   * Get the 2D rendering context
   * @returns {CanvasRenderingContext2D}
   */
  getContext() {
    return this.ctx;
  }

  /**
   * Get delta time from last frame
   * @returns {number} Delta time in seconds
   */
  getDeltaTime() {
    return this.deltaTime;
  }

  /**
   * Get current frame count
   * @returns {number}
   */
  getFrameCount() {
    return this.frameCount;
  }

  /**
   * Draw a rectangle (white outline, black fill)
   * @param {number} x
   * @param {number} y
   * @param {number} width
   * @param {number} height
   * @param {boolean} filled - If true, fill with white; if false, outline only
   */
  drawRect(x, y, width, height, filled = false) {
    if (filled) {
      this.ctx.fillStyle = '#FFFFFF';
      this.ctx.fillRect(x, y, width, height);
    } else {
      this.ctx.strokeStyle = '#FFFFFF';
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(x, y, width, height);
    }
  }

  /**
   * Draw a circle
   * @param {number} x - Center X
   * @param {number} y - Center Y
   * @param {number} radius
   * @param {boolean} filled - If true, fill with white; if false, outline only
   */
  drawCircle(x, y, radius, filled = false) {
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, Math.PI * 2);
    if (filled) {
      this.ctx.fillStyle = '#FFFFFF';
      this.ctx.fill();
    } else {
      this.ctx.strokeStyle = '#FFFFFF';
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
    }
  }

  /**
   * Draw text
   * @param {string} text
   * @param {number} x
   * @param {number} y
   * @param {string} font - CSS font specification
   * @param {string} color - Hex color code
   */
  drawText(text, x, y, font = '16px monospace', color = '#FFFFFF') {
    this.ctx.fillStyle = color;
    this.ctx.font = font;
    this.ctx.fillText(text, x, y);
  }
}

/**
 * Example Game Class - Override update() and render() methods
 */
class ExampleGame extends GameLoop {
  constructor(canvasId) {
    super(canvasId);
    this.playerX = this.canvas.width / 2;
    this.playerY = this.canvas.height / 2;
    this.playerSpeed = 200; // pixels per second
  }

  /**
   * Update game logic with delta time
   */
  update(deltaTime) {
    // Example: Simple keyboard input
    if (window.keys && window.keys['ArrowUp']) {
      this.playerY -= this.playerSpeed * deltaTime;
    }
    if (window.keys && window.keys['ArrowDown']) {
      this.playerY += this.playerSpeed * deltaTime;
    }
    if (window.keys && window.keys['ArrowLeft']) {
      this.playerX -= this.playerSpeed * deltaTime;
    }
    if (window.keys && window.keys['ArrowRight']) {
      this.playerX += this.playerSpeed * deltaTime;
    }

    // Clamp player position to canvas
    this.playerX = Math.max(10, Math.min(this.canvas.width - 10, this.playerX));
    this.playerY = Math.max(10, Math.min(this.canvas.height - 10, this.playerY));
  }

  /**
   * Render game graphics
   */
  render() {
    // Clear canvas
    this.clearCanvas();

    // Draw player
    this.drawCircle(this.playerX, this.playerY, 10, true);

    // Draw debug info
    this.drawDebugInfo();
  }
}

// Initialize keyboard input tracking
window.keys = {};
window.addEventListener('keydown', (e) => {
  window.keys[e.key] = true;
});
window.addEventListener('keyup', (e) => {
  window.keys[e.key] = false;
});

// Create and start the game loop when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const game = new ExampleGame('gameCanvas');
  game.start();

  // Optional: Stop game on page unload
  window.addEventListener('beforeunload', () => {
    game.stop();
  });
});
