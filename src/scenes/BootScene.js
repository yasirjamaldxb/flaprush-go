import Phaser from "phaser";
import { SKIN_COLORS } from "../gameConfig";
import { drawPixelText } from "../utils/pixelText";

const BIRD_ROWS = [
  "..................",
  "......oooo........",
  "....ooMMMMoo......",
  "...oMHHHHHHMo.....",
  "..oMHHHTTHHHMoo...",
  ".oMHHHTTTTHHIMoo..",
  ".oMHHHTTTTHHIpMoo.",
  "oMHHHHHTTTHHHMEEo.",
  "oMHHHHHHHHHHHMEEo.",
  "oMHHHHHHHHHHHMMMo.",
  ".oMHHHHHHHHHMMMo..",
  "..oMMHHHHHHMMo....",
  "...ooMMMMMMoo.....",
  ".....oooooo.......",
  "..................",
];

const WING_ROWS = [
  "....oooo....",
  "..ooHHMMoo..",
  ".oHHHHHHMMo.",
  "oHHHHHHHHMMo",
  "oHHHHHHHMMo.",
  ".oHHHHHMMo..",
  "..oHMMMMo...",
  "...oooo.....",
  "............",
];

const HAND_ROWS = [
  "......oo........",
  "......oo........",
  ".....owwo.......",
  ".....owwo.......",
  "....owwwo.......",
  "....owwwo.......",
  "....owwwo.......",
  "...owwwwo.......",
  "..owowwwo.......",
  ".owwowwwoo......",
  ".owwwwwwwo......",
  ".owwwwwwwo......",
  ".owwwwwwwo......",
  ".owwwwwwwo......",
  ".owwwwwwwo......",
  "..owwwwwo.......",
  "...ooooo........",
  "....o..o........",
  "...o....o.......",
  "..o......o......",
];

export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  create() {
    this.createClassicTextures();
    this.scene.start("PlayScene");
  }

  createClassicTextures() {
    this.createBackgroundTexture();
    this.createCloudTextures();
    this.createGroundTextures();
    this.createPipeTextures();
    this.createUiTextures();
    this.createBirdTextures();
  }

  createBackgroundTexture() {
    if (this.textures.exists("background")) {
      return;
    }

    const g = this.make.graphics({ x: 0, y: 0, add: false });
    const scale = 8;

    for (let y = 0; y < 224; y += 1) {
      const sky = Phaser.Display.Color.Interpolate.ColorWithColor(
        Phaser.Display.Color.IntegerToColor(0x8fdde7),
        Phaser.Display.Color.IntegerToColor(0xf5e6b7),
        224,
        y
      );
      g.fillStyle(Phaser.Display.Color.GetColor(sky.r, sky.g, sky.b), 1);
      g.fillRect(0, y * scale, 1024, scale);
    }

    this.fillPolygon(g, scale, [
      [0, 92], [8, 86], [15, 95], [26, 80], [37, 94], [51, 82], [63, 96], [78, 79], [91, 95], [106, 74], [121, 92], [128, 92], [128, 224], [0, 224],
    ], 0xe8f0ea);

    this.fillPolygon(g, scale, [
      [0, 98], [14, 83], [24, 102], [43, 79], [57, 103], [74, 84], [89, 101], [109, 73], [128, 98], [128, 224], [0, 224],
    ], 0xc8dae4);
    this.fillPolygon(g, scale, [
      [0, 105], [14, 86], [23, 108], [43, 82], [56, 111], [75, 85], [90, 108], [110, 78], [128, 102], [128, 224], [0, 224],
    ], 0x9ebdd1);
    this.fillPolygon(g, scale, [
      [0, 105], [7, 95], [14, 86], [19, 94], [23, 108], [43, 82], [47, 91], [56, 111], [75, 85], [81, 94], [90, 108], [110, 78], [115, 88], [128, 102], [128, 224], [0, 224],
    ], 0x7fa4c0);

    this.fillPolygon(g, scale, [
      [0, 115], [10, 111], [18, 116], [34, 105], [50, 118], [68, 107], [85, 118], [105, 106], [120, 116], [128, 113], [128, 224], [0, 224],
    ], 0x6faf6f);
    this.fillPolygon(g, scale, [
      [0, 120], [11, 116], [19, 121], [35, 110], [50, 122], [69, 111], [87, 121], [106, 110], [121, 119], [128, 117], [128, 224], [0, 224],
    ], 0x5e9c61);
    this.fillPolygon(g, scale, [
      [0, 124], [16, 124], [29, 119], [46, 126], [64, 122], [81, 126], [100, 121], [117, 124], [128, 123], [128, 224], [0, 224],
    ], 0x8ad15a);
    this.fillPolygon(g, scale, [
      [0, 127], [128, 127], [128, 130], [0, 130],
    ], 0xb8e06c);
    this.fillPolygon(g, scale, [
      [0, 130], [128, 130], [128, 133], [0, 133],
    ], 0x467c4f);

    g.generateTexture("background", 1024, 1792);
    g.destroy();
  }

  createCloudTextures() {
    if (!this.textures.exists("cloud")) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      this.drawRows(g, CLOUD_ROWS_SINGLE, {
        o: 0xa7c4d2,
        w: 0xf8fcff,
      }, 4, 8, 8);
      g.generateTexture("cloud", 160, 92);
      g.destroy();
    }

    if (!this.textures.exists("cloud-band")) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      this.drawRows(g, CLOUD_ROWS_BAND, {
        o: 0xb4ced8,
        w: 0xffffff,
      }, 4, 0, 0);
      g.generateTexture("cloud-band", 420, 72);
      g.destroy();
    }
  }

  createGroundTextures() {
    if (!this.textures.exists("ground-top")) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      const scale = 2;
      for (let x = 0; x < 80; x += 1) {
        g.fillStyle(x % 2 === 0 ? 0x87d861 : 0x70c555, 1);
        g.fillRect(x * scale, 0, scale, 4);
      }
      for (let x = 0; x < 80; x += 4) {
        g.fillStyle(0x55a84d, 1);
        g.fillRect(x * scale, 4, scale * 3, 4);
      }
      g.fillStyle(0x346f44, 1);
      g.fillRect(0, 12, 160, 6);
      g.generateTexture("ground-top", 160, 18);
      g.destroy();
    }

    if (!this.textures.exists("ground")) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      const scale = 4;
      const dirtA = 0xc98759;
      const dirtB = 0xb97a50;
      for (let y = 0; y < 27; y += 1) {
        for (let x = 0; x < 80; x += 8) {
          const color = ((x / 8) + Math.floor(y / 7)) % 2 === 0 ? dirtA : dirtB;
          g.fillStyle(color, 1);
          g.fillRect(x * scale, y * scale, 8 * scale, 7 * scale);
          g.fillStyle(0xd89e6f, 0.5);
          g.fillRect(x * scale + scale * 3, y * scale + scale * 2, scale, scale);
        }
      }
      g.generateTexture("ground", 320, 108);
      g.destroy();
    }
  }

  createPipeTextures() {
    if (!this.textures.exists("pipe-body")) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      const scale = 4;
      for (let x = 0; x < 30; x += 1) {
        let color = 0x59bf46;
        if (x < 3) color = 0x8fe46a;
        if (x > 21) color = 0x3d8d33;
        if (x > 25) color = 0x32722b;
        g.fillStyle(color, 1);
        g.fillRect(x * scale, 0, scale, 180);
      }
      g.fillStyle(0xa6ef80, 0.6);
      g.fillRect(scale * 4, 0, scale * 2, 180);
      g.generateTexture("pipe-body", 120, 180);
      g.destroy();
    }

    if (!this.textures.exists("pipe-cap")) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      const scale = 4;
      for (let x = 0; x < 39; x += 1) {
        let color = 0x56b843;
        if (x < 3) color = 0x95ec72;
        if (x > 30) color = 0x377e2f;
        g.fillStyle(color, 1);
        g.fillRect(x * scale, 0, scale, 44);
      }
      g.fillStyle(0x2f6929, 1);
      g.fillRect(0, 36, 156, 8);
      g.fillStyle(0xc4ff9b, 0.5);
      g.fillRect(8, 8, 32, 8);
      g.generateTexture("pipe-cap", 156, 44);
      g.destroy();
    }
  }

  createUiTextures() {
    this.createTapHandTexture();
    this.createLogoTexture();
    this.createButtonTexture("start-button", 170, 56, "START");
    this.createButtonTexture("play-button", 134, 52, "PLAY");
    this.createButtonTexture("share-button", 134, 52, "SHARE");
    this.createScoreBoardTexture();
    this.createScoreBoxTexture();
    this.createGameOverTitleTexture();
    this.createTapBadgeTexture();
  }

  createTapHandTexture() {
    if (this.textures.exists("tap-hand")) {
      return;
    }
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    this.drawRows(g, HAND_ROWS, { o: 0x2c1e1b, w: 0xffffff }, 4, 0, 0);
    g.generateTexture("tap-hand", 64, 80);
    g.destroy();
  }

  createLogoTexture() {
    if (this.textures.exists("logo")) {
      return;
    }

    const g = this.make.graphics({ x: 0, y: 0, add: false });
    drawPixelText(g, "FLAPRUSH", 12, 14, 4, 0xf7e68c, { shadowColor: 0x56331c });
    drawPixelText(g, "GO", 72, 54, 4, 0xf7e68c, { shadowColor: 0x56331c });
    this.drawRows(g, BIRD_ROWS, {
      o: 0x5e341d,
      M: 0xffcf44,
      H: 0xffe58d,
      T: 0xf8f2d7,
      I: 0xffffff,
      p: 0x1d1d1d,
      E: 0xe16b2c,
    }, 2, 172, 22);
    g.generateTexture("logo", 240, 96);
    g.destroy();
  }

  createButtonTexture(key, width, height, label) {
    if (this.textures.exists(key)) {
      return;
    }
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    this.drawPanel(g, width, height, {
      border: 0x6c3c1e,
      fill: 0xf0a543,
      inner: 0xffc160,
      shadow: 0xc7772d,
      highlight: 0xffd788,
    });
    drawPixelText(g, label, width * 0.5, 14, 4, 0xfff8e7, { shadowColor: 0x56331c, align: "center" });
    g.generateTexture(key, width, height);
    g.destroy();
  }

  createScoreBoardTexture() {
    if (this.textures.exists("score-board")) {
      return;
    }
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    this.drawPanel(g, 238, 148, {
      border: 0x7b542f,
      fill: 0xf0d795,
      inner: 0xf7e5b2,
      shadow: 0xd0b06b,
      highlight: 0xfff0c9,
      corner: true,
    });
    drawPixelText(g, "SCORE", 119, 18, 3, 0xa17644, { align: "center" });
    drawPixelText(g, "BEST", 119, 68, 3, 0xa17644, { align: "center" });
    g.fillStyle(0xdcb670, 1);
    g.fillRect(62, 38, 114, 18);
    g.fillRect(62, 88, 114, 18);
    g.generateTexture("score-board", 238, 148);
    g.destroy();
  }

  createScoreBoxTexture() {
    if (this.textures.exists("score-box")) {
      return;
    }
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    this.drawPanel(g, 54, 42, {
      border: 0x5f6a78,
      fill: 0xeef3f8,
      inner: 0xfafcff,
      shadow: 0xc8d7e2,
      highlight: 0xffffff,
    });
    g.generateTexture("score-box", 54, 42);
    g.destroy();
  }

  createGameOverTitleTexture() {
    if (this.textures.exists("game-over-title")) {
      return;
    }
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    drawPixelText(g, "GAME OVER", 100, 8, 4, 0xffefc2, { shadowColor: 0xce7b2b, align: "center" });
    g.generateTexture("game-over-title", 200, 60);
    g.destroy();
  }

  createTapBadgeTexture() {
    if (this.textures.exists("tap-badge")) {
      return;
    }
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    this.drawPanel(g, 82, 30, {
      border: 0x953710,
      fill: 0xf46a2e,
      inner: 0xff8d54,
      shadow: 0xcf4c16,
      highlight: 0xffb37e,
    });
    drawPixelText(g, "TAP", 41, 6, 3, 0xfff8e7, { shadowColor: 0x7b2d0d, align: "center" });
    g.generateTexture("tap-badge", 82, 30);
    g.destroy();
  }

  createBirdTextures() {
    for (let i = 0; i < SKIN_COLORS.length; i += 1) {
      const birdKey = `bird-${i}`;
      const wingKey = `wing-${i}`;
      const main = SKIN_COLORS[i];
      const highlight = this.adjustColor(main, 34);
      const belly = this.adjustColor(main, 84);
      const wingMain = this.adjustColor(main, -8);
      const wingHighlight = this.adjustColor(main, 20);

      if (!this.textures.exists(birdKey)) {
        const g = this.make.graphics({ x: 0, y: 0, add: false });
        this.drawRows(g, BIRD_ROWS, {
          o: 0x5e341d,
          M: main,
          H: highlight,
          T: belly,
          I: 0xffffff,
          p: 0x1d1d1d,
          E: 0xe16b2c,
        }, 6, 0, 0);
        g.generateTexture(birdKey, 108, 90);
        g.destroy();
      }

      if (!this.textures.exists(wingKey)) {
        const g = this.make.graphics({ x: 0, y: 0, add: false });
        this.drawRows(g, WING_ROWS, {
          o: 0x5e341d,
          M: wingMain,
          H: wingHighlight,
        }, 6, 0, 1);
        g.generateTexture(wingKey, 72, 56);
        g.destroy();
      }
    }
  }

  drawPanel(graphics, width, height, palette) {
    graphics.fillStyle(palette.border, 1);
    graphics.fillRect(0, 0, width, height);
    graphics.fillStyle(palette.highlight, 1);
    graphics.fillRect(4, 4, width - 8, 4);
    graphics.fillStyle(palette.fill, 1);
    graphics.fillRect(4, 8, width - 8, height - 16);
    graphics.fillStyle(palette.inner, 1);
    graphics.fillRect(8, 12, width - 16, height - 24);
    graphics.fillStyle(palette.shadow, 1);
    graphics.fillRect(4, height - 8, width - 8, 4);
    if (palette.corner) {
      graphics.fillStyle(0xe2bf71, 1);
      graphics.fillRect(0, 0, 10, 10);
      graphics.fillRect(width - 10, 0, 10, 10);
      graphics.fillRect(0, height - 10, 10, 10);
      graphics.fillRect(width - 10, height - 10, 10, 10);
    }
  }

  drawRows(graphics, rows, palette, scale, offsetX, offsetY) {
    rows.forEach((row, rowIndex) => {
      for (let col = 0; col < row.length; col += 1) {
        const key = row[col];
        if (key === ".") {
          continue;
        }
        graphics.fillStyle(palette[key], 1);
        graphics.fillRect(offsetX + col * scale, offsetY + rowIndex * scale, scale, scale);
      }
    });
  }

  fillPolygon(graphics, scale, points, color) {
    graphics.fillStyle(color, 1);
    graphics.fillPoints(points.map(([x, y]) => new Phaser.Geom.Point(x * scale, y * scale)), true);
  }

  adjustColor(color, delta) {
    const source = Phaser.Display.Color.IntegerToColor(color);
    const clamp = (value) => Phaser.Math.Clamp(value + delta, 0, 255);
    return Phaser.Display.Color.GetColor(clamp(source.red), clamp(source.green), clamp(source.blue));
  }

  renderGameToText() {
    return JSON.stringify({
      scene: "boot",
      coordinate_system: "origin top-left, +x right, +y down",
    });
  }
}

const CLOUD_ROWS_SINGLE = [
  "........................................",
  "........................................",
  "...........ooooo.........ooooooo........",
  ".......ooooowwwwooo...ooowwwwwwwoo......",
  "......oowwwwwwwwwwwooowwwwwwwwwwwwo.....",
  "....oowwwwwwwwwwwwwwwwwwwwwwwwwwwwwwo...",
  "...oowwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwo..",
  "..oowwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwo.",
  "..oowwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwo.",
  "...ooowwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwoo.",
  "......ooowwwwwwwwwwwwwwwwwwwwwwwwooo....",
  ".........oooowwwwwwwwwwwwwwoooo.........",
  "........................................",
  "........................................",
  "........................................",
  "........................................",
  "........................................",
  "........................................",
  "........................................",
  "........................................",
  "........................................",
  "........................................",
  "........................................",
];

const CLOUD_ROWS_BAND = [
  ".........................................................................................................",
  ".........................................................................................................",
  "....oooooo.............ooooooo...........oooooo............ooooooo...........oooooo...........ooooooo...",
  ".ooowwwwwwwoo......ooowwwwwwwwoo.....ooowwwwwwwoo......ooowwwwwwwwoo.....ooowwwwwwwoo.....ooowwwwwwoo..",
  "oowwwwwwwwwwoo...oowwwwwwwwwwwwoo..oowwwwwwwwwwoo...oowwwwwwwwwwwwoo..oowwwwwwwwwwoo...oowwwwwwwwwwoo.",
  "owwwwwwwwwwwwwwoowwwwwwwwwwwwwwwwoowwwwwwwwwwwwwwoowwwwwwwwwwwwwwwwoowwwwwwwwwwwwwwoowwwwwwwwwwwwwwwwo",
  "owwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwo",
  "oowwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwoo",
  "..ooowwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwooo..",
  "......ooowwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwoo.......",
  ".........................................................................................................",
  ".........................................................................................................",
  ".........................................................................................................",
  ".........................................................................................................",
  ".........................................................................................................",
  ".........................................................................................................",
  ".........................................................................................................",
  ".........................................................................................................",
];
