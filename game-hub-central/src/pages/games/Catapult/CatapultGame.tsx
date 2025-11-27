import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Position, Size, ReflectorProps, CurrentProps, BirdProps, WireProps,
  PlayerProps, StoneProps, LevelProps, ButtonProps, FontProps
} from './types'; 

// Utility functions
const distanceBetween = (x1: number, y1: number, x2: number, y2: number): number => {
  return Math.sqrt(((x2 - x1) ** 2) + ((y2 - y1) ** 2));
};

const getRandomRGB = (r_: number = 255, g_: number = 255, b_: number = 255, opacity: number = 1): string => {
  const r = Math.floor(Math.random() * r_);
  const g = Math.floor(Math.random() * g_);
  const b = Math.floor(Math.random() * b_);
  return `rgba(${r},${g},${b},${opacity})`;
};

const drawText = (ctx: CanvasRenderingContext2D, x: number, y: number, text: string, font: string, color: string) => {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
};

// Classes
class Reflector {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  speed: number;
  direction: number;

  constructor(x: number, y: number, width: number, height: number, color: string, speed: number, direction: number) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.color = color;
    this.speed = speed;
    this.direction = direction;
  }

  update(bl: number, br: number, delta: number) {
    this.x += this.speed * this.direction * delta;
    if (this.x > br - this.width || this.x < bl) {
      this.direction *= -1;
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = this.color;
    for (let i = 0; i < this.height; i += 3) {
      ctx.fillRect(this.x, this.y + i, this.width, 2);
    }
  }
}

class Current {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  speed: number;
  direction: number;
  pixelSize: number;
  continuous: boolean;
  gap: number;
  gapCount: number;
  active: boolean;
  collisionColor: string;
  collisionCount: number;
  collisionGap: number;

  constructor(
    x: number, y: number, width: number, height: number, color: string = "white",
    speed: number, direction: number, continuous: boolean = false, gap: number = 0, collisionColor: string = "red"
  ) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.color = color;
    this.speed = speed;
    this.direction = direction;
    this.pixelSize = this.width * 0.3;
    this.continuous = continuous;
    this.gap = gap;
    this.gapCount = -1;
    this.active = false;
    if (gap === 0) { this.active = true; }
    this.collisionColor = collisionColor;
    this.collisionCount = 0;
    this.collisionGap = 5;
  }

  update(bl: number, br: number, delta: number) {
    this.x += this.speed * this.direction * delta;
    if (this.collisionCount > 0) {
      this.collisionCount--;
    }
    if (this.gap !== 0) {
      this.gapCount--;
      if (this.gapCount < 0) {
        this.gapCount = this.gap * 2;
        this.active = true;
      }
    }
    if (this.continuous) {
      if (this.x > (br + this.width / 2)) {
        this.x = bl;
      }
      if (this.x < (bl - this.width / 2)) {
        this.x = br;
      }
    } else {
      if (this.x > br - this.width || this.x < bl) {
        this.direction *= -1;
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (this.gap !== 0 && this.gapCount < this.gap) {
      this.active = false;
      return;
    }
    const font = `${this.width}px cursive`;
    if (this.collisionCount > 0 && this.collisionCount % this.collisionGap === 0) {
      drawText(ctx, this.x, this.y + this.height * 0.2, "xx", font, this.collisionColor);
      this.gapCount = this.gap * 2.5;
    } else {
      drawText(ctx, this.x, this.y + this.height * 0.2, "xx", font, this.color);
    }
  }
}

class Font {
  font: string;
  size: number;

  constructor(font: string, size: number) {
    this.font = font;
    this.size = size;
  }

  getFontString(): string {
    return `${this.size}px ${this.font}`;
  }
}

class Button {
  id: string;
  x: number;
  y: number;
  text: string;
  fg: string;
  bg: string;
  font: Font;
  textWidthPixels: number;
  screenPos: { x: number; y: number; width: number; height: number };

  constructor(id: string, x: number, y: number, text: string, font: Font, fg: string = "white", bg: string = "rgb(8,33,77)") {
    this.id = id;
    this.x = x;
    this.y = y;
    this.text = text;
    this.fg = fg;
    this.bg = bg;
    this.font = font;
    this.textWidthPixels = this.font.size * this.text.length / 2;
    this.screenPos = {
      x: this.x - this.font.size / 2,
      y: this.y - this.font.size,
      width: this.textWidthPixels + this.font.size,
      height: this.font.size * 1.4
    };
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = this.bg;
    ctx.fillRect(this.x - this.font.size / 2, this.y - this.font.size, this.textWidthPixels + this.font.size, this.font.size * 1.4);
    drawText(ctx, this.x, this.y, this.text, this.font.getFontString(), this.fg);
  }
}

class Stone {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  direction: number;
  color: string;

  constructor(x: number, y: number, width: number, height: number, speed: number, color: string = "rgba(10,10,10,0.99)") {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.speed = speed;
    this.direction = 0;
    this.color = color;
  }

  update(delta: number) {
    this.y += this.speed * this.direction * delta;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = this.color;
    ctx.strokeStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x + this.width / 2, this.y + this.height / 2, (this.width + this.height) / 2, 0, 2 * Math.PI);
    ctx.fill();
  }
}

class Bird {
  x: number;
  y: number;
  width: number;
  height: number;
  direction: number;
  speed: number;
  bodyColor: string;
  dying: boolean;
  died: boolean;
  goingUpCount: number;
  g: number;
  borderP: number[];

  constructor(x: number, y: number, width: number, height: number, dir: number, speed: number, borderP: number[] = []) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.direction = dir;
    this.speed = speed;
    this.bodyColor = "rgb(100,100,200)";
    this.dying = false;
    this.died = false;
    this.goingUpCount = 1;
    this.g = 1;
    this.borderP = borderP;
  }

  update(bl: number, br: number, bb: number, delta: number) {
    this.x += this.speed * this.direction * delta;
    if (this.borderP.length > 0) {
      if (this.x > this.borderP[1] || this.x < this.borderP[0]) {
        this.direction *= -1;
      }
    } else if (this.x > br || this.x < bl) {
      this.direction *= -1;
    }
    if (this.dying) {
      if (this.goingUpCount < 10) {
        this.y -= this.goingUpCount;
        this.goingUpCount += 1;
      } else {
        this.y += this.g * delta;
        this.g += 0.5;
      }
      if (this.y > bb) {
        this.died = true;
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    let w = this.width;
    let h = this.height;
    if (this.died) {
      return;
    }
    if (this.dying) {
      this.bodyColor = "rgb(200,10,20)";
      w = this.height;
      h = this.width;
    }
    if (this.direction > 0) {
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(this.x, this.y, w, h);
      ctx.fillStyle = "rgb(20,10,20)";
      ctx.fillRect(this.x + w * 0.4, this.y + h * 0.125, w * 0.2, w * 0.2);
      ctx.fillRect(this.x + 0.75 * w, this.y + h * 0.125, w * 0.2, w * 0.2);
      ctx.fillRect(this.x + w * 0.5, this.y + h * 0.7, 0.3 * w, w * 0.1);
      ctx.fillRect(this.x + w * 0.65, this.y + h * 0.875, 0.15 * w, 0.5 * w);
    } else if (this.direction < 0) {
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(this.x, this.y, w, h);
      ctx.fillStyle = "rgb(20,10,20)";
      ctx.fillRect(this.x + w * 1 / 20, this.y + h * 5 / 40, w * 0.2, w * 0.2);
      ctx.fillRect(this.x + w * 7 / 20, this.y + h * 5 / 40, w * 0.2, w * 0.2);
      ctx.fillRect(this.x + w * 2 / 20, this.y + h * 28 / 40, w * 0.3, w * 0.1);
      ctx.fillRect(this.x + w * 5 / 20, this.y + h * 35 / 40, 0.15 * w, 0.5 * w);
    } else {
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(this.x, this.y, w, h);
      ctx.fillStyle = "rgb(20,10,20)";
      ctx.fillRect(this.x + w * 4 / 20, this.y + h * 5 / 40, 0.25 * w, 0.25 * w);
      ctx.fillRect(this.x + w * 11 / 20, this.y + h * 5 / 40, 0.25 * w, 0.25 * w);
      ctx.fillRect(this.x + w * 5 / 20, this.y + h * 28 / 40, 0.5 * w, w * 0.1);
      ctx.fillRect(this.x + w * 9 / 20, this.y + h * 35 / 40, w * 0.1, 0.5 * w);
    }
  }
}

class Wire {
  x: number;
  y: number;
  width: number;
  height: number;
  birds: Bird[];
  reflectors: Reflector[];
  currents: Current[];
  color: string;

  constructor(x: number, y: number, width: number, height: number, reflectors: Reflector[] = [], currents: Current[] = [], color: string = "rgb(252,144,3)") {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.birds = [];
    this.reflectors = [];
    this.currents = [];
    this.color = color;
    this.addCurrent(currents);
    this.addReflectors(reflectors);
  }

  update(bl: number, br: number, bb: number, delta: number) {
    this.birds.forEach(bird => bird.update(bl, br, bb, delta));
    this.reflectors.forEach(ref => ref.update(bl, br, delta));
    this.currents.forEach(current => current.update(bl, br, delta));
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);
    this.currents.forEach(current => current.draw(ctx));
    this.reflectors.forEach(ref => ref.draw(ctx));
    this.birds.forEach(bird => bird.draw(ctx));
  }

  addBirds(charaharu: Bird[]) {
    charaharu.forEach(b => {
      b.y = this.y - b.height / 2;
      this.birds.push(b);
    });
  }

  addReflectors(reflectors: Reflector[]) {
    reflectors.forEach(rf => {
      rf.y = this.y - rf.height / 2;
      this.reflectors.push(rf);
    });
  }

  addCurrent(currents: Current[]) {
    currents.forEach(c => {
      c.y = this.y;
      this.currents.push(c);
    });
  }
}

class Player {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  direction: number;
  colors: string[];
  pixelSize: number;

  constructor(x: number, y: number, width: number = 50, height: number = 50, speed: number = 5, direction: number = 0, colorBody: string = "rgb(200,20,20)", colorShooter: string = "rgb(20,300,20)") {
    this.x = Math.floor(x);
    this.y = Math.floor(y);
    this.width = width;
    this.height = height;
    this.speed = speed;
    this.direction = direction;
    this.colors = [colorBody, colorShooter];
    this.pixelSize = this.width * 0.2;
  }

  update(bl: number, br: number, delta: number) {
    this.x += this.speed * this.direction * delta;
    if (this.x < bl) {
      this.x = bl;
    }
    if (this.x > br) {
      this.x = br;
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    const bx = this.pixelSize;
    const x = this.x - this.width / 2;
    const y = this.y - this.height / 2;
    ctx.fillStyle = this.colors[0];
    ctx.fillRect(x + bx * 2.5, y + bx * 3, bx, this.height / 2);
    ctx.fillStyle = this.colors[1];
    ctx.fillRect(x, y, bx, bx);
    ctx.fillRect(x + bx * 1, y + bx * 1, bx, bx);
    ctx.fillRect(x + bx * 2, y + bx * 2, bx, bx);
    ctx.fillRect(x + bx * 3, y + bx * 2, bx, bx);
    ctx.fillRect(x + bx * 4, y + bx * 1, bx, bx);
    ctx.fillRect(x + bx * 5, y, bx, bx);
  }
}

class Level {
  player: Player;
  wires: Wire[];
  stone: Stone;
  stoneCount: number;
  gameout: boolean;
  timerCount: number;

  constructor(player: Player, wires: Wire[] = [], stone: Stone, timerCount: number = 20, stoneCount: number = 1) {
    this.player = player;
    this.wires = wires;
    this.stone = stone;
    this.stoneCount = stoneCount;
    this.gameout = false;
    this.timerCount = timerCount;
  }
}

class Game {
  bw: number;
  bh: number;
  levels: Level[];
  gameStarted: boolean;
  menuButtons: Button[];
  curLevel: number;
  gameOverFontSize: number;
  levelChangeInitValue: number;
  levelChangeCount: number;
  gameOver: boolean;
  lives: number;
  touching: boolean;
  touchingTime: number;
  gamewin: boolean;

  constructor(canvas: HTMLCanvasElement, levels: Level[], menuButtons: Button[]) {
    this.bw = canvas.width;
    this.bh = canvas.height;
    this.levels = levels;
    this.gameStarted = false;
    this.menuButtons = menuButtons;
    this.curLevel = 0;
    this.gameOverFontSize = ((this.bw + this.bh) / 2) * 0.08;
    this.levelChangeInitValue = 200;
    this.levelChangeCount = this.levelChangeInitValue;
    this.gameOver = false;
    this.lives = this.levels.length - 2;
    if (this.lives > 4) { this.lives = 5; }
    this.touching = false;
    this.touchingTime = 0;
    this.gamewin = false;
  }

  fire() {
    if (this.levels[this.curLevel].stone.direction === 0) {
      this.levels[this.curLevel].stone.direction = -1;
    }
  }

  drawGrid(ctx: CanvasRenderingContext2D) {
    ctx.strokeStyle = "rgba(200,200,200,0.2)";
    for (let i = 0; i < this.bh; i += 50) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(this.bw, i);
      ctx.stroke();
    }
    for (let i = 0; i < this.bw; i += 50) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, this.bh);
      ctx.stroke();
    }
  }

  update(delta: number) {
    if (this.touching) {
      this.touchingTime += delta;
    }
    if (!this.gameStarted) {
      return;
    }
    const c = this.curLevel;
    if (this.levels[c].gameout) {
      return;
    }
    if (this.levelChangeCount > -1) {
      this.levelChangeCount--;
      return;
    }

    this.levels[c].timerCount -= delta;
    if (this.levels[c].timerCount < 0) {
      this.levels[c].timerCount = 0;
    }
    this.levels[c].player.update(0, this.bw, delta * 50);
    this.levels[c].stone.update(delta * 50);
    if (this.levels[c].stone.y < 0 || this.levels[c].stone.y > this.bh * 2) {
      this.levels[c].stone.y = this.levels[c].player.y;
      this.levels[c].stone.direction = 0;
      this.levels[c].stoneCount--;
    }
    if (this.levels[c].stone.direction === 0) {
      this.levels[c].stone.x = this.levels[c].player.x;
      this.levels[c].stone.y = this.levels[c].player.y - this.levels[c].player.height / 2;
    } else if (this.levels[c].stone.direction > 0) {
      const dis = distanceBetween(
        this.levels[c].player.x + this.levels[c].player.width / 2, this.levels[c].player.y + this.levels[c].player.height / 2,
        this.levels[c].stone.x + this.levels[c].stone.width / 2, this.levels[this.curLevel].stone.y + this.levels[this.curLevel].stone.height / 2);
      if (dis < (this.levels[c].player.width + this.levels[c].player.height) / 2) {
        this.levels[c].stone.y = this.levels[c].player.y;
        this.levels[c].stone.direction = 0;
      }
    }
    this.levels[c].wires.forEach(wire => {
      wire.update(0, this.bw, this.bh, delta * 50);
      wire.reflectors.every(ref => {
        const dis = distanceBetween(
          ref.x + ref.width / 2, ref.y + ref.height / 2,
          this.levels[c].stone.x + this.levels[c].stone.width / 2, this.levels[this.curLevel].stone.y + this.levels[this.curLevel].stone.height / 2);
        if (dis < (ref.width + ref.height) / 2) {
          this.levels[c].stone.direction *= -1;
          return false;
        }
        return true;
      });
      wire.currents.forEach(cur => {
        if (cur.active) {
          const dis = distanceBetween(
            cur.x + cur.width / 2, cur.y + cur.height / 2,
            this.levels[c].stone.x + this.levels[c].stone.width / 2, this.levels[this.curLevel].stone.y + this.levels[this.curLevel].stone.height / 2);
          if (dis < (cur.width + cur.height) / 2) {
            this.levels[c].stone.y = this.levels[c].player.y;
            this.levels[c].stone.direction = 0;
            this.levels[c].stoneCount--;
            cur.collisionGap = 2;
            cur.collisionCount = cur.collisionGap * 10;
          }
        }
      });
      wire.birds.forEach(bird => {
        const dis = distanceBetween(
          bird.x + bird.width / 2, bird.y + bird.height / 2,
          this.levels[c].stone.x + this.levels[c].stone.width / 2, this.levels[this.curLevel].stone.y + this.levels[this.curLevel].stone.height / 2);
        if (dis < bird.width) {
          bird.dying = true;
        }
      });
    });
    let birdNotDiedCount = 0;
    let birdNotDying = 0;
    this.levels[c].wires.forEach(wire => {
      wire.birds = wire.birds.filter(bird => !bird.died);
      birdNotDiedCount += wire.birds.length;
      birdNotDying += wire.birds.filter(b => !b.dying).length;
    });
    if ((this.levels[c].stoneCount < 1 && birdNotDying > 0) || (this.levels[c].timerCount <= 0 && birdNotDying > 0)) {
      this.levels[c].gameout = true;
      this.gamewin = false;
    }
    if (this.levels[c].stoneCount >= 0 && birdNotDiedCount < 1) {
      this.curLevel++;
      this.levelChangeCount = this.levelChangeInitValue;
      if (this.curLevel >= this.levels.length) {
        this.gamewin = true;
        this.curLevel--;
        this.levelChangeCount = 0;
      }
      this.gameout = false;
    }
  }

  resetCurrentLevel() {
    if (this.lives < 1) {
      this.levels = GameParameterLevels(this.bw, this.bh);
      this.lives = this.levels.length - 2;
      if (this.lives > 4) {
        this.lives = 5;
      }
      this.curLevel = 0;
      this.gameStarted = false;
    } else {
      this.levels[this.curLevel] = GameParameterLevels(this.bw, this.bh)[this.curLevel];
      this.lives--;
    }
    this.levelChangeCount = this.levelChangeInitValue;
  }

  onClick(x: number, y: number) {
    if (!this.gameStarted) {
      this.menuButtons.forEach(btn => {
        if (x > btn.screenPos.x && x < btn.screenPos.x + btn.screenPos.width
          && y > btn.screenPos.y && y < btn.screenPos.y + btn.screenPos.height) {
          if (btn.id === "play") {
            this.gameStarted = true;
          } else if (btn.id === "help") {
            alert("\n1. Kill the birds with the single stone.\n2. The currents in the wire destroys the stone.\n3. The boxes with horizontal lines are reflectors.\n    They reflect the stone and you can catch them to save it from being destroyed.");
          }
        }
      });
    } else {
      if (this.levels[this.curLevel].gameout) {
        this.resetCurrentLevel();
      }
    }
  }

  drawMenu(ctx: CanvasRenderingContext2D) {
    this.menuButtons.forEach(btn => {
      btn.draw(ctx);
    });
  }

  drawChangingLevel(ctx: CanvasRenderingContext2D) {
    const o = this.levelChangeCount / this.levelChangeInitValue;
    const text = `Level ${this.curLevel + 1}`;
    this.drawMessage(ctx, text, getRandomRGB(60, 255, 255, o));
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (!this.gameStarted) {
      this.drawMenu(ctx);
      return;
    }
    this.drawLives(ctx);
    if (this.levelChangeCount > 0) {
      this.drawChangingLevel(ctx);
      return;
    }
    const c = this.curLevel;
    this.levels[c].player.draw(ctx);
    this.levels[c].stone.draw(ctx);
    this.levels[c].wires.forEach(wire => {
      wire.draw(ctx);
    });
    this.drawGameState(ctx);
    if (this.levels[c].gameout) {
      this.drawMessage(ctx, "Try again", "red");
    }
    if (this.gamewin) {
      this.drawMessage(ctx, "Congratulations!", "green");
    }
  }

  drawGameState(ctx: CanvasRenderingContext2D) {
    const fontS = this.bw * 0.03;
    drawText(ctx, this.bw * 0.01, this.bh * 0.01 + fontS,
      `Level: ${this.curLevel + 1}`,
      `${fontS}px Consolas`,
      "rgba(10,10,10,0.8)"
    );
    if (this.gamewin) {
      return;
    }
    if (this.levels[this.curLevel].timerCount < 4) {
      ctx.strokeStyle = "red";
      ctx.beginPath();
      ctx.arc(this.bw * 0.93636, this.bh * 0.9, (this.bh * 0.04 + this.bw * 0.04) / 2, 0, Math.PI * 2);
      ctx.stroke();
      drawText(ctx, this.bw * 0.927, this.bh * 0.918,
        `${Math.floor(this.levels[this.curLevel].timerCount)}`,
        `${fontS}px Consolas`,
        "red"
      );
    } else {
      ctx.strokeStyle = "black";
      ctx.beginPath();
      ctx.arc(this.bw * 0.93636, this.bh * 0.9, (this.bh * 0.04 + this.bw * 0.04) / 2, 0, Math.PI * 2);
      ctx.stroke();
      if (this.levels[this.curLevel].timerCount < 10) {
        drawText(ctx, this.bw * 0.927, this.bh * 0.918,
          `${Math.floor(this.levels[this.curLevel].timerCount)}`,
          `${fontS}px Consolas`,
          "black"
        );
      } else {
        drawText(ctx, this.bw * 0.918, this.bh * 0.918,
          `${Math.floor(this.levels[this.curLevel].timerCount)}`,
          `${fontS}px Consolas`,
          "black"
        );
      }
    }
  }

  drawLives(ctx: CanvasRenderingContext2D) {
    const lives = this.lives + 1;
    const lifeWidth = (this.levels[this.curLevel].stone.width + this.levels[this.curLevel].stone.height) / 2;
    let x = this.bw - ((lifeWidth * 2.2) * lives);
    ctx.fillStyle = this.levels[this.curLevel].stone.color;
    for (let i = 0; i < lives; i++) {
      ctx.beginPath();
      ctx.arc(x, this.bh * 0.04, lifeWidth, 0, 2 * Math.PI);
      ctx.fill();
      x += lifeWidth * 2.2;
    }
  }

  drawMessage(ctx: CanvasRenderingContext2D, text: string, color: string) {
    const textWidth = this.gameOverFontSize * text.length * 0.5;
    const x = (this.bw - textWidth) / 2;
    const y = (this.bh - this.gameOverFontSize * 0.5) / 2;
    drawText(ctx, x, y, text, `${this.gameOverFontSize}px consolas`, color);
  }
}

// Game initialization functions - COMPLETE VERSION WITH ALL 5 LEVELS
const GameParameterLevels = (canw: number, canh: number): Level[] => {
  const levels: Level[] = [];
  
  // Level 1
  let player = new Player(canw / 2, canh * 0.8, canw * 0.04, canw * 0.04, 10, 0);
  let stone = new Stone(player.x, player.y, canw * 0.01, canw * 0.01, 15);
  let wire1 = new Wire(0, canh * 0.1, canw, 2);
  let wire2 = new Wire(0, canh * 0.4, canw, 2);
  wire1.addBirds([new Bird(canw * 0.7, 0, canw * 0.05, canw * 0.05, 0, 0)]);
  wire2.addBirds([new Bird(canw * 0.7, 0, canw * 0.05, canw * 0.05, 0, 0)]);
  levels.push(new Level(player, [wire1, wire2], stone, 6));

  // Level 2
  player = new Player(canw / 2, canh * 0.8, canw * 0.04, canw * 0.04, 10, 0, getRandomRGB(), getRandomRGB());
  stone = new Stone(player.x, player.y, canw * 0.01, canw * 0.01, 15);
  wire1 = new Wire(0, canh * 0.3, canw, 1);
  wire1.addBirds([
    new Bird(canw * 0.5, 0, canw * 0.05, canw * 0.05, 1, 5),
    new Bird(canw * 0.8, 0, canw * 0.05, canw * 0.05, -1, 5)
  ]);
  levels.push(new Level(player, [wire1], stone, 10));

  // Level 3
  player = new Player(canw / 2, canh * 0.8, canw * 0.04, canw * 0.04, 10, 0, getRandomRGB(), getRandomRGB());
  stone = new Stone(player.x, player.y, canw * 0.01, canw * 0.01, 15);
  wire1 = new Wire(0, canh * 0.06, canw, 2,
    [//reflectors
      new Reflector(canw * 0.2, 0, canw * 0.06, canw * 0.06, getRandomRGB(), 5, 1),
      new Reflector(canw * 0.8, 0, canw * 0.06, canw * 0.06, getRandomRGB(), 5, -1)
    ]
  );
  wire2 = new Wire(0, canh * 0.3, canw, 1);
  wire2.addBirds([
    new Bird(canw * 0.2, 0, canw * 0.05, canw * 0.05, 1, 1),
    new Bird(canw * 0.8, 0, canw * 0.05, canw * 0.05, 1, 2)
  ]);
  levels.push(new Level(player, [wire1, wire2], stone, 12));

  // Level 4
  player = new Player(canw / 2, canh * 0.8, canw * 0.04, canw * 0.04, 10, 0, getRandomRGB(200, 160, 20), getRandomRGB());
  stone = new Stone(player.x, player.y, canw * 0.01, canw * 0.01, 15);
  wire1 = new Wire(0, canh * 0.06, canw, 2,
    [//reflectors
      new Reflector(canw * 0.3, 0, canw * 0.06, canw * 0.06, getRandomRGB(), 4, -1),
      new Reflector(canw * 0.7, 0, canw * 0.06, canw * 0.06, getRandomRGB(), 4, 1)
    ]
  );
  wire2 = new Wire(0, canh * 0.3, canw, 1);
  wire2.addBirds([
    new Bird(canw * 0.5, 0, canw * 0.05, canw * 0.05, 1, 2),
    new Bird(canw * 0.8, 0, canw * 0.05, canw * 0.05, 1, 3)
  ]);
  const wire3 = new Wire(0, canh * 0.5, canw, 1, [], [
    new Current(canw * 0.5, 0, canh * 0.05, canh * 0.05, "white", 2, 1, false, 70),
    new Current(canw * 0.8, 0, canh * 0.05, canh * 0.05, "white", 3, -1, false, 30)
  ]);
  levels.push(new Level(player, [wire1, wire2, wire3], stone, 15));

  // Level 5
  player = new Player(canw / 2, canh * 0.8, canw * 0.04, canw * 0.04, 10, 0, getRandomRGB(200, 160, 20), getRandomRGB());
  stone = new Stone(player.x, player.y, canw * 0.01, canw * 0.01, 15);
  wire1 = new Wire(0, canh * 0.06, canw, 2,
    [//reflectors
      new Reflector(canw * 0.3, 0, canw * 0.06, canw * 0.06, getRandomRGB(), 4, 0),
      new Reflector(canw * 0.7 - canw * 0.03, 0, canw * 0.06, canw * 0.06, getRandomRGB(), 4, 0)
    ]
  );
  wire1.addBirds([
    new Bird(canw * 0.5, 0, canw * 0.03, canw * 0.03, 1, 3, [canw * 0.36, canw * 0.64])
  ]);
  wire2 = new Wire(0, canh * 0.3, canw, 1);
  wire2.addBirds([
    new Bird(canw * 0.5, 0, canw * 0.05, canw * 0.05, 1, 2),
    new Bird(canw * 0.8, 0, canw * 0.05, canw * 0.05, 1, 3),
  ]);
  const wire4 = new Wire(0, canh * 0.5, canw, 1, [], [
    new Current(canw * 0.4, 0, canh * 0.08, canh * 0.05, "white", 2, 1, false, 0),
    new Current(canw * 0.6, 0, canh * 0.08, canh * 0.05, "white", 3, 1, false, 0),
    new Current(canw * 0.8, 0, canh * 0.08, canh * 0.05, "white", 3, 1, false, 0)
  ]);
  levels.push(new Level(player, [wire1, wire2, wire4], stone, 25));

  return levels;
};

const GameParameterMenu = (canw: number, canh: number): Button[] => {
  let pf = new Font("Arial", canw * 0.1);
  const btnPlay = new Button("play", (canw * 0.5) - (pf.size * 4 / 4), canh * 0.5 + pf.size / 4,
    "Play", pf, "white", "rgb(170,245,66)");
  pf = new Font("Consolas", canw * 0.02);
  const btnHelp = new Button("help", (canw - (pf.size * 3)), canh * 0.15, "Help", pf);
  return [btnPlay, btnHelp];
};

const CatapultGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const animationRef = useRef<number>();
  const prevTimeRef = useRef<number>(0);

  const initializeGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = window.innerWidth * 0.7;
    canvas.height = window.innerHeight * 0.7;

    const levels = GameParameterLevels(canvas.width, canvas.height);
    const menuButtons = GameParameterMenu(canvas.width, canvas.height);
    gameRef.current = new Game(canvas, levels, menuButtons);

    // Input handling
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!gameRef.current) return;
      
      const kc = e.keyCode;
      if (kc === 32) { // Space
        if (gameRef.current.gameStarted) {
          if (gameRef.current.levels[gameRef.current.curLevel].gameout) {
            gameRef.current.resetCurrentLevel();
          }
        } else {
          gameRef.current.gameStarted = true;
        }
      } else if (kc === 37) { // Left arrow
        gameRef.current.levels[gameRef.current.curLevel].player.direction = -1;
      } else if (kc === 39) { // Right arrow
        gameRef.current.levels[gameRef.current.curLevel].player.direction = 1;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (!gameRef.current) return;
      
      const kc = e.keyCode;
      if (kc === 37 || kc === 39) {
        gameRef.current.levels[gameRef.current.curLevel].player.direction = 0;
      }
    };

    const handleClick = (e: MouseEvent) => {
      if (!gameRef.current || !canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      gameRef.current.onClick(x, y);
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (!gameRef.current || !gameRef.current.gameStarted) return;
      if (gameRef.current.levelChangeCount < 0) {
        gameRef.current.touching = true;
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (!gameRef.current) return;
      if (gameRef.current.touching && gameRef.current.levelChangeCount < 0) {
        gameRef.current.fire();
      }
      gameRef.current.touching = false;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!gameRef.current || !canvas) return;
      if (gameRef.current.touching && (gameRef.current.touchingTime * 1000) > 100) {
        const rect = canvas.getBoundingClientRect();
        gameRef.current.levels[gameRef.current.curLevel].player.x = e.clientX - rect.left;
      }
    };

    const handleMouseLeave = () => {
      if (!gameRef.current) return;
      if (gameRef.current.touching) {
        gameRef.current.fire();
      }
      gameRef.current.touching = false;
    };

    // Touch events
    const handleTouchStart = (e: TouchEvent) => {
      if (!gameRef.current || !gameRef.current.gameStarted) return;
      if (gameRef.current.levelChangeCount < 0) {
        gameRef.current.touching = true;
      }
      e.preventDefault();
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!gameRef.current) return;
      if (gameRef.current.touching && gameRef.current.levelChangeCount < 0) {
        gameRef.current.fire();
      }
      gameRef.current.touching = false;
      e.preventDefault();
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!gameRef.current || !canvas) return;
      if (gameRef.current.touching && (gameRef.current.touchingTime * 1000) > 100) {
        const rect = canvas.getBoundingClientRect();
        gameRef.current.levels[gameRef.current.curLevel].player.x = e.touches[0].clientX - rect.left;
      }
      e.preventDefault();
    };

    // Add event listeners
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("keyup", handleKeyUp);
    canvas.addEventListener("click", handleClick);
    canvas.addEventListener("mousedown", handleMouseDown);
    canvas.addEventListener("mouseup", handleMouseUp);
    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseleave", handleMouseLeave);
    canvas.addEventListener("touchstart", handleTouchStart, { passive: false });
    canvas.addEventListener("touchend", handleTouchEnd, { passive: false });
    canvas.addEventListener("touchmove", handleTouchMove, { passive: false });

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("keyup", handleKeyUp);
      canvas.removeEventListener("click", handleClick);
      canvas.removeEventListener("mousedown", handleMouseDown);
      canvas.removeEventListener("mouseup", handleMouseUp);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("mouseleave", handleMouseLeave);
      canvas.removeEventListener("touchstart", handleTouchStart);
      canvas.removeEventListener("touchend", handleTouchEnd);
      canvas.removeEventListener("touchmove", handleTouchMove);
    };
  }, []);

  const animate = useCallback((delta: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !gameRef.current) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    gameRef.current.update((delta - prevTimeRef.current) / 1000);
    prevTimeRef.current = delta;
    gameRef.current.draw(ctx);
    animationRef.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    const cleanup = initializeGame();
    
    // Start animation loop
    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      cleanup?.();
    };
  }, [initializeGame, animate]);

  return (
    <div style={{ 
      margin: 0, 
      padding: 0, 
      backgroundColor: 'rgba(10,10,10,0.5)',
      backgroundImage: 'linear-gradient(135deg, rgba(10,10,10,0.2), rgba(10,10,10,0.8))',
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center'
    }}>
      <main style={{ marginTop: '60px', touchAction: 'manipulation' }}>
        <center>
          <div style={{ display: 'inline-flex', alignSelf: 'center', alignItems: 'center', alignContent: 'center' }}>
            <canvas 
              ref={canvasRef} 
              style={{ 
                backgroundColor: 'rgb(118, 122, 126)',
                border: '2px solid #333',
                borderRadius: '8px'
              }}
            />
          </div>
        </center>
      </main>
    </div>
  );
};

export default CatapultGame;