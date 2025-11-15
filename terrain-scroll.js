/**
 * Scrolling Terrain System
 * Horizontal scrolling background with mountains and ground
 */

class ScrollingTerrain {
  constructor(canvasElement, options = {}) {
    this.canvas = canvasElement;
    this.ctx = this.canvas.getContext('2d');

    // Configuration
    this.width = this.canvas.width;
    this.height = this.canvas.height;
    this.groundHeight = options.groundHeight || 100;
    this.baseSpeed = options.baseSpeed || 5;
    this.speedMultiplier = options.speedMultiplier || 1.001;
    this.lineColor = options.lineColor || '#000000';
    this.backgroundColor = options.backgroundColor || '#ffffff';
    this.showMountains = options.showMountains !== false;
    this.mountainColor = options.mountainColor || '#000000';

    // State
    this.currentSpeed = this.baseSpeed;
    this.scrollOffset = 0;
    this.elapsedTime = 0;
    this.isRunning = false;
    this.lastFrameTime = 0;

    // Mountain generation
    this.mountains = this.generateMountains();
    this.ground = this.generateGround();
  }

  /**
   * Generate mountain peaks for background
   */
  generateMountains() {
    const mountains = [];
    const mountainWidth = this.width * 1.5;
    const peakHeight = this.height * 0.4;

    // Create multiple mountain ranges for seamless scrolling
    for (let range = 0; range < 3; range++) {
      const points = [];
      const startX = range * mountainWidth;
      const numPeaks = 5;

      points.push({ x: startX - 50, y: this.height - this.groundHeight });

      for (let i = 0; i < numPeaks; i++) {
        const peakX = startX + (i / numPeaks) * mountainWidth;
        const peakY = this.height - this.groundHeight - Math.random() * peakHeight * 0.7;

        points.push({
          x: peakX,
          y: peakY
        });
      }

      points.push({ x: startX + mountainWidth + 50, y: this.height - this.groundHeight });

      mountains.push(points);
    }

    return mountains;
  }

  /**
   * Generate ground line with slight variations
   */
  generateGround() {
    const groundPoints = [];
    const segmentWidth = 50;
    const maxVariation = 10;

    for (let range = 0; range < 4; range++) {
      const startX = range * this.width;

      for (let x = startX; x <= startX + this.width + segmentWidth; x += segmentWidth) {
        const variation = (Math.random() - 0.5) * maxVariation;
        groundPoints.push({
          x: x,
          y: this.height - this.groundHeight + variation
        });
      }
    }

    return groundPoints;
  }

  /**
   * Draw mountains with parallax effect
   */
  drawMountains() {
    if (!this.showMountains) return;

    this.ctx.fillStyle = this.backgroundColor;
    this.ctx.strokeStyle = this.mountainColor;
    this.ctx.lineWidth = 2;

    this.mountains.forEach((mountainRange, index) => {
      this.ctx.beginPath();

      const parallaxFactor = 0.3 + (index * 0.15);
      const parallaxOffset = (this.scrollOffset * parallaxFactor) % (this.width * 1.5);

      mountainRange.forEach((point, pointIndex) => {
        const drawX = point.x - parallaxOffset;
        const drawY = point.y;

        if (pointIndex === 0) {
          this.ctx.moveTo(drawX, drawY);
        } else {
          this.ctx.lineTo(drawX, drawY);
        }
      });

      this.ctx.lineTo(mountainRange[mountainRange.length - 1].x - parallaxOffset, this.height);
      this.ctx.lineTo(mountainRange[0].x - parallaxOffset, this.height);
      this.ctx.closePath();

      this.ctx.fill();
      this.ctx.stroke();
    });
  }

  /**
   * Draw ground line
   */
  drawGround() {
    this.ctx.strokeStyle = this.lineColor;
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();

    let firstPoint = true;

    this.ground.forEach((point) => {
      const drawX = point.x - (this.scrollOffset % (this.width * 2));
      const drawY = point.y;

      // Wrap around for seamless scrolling
      if (drawX < -100) {
        // Skip
      } else if (drawX > this.width + 100) {
        // Skip
      } else {
        if (firstPoint) {
          this.ctx.moveTo(drawX, drawY);
          firstPoint = false;
        } else {
          this.ctx.lineTo(drawX, drawY);
        }
      }
    });

    this.ctx.stroke();
  }

  /**
   * Draw speed indicator (optional - can be removed)
   */
  drawSpeedIndicator() {
    this.ctx.fillStyle = this.lineColor;
    this.ctx.font = '14px Arial';
    this.ctx.fillText(`Speed: ${this.currentSpeed.toFixed(2)}`, 10, 20);
    this.ctx.fillText(`Distance: ${Math.floor(this.scrollOffset)}`, 10, 40);
  }

  /**
   * Update terrain
   */
  update(deltaTime) {
    // Update speed based on elapsed time
    this.elapsedTime += deltaTime;
    this.currentSpeed = this.baseSpeed * Math.pow(this.speedMultiplier, this.elapsedTime / 1000);

    // Update scroll offset
    this.scrollOffset += this.currentSpeed;
  }

  /**
   * Render terrain
   */
  render() {
    // Clear canvas
    this.ctx.fillStyle = this.backgroundColor;
    this.ctx.fillRect(0, 0, this.width, this.height);

    // Draw elements
    if (this.showMountains) {
      this.drawMountains();
    }
    this.drawGround();
  }

  /**
   * Main animation loop
   */
  animate = (currentTime) => {
    if (!this.isRunning) return;

    if (this.lastFrameTime === 0) {
      this.lastFrameTime = currentTime;
    }

    const deltaTime = currentTime - this.lastFrameTime;
    this.lastFrameTime = currentTime;

    this.update(deltaTime);
    this.render();

    requestAnimationFrame(this.animate);
  };

  /**
   * Start scrolling
   */
  start() {
    this.isRunning = true;
    this.lastFrameTime = 0;
    requestAnimationFrame(this.animate);
  }

  /**
   * Stop scrolling
   */
  stop() {
    this.isRunning = false;
  }

  /**
   * Reset terrain to initial state
   */
  reset() {
    this.currentSpeed = this.baseSpeed;
    this.scrollOffset = 0;
    this.elapsedTime = 0;
    this.lastFrameTime = 0;
    this.render();
  }

  /**
   * Set base speed
   */
  setSpeed(speed) {
    this.baseSpeed = speed;
    this.currentSpeed = speed;
  }

  /**
   * Set speed multiplier (acceleration factor)
   */
  setSpeedMultiplier(multiplier) {
    this.speedMultiplier = multiplier;
  }

  /**
   * Toggle mountains visibility
   */
  setShowMountains(show) {
    this.showMountains = show;
  }

  /**
   * Change colors
   */
  setColors(lineColor, backgroundColor) {
    this.lineColor = lineColor;
    this.backgroundColor = backgroundColor;
  }
}

// Export for use in modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ScrollingTerrain;
}
