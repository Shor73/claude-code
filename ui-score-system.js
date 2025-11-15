/**
 * Retro Game UI and Score System
 * Handles score display, speed/distance counter, and high score tracking
 */

class UIScoreSystem {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    // Configuration
    this.backgroundColor = options.backgroundColor || '#FFFFFF';
    this.textColor = options.textColor || '#000000';
    this.retroFont = options.retroFont || 'monospace';
    this.fontSize = options.fontSize || 24;
    this.padding = options.padding || 20;

    // Score state
    this.currentScore = 0;
    this.highScore = localStorage.getItem('retroGameHighScore') || 0;
    this.distance = 0;
    this.speed = 0;
    this.elapsedTime = 0;

    // Scoring configuration
    this.scoreMultiplier = options.scoreMultiplier || 1;
    this.distanceScoreRate = options.distanceScoreRate || 10; // points per unit distance
    this.timeScoreRate = options.timeScoreRate || 0.1; // points per ms

    // Layout configuration
    this.showFPS = options.showFPS || false;
    this.showDebug = options.showDebug || false;
    this.lastFrameTime = 0;
    this.fps = 0;

    // Initialize
    this.startTime = Date.now();
    this.lastScoreUpdate = 0;
  }

  /**
   * Update score based on time and distance
   */
  updateScore(distance = 0, speed = 0, deltaTime = 0) {
    this.distance = distance;
    this.speed = speed;
    this.elapsedTime = Date.now() - this.startTime;

    // Calculate score increase: distance-based + time-based
    const distanceScore = distance * this.distanceScoreRate;
    const timeScore = deltaTime * this.timeScoreRate;
    const scoreIncrease = (distanceScore + timeScore) * this.scoreMultiplier;

    this.currentScore += scoreIncrease;
    this.currentScore = Math.max(0, Math.floor(this.currentScore));
  }

  /**
   * Get formatted score with leading zeros
   */
  formatScore(score) {
    return String(Math.floor(score)).padStart(8, '0');
  }

  /**
   * Get formatted distance
   */
  formatDistance(distance) {
    return Math.floor(distance).toString().padStart(6, '0');
  }

  /**
   * Get formatted speed
   */
  formatSpeed(speed) {
    return speed.toFixed(1).padStart(6, '0');
  }

  /**
   * Reset score system
   */
  reset() {
    this.currentScore = 0;
    this.distance = 0;
    this.speed = 0;
    this.elapsedTime = 0;
    this.startTime = Date.now();
    this.lastScoreUpdate = 0;
  }

  /**
   * Set high score if current score exceeds it
   */
  checkHighScore() {
    if (this.currentScore > this.highScore) {
      this.highScore = this.currentScore;
      localStorage.setItem('retroGameHighScore', this.highScore);
      return true; // New high score
    }
    return false;
  }

  /**
   * Render retro text with pixelated effect
   */
  renderRetroText(text, x, y, size = this.fontSize, style = 'left') {
    this.ctx.save();

    // Set retro font properties
    this.ctx.font = `bold ${size}px ${this.retroFont}`;
    this.ctx.fillStyle = this.textColor;
    this.ctx.textAlign = style;
    this.ctx.textBaseline = 'top';

    // Optional: Add slight scanline effect by rendering twice with offset
    this.ctx.fillText(text, x, y);

    this.ctx.restore();
  }

  /**
   * Render retro text with border outline effect
   */
  renderRetroTextOutlined(text, x, y, size = this.fontSize, outlineWidth = 2) {
    this.ctx.save();

    this.ctx.font = `bold ${size}px ${this.retroFont}`;
    this.ctx.textAlign = 'left';
    this.ctx.textBaseline = 'top';

    // Draw outline
    this.ctx.strokeStyle = this.textColor;
    this.ctx.lineWidth = outlineWidth;
    this.ctx.strokeText(text, x, y);

    // Draw fill
    this.ctx.fillStyle = this.backgroundColor;
    this.ctx.fillText(text, x, y);

    this.ctx.restore();
  }

  /**
   * Render score display (top left corner)
   */
  renderScoreDisplay() {
    const x = this.padding;
    const y = this.padding;
    const lineHeight = this.fontSize + 8;

    // Score label and value
    this.renderRetroText('SCORE', x, y, this.fontSize - 4);
    this.renderRetroText(this.formatScore(this.currentScore), x, y + lineHeight, this.fontSize);

    // High score
    this.renderRetroText('HIGH SCORE', x, y + lineHeight * 2.5, this.fontSize - 4);
    this.renderRetroText(this.formatScore(this.highScore), x, y + lineHeight * 3.5, this.fontSize);
  }

  /**
   * Render speed and distance counter
   */
  renderSpeedDistanceCounter() {
    const x = this.padding;
    const y = this.canvas.height - this.padding - 100;
    const lineHeight = this.fontSize + 8;

    // Distance
    this.renderRetroText('DISTANCE', x, y, this.fontSize - 4);
    this.renderRetroText(this.formatDistance(this.distance), x, y + lineHeight, this.fontSize);

    // Speed
    this.renderRetroText('SPEED', x, y + lineHeight * 2.5, this.fontSize - 4);
    this.renderRetroText(this.formatSpeed(this.speed), x, y + lineHeight * 3.5, this.fontSize);
  }

  /**
   * Render FPS counter (debug)
   */
  renderFPS() {
    if (!this.showFPS) return;

    const now = Date.now();
    const deltaTime = now - this.lastFrameTime;

    if (deltaTime > 0) {
      this.fps = Math.round(1000 / deltaTime);
    }
    this.lastFrameTime = now;

    const x = this.canvas.width - this.padding - 100;
    const y = this.padding;

    this.renderRetroText(`FPS: ${this.fps}`, x, y, this.fontSize - 4, 'right');
  }

  /**
   * Render debug info
   */
  renderDebugInfo() {
    if (!this.showDebug) return;

    const x = this.canvas.width - this.padding - 200;
    const y = this.padding + 60;
    const lineHeight = this.fontSize - 6;

    this.renderRetroText(`Score Mult: ${this.scoreMultiplier.toFixed(2)}`, x, y, this.fontSize - 6, 'right');
    this.renderRetroText(`Time: ${(this.elapsedTime / 1000).toFixed(1)}s`, x, y + lineHeight, this.fontSize - 6, 'right');
  }

  /**
   * Render complete UI
   */
  renderUI() {
    this.renderScoreDisplay();
    this.renderSpeedDistanceCounter();
    this.renderFPS();
    this.renderDebugInfo();
  }

  /**
   * Get current state (for external use)
   */
  getState() {
    return {
      score: Math.floor(this.currentScore),
      highScore: this.highScore,
      distance: Math.floor(this.distance),
      speed: this.speed,
      elapsedTime: this.elapsedTime
    };
  }

  /**
   * Set background and prepare canvas for rendering
   */
  clearBackground() {
    this.ctx.fillStyle = this.backgroundColor;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }
}

/**
 * Utility: Floating damage/score text effect
 */
class FloatingText {
  constructor(text, x, y, options = {}) {
    this.text = text;
    this.x = x;
    this.y = y;
    this.vx = options.vx || 0;
    this.vy = options.vy || -2;
    this.life = options.life || 1000; // milliseconds
    this.maxLife = this.life;
    this.fontSize = options.fontSize || 20;
    this.color = options.color || '#000000';
    this.fontFamily = options.fontFamily || 'monospace';
    this.opacity = 1;
    this.createdAt = Date.now();
  }

  update() {
    const elapsed = Date.now() - this.createdAt;
    this.life = this.maxLife - elapsed;
    this.opacity = Math.max(0, this.life / this.maxLife);
    this.x += this.vx;
    this.y += this.vy;
    return this.life > 0;
  }

  render(ctx) {
    ctx.save();
    ctx.globalAlpha = this.opacity;
    ctx.font = `bold ${this.fontSize}px ${this.fontFamily}`;
    ctx.fillStyle = this.color;
    ctx.textAlign = 'center';
    ctx.fillText(this.text, this.x, this.y);
    ctx.restore();
  }

  isDead() {
    return this.life <= 0;
  }
}

/**
 * Manager for floating text effects
 */
class FloatingTextManager {
  constructor() {
    this.texts = [];
  }

  add(text, x, y, options = {}) {
    this.texts.push(new FloatingText(text, x, y, options));
  }

  update() {
    this.texts = this.texts.filter(text => text.update());
  }

  render(ctx) {
    this.texts.forEach(text => text.render(ctx));
  }

  clear() {
    this.texts = [];
  }
}

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { UIScoreSystem, FloatingText, FloatingTextManager };
}