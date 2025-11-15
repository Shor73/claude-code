const OBSTACLE_TYPES = {
  ROCK: 'rock',
  SPIKE: 'spike',
  GAP: 'gap'
};

class Obstacle {
  constructor(x, y, width, height, type) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.type = type;
  }

  update(terrainSpeed) {
    this.x -= terrainSpeed;
  }

  draw(ctx) {
    ctx.fillStyle = '#000000';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;

    switch (this.type) {
      case OBSTACLE_TYPES.ROCK:
        this.drawRock(ctx);
        break;
      case OBSTACLE_TYPES.SPIKE:
        this.drawSpike(ctx);
        break;
      case OBSTACLE_TYPES.GAP:
        this.drawGap(ctx);
        break;
    }
  }

  drawRock(ctx) {
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.strokeRect(this.x, this.y, this.width, this.height);
  }

  drawSpike(ctx) {
    ctx.beginPath();
    ctx.moveTo(this.x + this.width / 2, this.y);
    ctx.lineTo(this.x + this.width, this.y + this.height);
    ctx.lineTo(this.x, this.y + this.height);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  drawGap(ctx) {
    ctx.strokeRect(this.x, this.y, this.width, this.height);
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(this.x, this.y, this.width, this.height);
    ctx.setLineDash([]);
  }

  isOffScreen(screenWidth) {
    return this.x + this.width < 0;
  }

  getBounds() {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
      right: this.x + this.width,
      bottom: this.y + this.height
    };
  }

  checkCollision(playerBounds) {
    const obstacleBounds = this.getBounds();

    return !(
      playerBounds.right < obstacleBounds.x ||
      playerBounds.x > obstacleBounds.right ||
      playerBounds.bottom < obstacleBounds.y ||
      playerBounds.y > obstacleBounds.bottom
    );
  }
}

class ObstacleManager {
  constructor(config = {}) {
    this.obstacles = [];

    this.screenWidth = config.screenWidth || 800;
    this.screenHeight = config.screenHeight || 600;
    this.terrainSpeed = config.terrainSpeed || 5;
    this.spawnRate = config.spawnRate || 0.02;

    this.minWidth = config.minWidth || 30;
    this.maxWidth = config.maxWidth || 80;
    this.minHeight = config.minHeight || 20;
    this.maxHeight = config.maxHeight || 60;

    this.groundLevel = config.groundLevel || this.screenHeight - 20;
    this.lastSpawnX = this.screenWidth;
  }

  update() {
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      this.obstacles[i].update(this.terrainSpeed);

      if (this.obstacles[i].isOffScreen(this.screenWidth)) {
        this.obstacles.splice(i, 1);
      }
    }

    if (this.shouldSpawn()) {
      this.spawnObstacle();
    }
  }

  shouldSpawn() {
    return (
      this.lastSpawnX < this.screenWidth - 150 &&
      Math.random() < this.spawnRate
    );
  }

  spawnObstacle() {
    const types = [
      OBSTACLE_TYPES.ROCK,
      OBSTACLE_TYPES.ROCK,
      OBSTACLE_TYPES.SPIKE,
      OBSTACLE_TYPES.GAP
    ];

    const randomType = types[Math.floor(Math.random() * types.length)];

    const width = this.getRandomValue(this.minWidth, this.maxWidth);
    const height = this.getRandomValue(this.minHeight, this.maxHeight);
    const y = this.groundLevel - height;
    const x = this.screenWidth;

    const obstacle = new Obstacle(x, y, width, height, randomType);
    this.obstacles.push(obstacle);

    this.lastSpawnX = x;
  }

  getRandomValue(min, max) {
    return Math.floor(Math.random() * (max - min + 1) + min);
  }

  draw(ctx) {
    for (let obstacle of this.obstacles) {
      obstacle.draw(ctx);
    }
  }

  getObstacles() {
    return this.obstacles;
  }

  setTerrainSpeed(speed) {
    this.terrainSpeed = speed;
  }

  checkCollisions(playerBounds) {
    for (let obstacle of this.obstacles) {
      if (obstacle.type !== OBSTACLE_TYPES.GAP && obstacle.checkCollision(playerBounds)) {
        return true;
      }
    }
    return false;
  }

  clear() {
    this.obstacles = [];
  }
}
