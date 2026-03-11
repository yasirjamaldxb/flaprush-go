export class PipeManager {
  constructor(scene, options) {
    this.scene = scene;
    this.gameWidth = options.gameWidth;
    this.groundY = options.groundY;
    this.pipeGap = options.pipeGap;
    this.pipeWidth = options.pipeWidth;
    this.pipeSpacing = options.pipeSpacing;
    this.randomFn = options.randomFn;

    this.pipes = [];
    this.distanceAccumulator = 0;
    this.lastSpawnX = this.gameWidth + 120;

    this.minGapCenter = 140;
    this.maxGapCenter = this.groundY - 140;

    this.seedInitialPipes();
  }

  reset() {
    this.pipes.forEach((pipe) => {
      pipe.top.destroy();
      pipe.bottom.destroy();
    });
    this.pipes.length = 0;
    this.distanceAccumulator = 0;
    this.lastSpawnX = this.gameWidth + 120;
    this.seedInitialPipes();
  }

  seedInitialPipes() {
    this.spawnPipe(this.lastSpawnX);
    this.spawnPipe(this.lastSpawnX + this.pipeSpacing);
  }

  update(dt, speed) {
    const moveBy = speed * dt;
    this.distanceAccumulator += moveBy;

    for (const pipe of this.pipes) {
      pipe.x -= moveBy;
      pipe.top.x = pipe.x;
      pipe.bottom.x = pipe.x;
    }

    while (this.distanceAccumulator >= this.pipeSpacing) {
      this.distanceAccumulator -= this.pipeSpacing;
      this.spawnPipe(this.lastSpawnX + this.pipeSpacing);
    }

    while (this.pipes.length > 0 && this.pipes[0].x + this.pipeWidth * 0.5 < -60) {
      const old = this.pipes.shift();
      old.top.destroy();
      old.bottom.destroy();
    }
  }

  spawnPipe(x) {
    const gapCenter = this.minGapCenter + (this.maxGapCenter - this.minGapCenter) * this.randomFn();
    const gapTop = gapCenter - this.pipeGap * 0.5;
    const gapBottom = gapCenter + this.pipeGap * 0.5;

    const topHeight = Math.max(12, gapTop);
    const bottomHeight = Math.max(12, this.groundY - gapBottom);

    const topPipe = this.buildPipeSegment(x, 0, topHeight, true);
    const bottomPipe = this.buildPipeSegment(x, gapBottom, bottomHeight, false);

    this.pipes.push({
      x,
      gapTop,
      gapBottom,
      scored: false,
      top: topPipe,
      bottom: bottomPipe,
    });

    this.lastSpawnX = x;
  }

  buildPipeSegment(x, startY, height, upsideDown) {
    const container = this.scene.add.container(x, startY);
    const capHeight = 22;
    const bodyHeight = Math.max(8, height - capHeight);

    const bodyY = upsideDown ? capHeight + bodyHeight * 0.5 : bodyHeight * 0.5;
    const capY = upsideDown ? capHeight * 0.5 : bodyHeight + capHeight * 0.5;

    const body = this.scene.add.tileSprite(0, bodyY, this.pipeWidth - 8, bodyHeight, "pipe-body").setOrigin(0.5);
    const edgeGlow = this.scene.add.rectangle(-this.pipeWidth * 0.34, bodyY, 5, bodyHeight, 0xa8ffd1, 0.45);
    const cap = this.scene.add.image(0, capY, "pipe-cap");
    cap.displayWidth = this.pipeWidth + 16;
    cap.displayHeight = capHeight;

    if (upsideDown) {
      body.setFlipY(true);
      cap.setFlipY(true);
    }

    container.add([body, edgeGlow, cap]);
    return container;
  }

  handlePassing(playerX, onPass) {
    for (const pipe of this.pipes) {
      if (!pipe.scored && pipe.x + this.pipeWidth * 0.5 < playerX) {
        pipe.scored = true;
        onPass();
      }
    }
  }

  checkCollision(rect) {
    for (const pipe of this.pipes) {
      const topRect = {
        x: pipe.x - this.pipeWidth * 0.5,
        y: 0,
        width: this.pipeWidth,
        height: pipe.gapTop,
      };

      const bottomRect = {
        x: pipe.x - this.pipeWidth * 0.5,
        y: pipe.gapBottom,
        width: this.pipeWidth,
        height: this.groundY - pipe.gapBottom,
      };

      if (overlaps(rect, topRect) || overlaps(rect, bottomRect)) {
        return true;
      }
    }

    return false;
  }

  toDebugState() {
    return this.pipes.map((pipe) => ({
      x: Math.round(pipe.x),
      gap_top: Math.round(pipe.gapTop),
      gap_bottom: Math.round(pipe.gapBottom),
      scored: pipe.scored,
    }));
  }
}

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}
