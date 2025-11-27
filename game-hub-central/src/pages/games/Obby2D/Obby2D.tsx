import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Position, Platform, Level, Player, Skin, FadeState } from './types';
import './Obby2D.css';

// SVG Icons
const PauseIcon = () => (
  <svg viewBox="0 0 24 24">
    <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"></path>
  </svg>
);

const ResumeIcon = () => (
  <svg viewBox="0 0 24 24">
    <path d="M8 5v14l11-7z"></path>
  </svg>
);

const RestartIcon = () => (
  <svg viewBox="0 0 24 24">
    <path d="M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"></path>
  </svg>
);

// Levels
const ALL_LEVELS: Level[] = [
  { startPos: { x: 50, y: 450 }, platforms: [ { x: 0, y: 500, width: 200, height: 40, type: 'platform' }, { x: 280, y: 480, width: 100, height: 40, type: 'platform' }, { x: 520, y: 460, width: 100, height: 40, type: 'platform' }, { x: 700, y: 410, width: 50, height: 50, type: 'goal' } ] },
  { startPos: { x: 50, y: 450 }, platforms: [ { x: 0, y: 500, width: 250, height: 40, type: 'platform' }, { x: 280, y: 500, width: 100, height: 20, type: 'lava' }, { x: 450, y: 500, width: 250, height: 40, type: 'platform' }, { x: 750, y: 450, width: 50, height: 50, type: 'goal' } ] },
  { startPos: { x: 50, y: 450 }, platforms: [ { x: 0, y: 500, width: 150, height: 40, type: 'platform' }, { x: 250, y: 440, width: 120, height: 20, type: 'platform' }, { x: 450, y: 380, width: 120, height: 20, type: 'platform' }, { x: 450, y: 320, width: 20, height: 20, type: 'lava' }, { x: 600, y: 260, width: 50, height: 50, type: 'goal' }, ] },
  { startPos: { x: 50, y: 450 }, platforms: [ { x: 0, y: 500, width: 100, height: 40, type: 'platform' }, { x: 220, y: 500, width: 30, height: 20, type: 'platform' }, { x: 400, y: 480, width: 30, height: 30, type: 'platform' }, { x: 580, y: 500, width: 30, height: 20, type: 'platform' }, { x: 750, y: 450, width: 50, height: 50, type: 'goal' } ] },
  { startPos: { x: 50, y: 450 }, platforms: [ { x: 0, y: 500, width: 150, height: 40, type: 'platform' }, { x: 280, y: 480, width: 40, height: 50, type: 'platform' }, { x: 480, y: 460, width: 40, height: 20, type: 'platform' }, { x: 680, y: 440, width: 40, height: 20, type: 'platform' }, { x: 850, y: 390, width: 50, height:30, type: 'goal' }, { x: 0, y: 520, width: 1000, height: 20, type: 'lava' }, ] },
  { startPos: { x: 50, y: 150 }, platforms: [ { x: 0, y: 200, width: 100, height: 40, type: 'platform' }, { x: 200, y: 400, width: 100, height: 20, type: 'platform' }, { x: 450, y: 400, width: 100, height: 20, type: 'platform' }, { x: 475, y: 350, width: 50, height: 50, type: 'saw', moveDist: 0, speed: 0}, { x: 700, y: 330, width: 40, height: 20, type: 'platform' }, { x: 800, y: 220, width: 50, height: 50, type: 'goal' }, { x: 0, y: 520, width: 800, height: 20, type: 'lava' } ] },
  { startPos: { x: 50, y: 450 }, platforms: [ { x: 0, y: 500, width: 100, height: 40, type: 'platform' }, { x: 200, y: 500, width: 500, height: 20, type: 'platform' }, { x: 250, y: 450, width: 50, height: 50, type: 'saw', moveDist: 350, speed: 2.5 }, { x: 780, y: 450, width: 50, height: 50, type: 'goal' }, { x: 0, y: 520, width: 900, height: 20, type: 'lava' } ] },
  { startPos: { x: 50, y: 450 }, platforms: [ { x: 0, y: 500, width: 600, height: 40, type: 'platform' }, { x: 150, y: 440, width: 80, height: 60, type: 'platform' }, { x: 170, y: 390, width: 40, height: 40, type: 'saw', moveDist: 0, speed: 0 }, { x: 350, y: 420, width: 80, height: 80, type: 'lava' }, { x: 500, y: 450, width: 50, height: 50, type: 'goal' } ] },
  { startPos: { x: 50, y: 450 }, platforms: [ { x: 0, y: 500, width: 100, height: 40, type: 'platform' }, { x: 220, y: 400, width: 30, height: 20, type: 'platform' }, { x: 100, y: 300, width: 30, height: 20, type: 'platform' }, { x: 150, y: 250, width: 40, height: 40, type: 'saw', moveDist: -100, speed: 1.5}, { x: 200, y: 200, width: 30, height: 20, type: 'platform' }, { x: 350, y: 150, width: 50, height: 50, type: 'goal' }, { x: 0, y: 520, width: 500, height: 20, type: 'lava' } ] },
  { startPos: { x: 50, y: 100 }, platforms: [ { x: 0, y: 150, width: 100, height: 20, type: 'platform' }, { x: 280, y: 350, width: 80, height: 20, type: 'platform' }, { x: 600, y: 500, width: 50, height: 50, type: 'goal' }, { x: 0, y: 520, width: 800, height: 20, type: 'lava' } ] },
  { startPos: { x: 50, y: 50 }, platforms: [ { x: 0, y: 100, width: 80, height: 40, type: 'platform' }, { x: 240, y: 480, width: 30, height: 20, type: 'platform' }, { x: 460, y: 460, width: 30, height: 20, type: 'platform' }, { x: 300, y: 430, width: 50, height: 50, type: 'saw', moveDist: 100, speed: 3}, { x: 680, y: 440, width: 60, height: 20, type: 'platform' }, { x: 850, y: 390, width: 50, height: 50, type: 'goal' }, { x: 0, y: 520, width: 1000, height: 20, type: 'lava' } ] },
  { startPos: { x: 50, y: 450 }, platforms: [ { x: 0, y: 500, width: 80, height: 40, type: 'platform' }, { x: 250, y: 400, width: 60, height: 20, type: 'platform' }, { x: 150, y: 270, width: 60, height: 20, type: 'platform' }, { x: 150, y: 50, width: 50, height: 50, type: 'goal' }, { x: 0, y: 520, width: 400, height: 20, type: 'lava' } ] },
  { startPos: { x: 50, y: 150 }, platforms: [ { x: 0, y: 200, width: 100, height: 20, type: 'platform' }, { x: 280, y: 200, width: 40, height: 20, type: 'platform' }, { x: 480, y: 400, width: 40, height: 20, type: 'platform' }, { x: 200, y: 150, width: 60, height: 60, type: 'saw', moveDist: 600, speed: 2}, { x: 950, y: 100, width: 50, height: 50, type: 'goal' }, { x: 0, y: 520, width: 1000, height: 20, type: 'lava' } ] },
  { startPos: { x: 50, y: 250 }, platforms: [ { x: 0, y: 300, width: 80, height: 40, type: 'platform' }, { x: 265, y: 200, width: 60, height: 20, type: 'platform' }, { x: 455, y: 100, width: 60, height: 20, type: 'platform' }, { x: 650, y: 150, width: 50, height: 50, type: 'goal' }, { x: 0, y: 520, width: 1000, height: 20, type: 'lava' } ] },
  { startPos: { x: 50, y: 450 }, platforms: [ { x: 0, y: 500, width: 100, height: 40, type: 'platform' }, { x: 250, y: 500, width: 40, height: 40, type: 'alternating', interval: 1.5 }, { x: 450, y: 500, width: 40, height: 40, type: 'alternating', interval: 1.0 }, { x: 650, y: 500, width: 40, height: 40, type: 'alternating', interval: 2.0 }, { x: 800, y: 450, width: 50, height: 50, type: 'goal' }, { x: 0, y: 520, width: 900, height: 20, type: 'lava' } ] },
  { startPos: { x: 50, y: 450 }, platforms: [ { x: 0, y: 500, width: 100, height: 40, type: 'platform' }, { x: 0, y: 400, width: 100, height: 40, type: 'platform' }, { x: 0, y: 300, width: 100, height: 40, type: 'platform' }, { x: 200, y: 300, width: 20, height: 20, type: 'platform' }, { x: 300, y: 300, width: 50, height: 50, type: 'goal' }, { x: 0, y: 520, width: 700, height: 20, type: 'lava' } ] },
  { startPos: { x: 50, y: 450 }, platforms: [ { x: 0, y: 500, width: 100, height: 40, type: 'platform' }, { x: 200, y: 365, width: 80, height: 20, type: 'moving', moveDist: 250, speed: 1.5 }, { x: 300, y: 315, width: 40, height: 40, type: 'saw', moveDist: 0, speed: 0}, { x: 100, y: 235, width: 60, height: 20, type: 'moving', moveDist: -200, speed: 1.0 }, { x: 200, y: 100, width: 50, height: 50, type: 'goal' }, { x: -100, y: 520, width: 600, height: 20, type: 'lava' } ] },
  { startPos: { x: 50, y: 100 }, platforms: [ { x: 0, y: 500, width: 900, height: 40, type: 'platform' }, { x: 100, y: 200, width: 40, height: 300, type: 'platform' }, { x: 250, y: 0, width: 40, height: 350, type: 'platform' }, { x: 180, y: 450, width: 60, height: 60, type: 'saw', moveDist: 0, speed: 0}, { x: 400, y: 200, width: 40, height: 300, type: 'platform' }, { x: 550, y: 0, width: 40, height: 350, type: 'platform' }, { x: 480, y: 450, width: 60, height: 60, type: 'saw', moveDist: 0, speed: 0}, { x: 700, y: 200, width: 40, height: 300, type: 'platform' }, { x: 800, y: 450, width: 50, height: 50, type: 'goal' } ] },
  { startPos: { x: 50, y: 450 }, platforms: [ { x: 0, y: 500, width: 100, height: 40, type: 'platform' }, { x: 200, y: 400, width: 80, height: 20, type: 'alternating', interval: 1.0 }, { x: 350, y: 300, width: 80, height: 20, type: 'alternating', interval: 1.2 }, { x: 200, y: 200, width: 80, height: 20, type: 'alternating', interval: 1.4 }, { x: 350, y: 100, width: 50, height: 50, type: 'goal' }, { x: 0, y: 520, width: 500, height: 20, type: 'lava' } ] },
  { startPos: { x: 50, y: 450 }, platforms: [ { x: 0, y: 500, width: 80, height: 40, type: 'platform' }, { x: 275, y: 480, width: 40, height: 20, type: 'moving', moveDist: 100, speed: 2 }, { x: 400, y: 350, width: 40, height: 20, type: 'moving', moveDist: -80, speed: 1 }, { x: 200, y: 250, width: 100, height: 20, type: 'alternating', interval: 1.2 }, { x: 350, y: 200, width: 50, height: 50, type: 'saw', moveDist: 100, speed: 1}, { x: 495, y: 200, width: 100, height: 40, type: 'platform' }, { x: 600, y: 150, width: 50, height: 40, type: 'goal' }, { x: -100, y: 520, width: 800, height: 20, type: 'lava' } ] }
];

// Skins
const SKINS: { [key: string]: Skin } = {
  the_eyeball: { 
    id: 'the_eyeball', 
    draw: (c, w, h, keys) => { 
      const centerX = w / 2, centerY = h / 2; 
      c.beginPath(); 
      c.arc(centerX, centerY, w / 2, 0, Math.PI * 2); 
      c.fillStyle = '#fff'; 
      c.fill(); 
      c.strokeStyle = '#aaa'; 
      c.lineWidth = 1; 
      c.stroke(); 
      c.beginPath(); 
      c.strokeStyle = '#e74c3c'; 
      c.lineWidth = 0.5; 
      for(let i=0; i<6; i++) { 
        c.moveTo(centerX, centerY); 
        c.lineTo(Math.random()*w, Math.random()*h); 
      } 
      c.stroke(); 
      let pupilX = centerX; 
      if (keys['a'] || keys['arrowleft']) pupilX = centerX * 0.6; 
      if (keys['d'] || keys['arrowright']) pupilX = centerX * 1.4; 
      c.beginPath(); 
      c.arc(pupilX, centerY, w / 3, 0, Math.PI * 2); 
      c.fillStyle = '#3498db'; 
      c.fill(); 
      c.beginPath(); 
      c.arc(pupilX, centerY, w / 6, 0, Math.PI * 2); 
      c.fillStyle = '#000'; 
      c.fill(); 
    }
  },
  nervous_toast: { 
    id: 'nervous_toast', 
    draw: (c, w, h, keys) => { 
      c.fillStyle = '#f3d9a2'; 
      c.strokeStyle = '#c19a6b'; 
      c.lineWidth = w * 0.05; 
      c.beginPath(); 
      c.moveTo(0, h); 
      c.lineTo(0, h * 0.2); 
      c.quadraticCurveTo(0, 0, w * 0.2, 0); 
      c.lineTo(w * 0.8, 0); 
      c.quadraticCurveTo(w, 0, w, h * 0.2); 
      c.lineTo(w, h); 
      c.closePath(); 
      c.fill(); 
      c.stroke(); 
      const jitterX = Math.random() * 2 - 1, jitterY = Math.random() * 2 - 1; 
      c.fillStyle = '#000'; 
      c.beginPath(); 
      c.arc(w * 0.3 + jitterX, h * 0.4, w * 0.1, 0, Math.PI * 2); 
      c.arc(w * 0.7 + jitterX, h * 0.4 + jitterY, w * 0.1, 0, Math.PI * 2); 
      c.fill(); 
      c.beginPath(); 
      c.moveTo(w * 0.3, h * 0.7); 
      c.quadraticCurveTo(w * 0.5, h * 0.6, w * 0.7, h * 0.75); 
      c.strokeStyle = '#000'; 
      c.lineWidth = w * 0.05; 
      c.stroke(); 
    }
  },
  gentleman_slime: { 
    id: 'gentleman_slime', 
    draw: (c, w, h, keys) => { 
      c.fillStyle = 'rgba(46, 204, 113, 0.8)'; 
      c.beginPath(); 
      c.moveTo(0, h); 
      c.lineTo(0, h * 0.5); 
      c.quadraticCurveTo(w * 0.2, h * 0.1, w * 0.5, h * 0.2); 
      c.quadraticCurveTo(w * 0.8, h * 0.3, w, h * 0.5); 
      c.lineTo(w, h); 
      c.closePath(); 
      c.fill(); 
      const eyeX = keys['d'] ? w * 0.65 : w * 0.35; 
      c.strokeStyle = '#f1c40f'; 
      c.lineWidth = w * 0.05; 
      c.beginPath(); 
      c.arc(eyeX, h * 0.5, w * 0.15, 0, Math.PI * 2); 
      c.stroke(); 
      c.fillStyle = '#fff'; 
      c.beginPath(); 
      c.arc(eyeX, h * 0.5, w * 0.1, 0, Math.PI * 2); 
      c.fill(); 
      c.fillStyle = '#000'; 
      c.beginPath(); 
      c.arc(eyeX, h * 0.5, w * 0.05, 0, Math.PI * 2); 
      c.fill(); 
      c.fillStyle = '#34495e'; 
      c.beginPath(); 
      c.moveTo(w * 0.2, h * 0.75); 
      c.quadraticCurveTo(w*0.5, h*0.7, w*0.8, h*0.8); 
      c.quadraticCurveTo(w*0.5, h*0.8, w*0.2, h*0.75); 
      c.fill(); 
    }
  },
  cosmic_orb: { 
    id: 'cosmic_orb', 
    draw: (c, w, h, keys) => { 
      const centerX = w / 2, centerY = h / 2; 
      const grad = c.createRadialGradient(centerX, centerY, w*0.1, centerX, centerY, w*0.5); 
      grad.addColorStop(0, '#ecf0f1'); 
      grad.addColorStop(1, '#9b59b6'); 
      c.fillStyle = grad; 
      c.beginPath(); 
      c.arc(centerX, centerY, w/2, 0, Math.PI*2); 
      c.fill(); 
      const time = Date.now() / 500; 
      c.fillStyle = '#f1c40f'; 
      for(let i=0; i<3; i++){ 
        const angle = time + i * (Math.PI*2/3); 
        const pX = centerX + Math.cos(angle) * w * 0.4; 
        const pY = centerY + Math.sin(angle) * h * 0.4; 
        c.beginPath(); 
        c.arc(pX, pY, w*0.05, 0, Math.PI*2); 
        c.fill(); 
      }
    }
  }
};

// Constants
const GRAVITY = 0.5;
const JUMP_FORCE = -12;
const SPEED = 5;
const TRANSITION_SPEED = 2.0;

const Obby2D: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameContainerRef = useRef<HTMLDivElement>(null);
  
  const [currentLevel, setCurrentLevel] = useState(0);
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [running, setRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [fade, setFade] = useState(0);
  const [fadeState, setFadeState] = useState<FadeState>("none");
  const [nextLevel, setNextLevel] = useState(0);
  const [levelTime, setLevelTime] = useState(0);
  const [currentSkin, setCurrentSkin] = useState<Skin>(SKINS.the_eyeball);
  const [menuTitle, setMenuTitle] = useState("2D Obby Challenge");

  const playerRef = useRef<Player>({
    x: 0, y: 0, w: 42, h: 42, vx: 0, vy: 0, grounded: false, startX: 0, startY: 0
  });

  const keysRef = useRef<Record<string, boolean>>({});
  const animationRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);

  // Drawing functions
  const drawPlatformTexture = useCallback((ctx: CanvasRenderingContext2D, p: Platform) => {
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(p.x, p.y, p.width, p.height);
    ctx.fillStyle = 'rgba(0,0,0,0.1)';
    for(let i = 0; i < p.width; i += 10) {
      for(let j = 0; j < p.height; j += 10) {
        if ((i/10 + j/10) % 2 === 0) {
          ctx.fillRect(p.x + i, p.y + j, 10, 10);
        }
      }
    }
  }, []);

  const drawLavaTexture = useCallback((ctx: CanvasRenderingContext2D, p: Platform) => {
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(p.x, p.y, p.width, p.height);
    ctx.strokeStyle = '#f1c40f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for(let i = 0; i < p.width; i += 5) {
      const yOffset = Math.sin((p.x + i) * 0.1 + levelTime * 5) * 5;
      if(i === 0) ctx.moveTo(p.x + i, p.y + p.height/2 + yOffset);
      else ctx.lineTo(p.x + i, p.y + p.height/2 + yOffset);
    }
    ctx.stroke();
  }, [levelTime]);

  const drawGoalTexture = useCallback((ctx: CanvasRenderingContext2D, p: Platform) => {
    ctx.fillStyle = '#f1c40f';
    ctx.fillRect(p.x, p.y, p.width, p.height);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.save();
    ctx.translate(p.x + p.width/2, p.y + p.height/2);
    for(let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(p.width * 0.6, 0);
      ctx.stroke();
    }
    ctx.restore();
  }, []);

  const drawSaw = useCallback((ctx: CanvasRenderingContext2D, p: Platform) => {
    const centerX = p.x + p.width / 2;
    const centerY = p.y + p.height / 2;
    const radius = p.width / 2;
    
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(levelTime * 10);
    
    ctx.fillStyle = '#bdc3c7';
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#95a5a6';
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const x1 = Math.cos(angle) * radius * 0.8;
      const y1 = Math.sin(angle) * radius * 0.8;
      const x2 = Math.cos(angle + 0.1) * radius * 1.1;
      const y2 = Math.sin(angle + 0.1) * radius * 1.1;
      const x3 = Math.cos(angle + 0.2) * radius * 0.8;
      const y3 = Math.sin(angle + 0.2) * radius * 0.8;
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
    }
    ctx.closePath();
    ctx.fill();
    
    ctx.fillStyle = '#7f8c8d';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
  }, [levelTime]);

  const drawPlayer = useCallback((ctx: CanvasRenderingContext2D, camX: number) => {
    const player = playerRef.current;
    ctx.save();
    ctx.translate(player.x + camX, player.y);
    currentSkin.draw(ctx, player.w, player.h, keysRef.current);
    ctx.restore();
  }, [currentSkin]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw sky gradient
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#87CEEB');
    grad.addColorStop(1, '#ADD8E6');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const player = playerRef.current;
    const camX = -player.x + canvas.width / 2 - player.w / 2;

    // Draw platforms with camera offset
    ctx.save();
    ctx.translate(camX, 0);
    
    platforms.forEach(p => {
      if (p.isAlternating) {
        if (p.active) drawPlatformTexture(ctx, p);
        else drawLavaTexture(ctx, p);
      } else {
        switch(p.type) {
          case 'platform':
          case 'moving':
            drawPlatformTexture(ctx, p);
            break;
          case 'lava':
            drawLavaTexture(ctx, p);
            break;
          case 'goal':
            drawGoalTexture(ctx, p);
            break;
          case 'saw':
            drawSaw(ctx, p);
            break;
        }
      }
    });
    
    ctx.restore();
    
    // Draw player
    drawPlayer(ctx, camX);
  }, [platforms, drawPlatformTexture, drawLavaTexture, drawGoalTexture, drawSaw, drawPlayer]);

  // Game logic functions
  const collides = useCallback((a: { x: number, y: number, w: number, h: number }, b: Platform) => {
    return (a.x < b.x + b.width && a.x + a.w > b.x && a.y < b.y + b.height && a.y + a.h > b.y);
  }, []);

  const resetPlayer = useCallback((x: number, y: number) => {
    playerRef.current = {
      ...playerRef.current,
      x, y, vx: 0, vy: 0, startX: x, startY: y
    };
  }, []);

  const respawn = useCallback(() => {
    const player = playerRef.current;
    resetPlayer(player.startX, player.startY);
  }, [resetPlayer]);

  const startTransition = useCallback((levelIndex: number) => {
    if (transitioning) return;
    setTransitioning(true);
    setFadeState("out");
    setNextLevel(levelIndex);
  }, [transitioning]);

  const handleTransition = useCallback((dt: number) => {
    if (!transitioning) return;
    
    if (fadeState === "out") {
      const newFade = Math.min(1, fade + TRANSITION_SPEED * dt);
      setFade(newFade);
      if (newFade === 1) {
        loadLevel(nextLevel);
        setFadeState("in");
      }
    } else if (fadeState === "in") {
      const newFade = Math.max(0, fade - TRANSITION_SPEED * dt);
      setFade(newFade);
      if (newFade === 0) {
        setTransitioning(false);
        setFadeState("none");
      }
    }
  }, [transitioning, fadeState, fade, nextLevel]);

  const loadLevel = useCallback((i: number) => {
    if (i >= ALL_LEVELS.length) {
      endGame("You Beat All 20 Levels!");
      return;
    }
    
    setCurrentLevel(i);
    const levelData = ALL_LEVELS[i];
    const newPlatforms: Platform[] = [];
    
    levelData.platforms.forEach(p_template => {
      const p = { ...p_template };
      if (p.type === 'alternating' || p.type === 'moving' || p.type === 'saw') {
        p.startX = p.x;
        p.dx = 0;
      }
      if (p.type === 'alternating') {
        p.isAlternating = true;
        p.timer = 0;
        p.active = true;
      }
      newPlatforms.push(p);
    });
    
    setPlatforms(newPlatforms);
    resetPlayer(levelData.startPos.x, levelData.startPos.y);
    setLevelTime(0);
  }, [resetPlayer]);

  const update = useCallback((dt: number) => {
    if (!running || transitioning || isPaused) return;
    
    setLevelTime(prev => prev + dt);
    const currentLevelTime = levelTime + dt;

    // Update platforms
    const updatedPlatforms = platforms.map(p => {
      const newP = { ...p };
      
      if (newP.isAlternating) {
        newP.timer! += dt;
        if (newP.timer! >= newP.interval!) {
          newP.timer = 0;
          newP.active = !newP.active;
        }
      }
      
      if (newP.type === 'moving' || newP.type === 'saw') {
        const oldX = newP.x;
        newP.x = newP.startX! + (newP.moveDist! / 2) + Math.sin(currentLevelTime * newP.speed!) * (newP.moveDist! / 2);
        newP.dx = newP.x - oldX;
      } else {
        newP.dx = 0;
      }
      
      return newP;
    });
    
    setPlatforms(updatedPlatforms);

    const player = playerRef.current;
    const keys = keysRef.current;

    // Handle player movement
    player.vx = 0;
    if (keys['a'] || keys['arrowleft']) player.vx = -SPEED;
    if (keys['d'] || keys['arrowright']) player.vx = SPEED;
    
    if ((keys['w'] || keys['arrowup'] || keys[' ']) && player.grounded) {
      player.vy = JUMP_FORCE;
      player.grounded = false;
    }

    player.vy += GRAVITY * 60 * dt;
    
    let proposedX = player.x + player.vx;
    let proposedY = player.y + player.vy;
    
    player.grounded = false;
    let onMovingPlatform: Platform | null = null;

    // Vertical collision
    updatedPlatforms.forEach(p => {
      if (p.type === 'lava' || p.type === 'saw' || (p.isAlternating && !p.active)) return;
      
      const vHitbox = { x: player.x, y: proposedY, w: player.w, h: player.h };
      if (collides(vHitbox, p)) {
        if (player.vy > 0) {
          proposedY = p.y - player.h;
          player.vy = 0;
          player.grounded = true;
          if (p.type === 'moving') onMovingPlatform = p;
        } else if (player.vy < 0) {
          proposedY = p.y + p.height;
          player.vy = 0;
        }
      }
    });

    if (onMovingPlatform) {
      proposedX += onMovingPlatform.dx!;
    }

    // Horizontal collision
    const hHitbox = { x: proposedX, y: proposedY, w: player.w, h: player.h };
    updatedPlatforms.forEach(p => {
      if (p.type === 'lava' || p.type === 'saw' || (p.isAlternating && !p.active)) return;
      
      if (collides(hHitbox, p)) {
        if (player.vx > 0) proposedX = p.x - player.w;
        else if (player.vx < 0) proposedX = p.x + p.width;
      }
    });

    player.x = proposedX;
    player.y = proposedY;

    // Interaction check
    const iHitbox = { x: player.x, y: player.y, w: player.w, h: player.h + 1 };
    for (let p of updatedPlatforms) {
      if (collides(iHitbox, p)) {
        if (p.type === 'lava' || p.type === 'saw' || (p.isAlternating && !p.active)) {
          respawn();
          return;
        }
        if (p.type === 'goal') {
          startTransition(currentLevel + 1);
          return;
        }
      }
    }

    if (player.y > canvasRef.current!.height + 200) {
      respawn();
    }
  }, [running, transitioning, isPaused, levelTime, platforms, collides, respawn, startTransition, currentLevel]);

  // Game control functions
  const startGame = useCallback(() => {
    setRunning(true);
    setIsPaused(false);
    loadLevel(0);
  }, [loadLevel]);

  const endGame = useCallback((msg: string) => {
    setRunning(false);
    setIsPaused(false);
    setMenuTitle(msg);
  }, []);

  const togglePause = useCallback(() => {
    if (transitioning || !running) return;
    setIsPaused(prev => !prev);
  }, [transitioning, running]);

  const restartLevel = useCallback(() => {
    if (transitioning) return;
    if (isPaused) {
      setIsPaused(false);
    }
    loadLevel(currentLevel);
  }, [transitioning, isPaused, loadLevel, currentLevel]);

  // Input handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      keysRef.current[key] = true;
      
      if (running && !transitioning) {
        if (key === 'p') togglePause();
        if (key === 'r') restartLevel();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [running, transitioning, togglePause, restartLevel]);

  // Touch controls
  const handleTouch = useCallback((key: string, isPressed: boolean) => {
    keysRef.current[key] = isPressed;
  }, []);

  // Game loop
  const gameLoop = useCallback((timestamp: number) => {
    if (!lastTimeRef.current) lastTimeRef.current = timestamp;
    const dt = (timestamp - lastTimeRef.current) / 1000;
    lastTimeRef.current = timestamp;

    if (dt > 0.1) {
      animationRef.current = requestAnimationFrame(gameLoop);
      return;
    }

    handleTransition(dt);
    if (!isPaused) {
      update(dt);
    }
    draw();

    animationRef.current = requestAnimationFrame(gameLoop);
  }, [handleTransition, isPaused, update, draw]);

  // Initialize game loop
  useEffect(() => {
    if (running) {
      animationRef.current = requestAnimationFrame(gameLoop);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [running, gameLoop]);

  // Skin selection
  const setupSkinSelector = useCallback(() => {
    const savedSkinId = localStorage.getItem('selectedSkin');
    if (savedSkinId && SKINS[savedSkinId]) {
      setCurrentSkin(SKINS[savedSkinId]);
    }
  }, []);

  const selectSkin = useCallback((skin: Skin) => {
    setCurrentSkin(skin);
    localStorage.setItem('selectedSkin', skin.id);
  }, []);

  // Resize handler pour s'adapter au conteneur parent
  const resizeGame = useCallback(() => {
    const gameContainer = gameContainerRef.current;
    if (!gameContainer) return;

    const parent = gameContainer.parentElement;
    if (!parent) return;

    const parentWidth = parent.clientWidth;
    const parentHeight = parent.clientHeight;
    
    const gameWidth = 960;
    const gameHeight = 540;
    
    const scale = Math.min(parentWidth / gameWidth, parentHeight / gameHeight);
    
    gameContainer.style.transform = `scale(${scale})`;
    gameContainer.style.left = `${(parentWidth - gameWidth * scale) / 2}px`;
    gameContainer.style.top = `${(parentHeight - gameHeight * scale) / 2}px`;
  }, []);

  useEffect(() => {
    setupSkinSelector();
    
    // Redimensionner après un délai pour s'assurer que le DOM est chargé
    const timer = setTimeout(resizeGame, 100);
    
    window.addEventListener('resize', resizeGame);
    return () => {
      window.removeEventListener('resize', resizeGame);
      clearTimeout(timer);
    };
  }, [setupSkinSelector, resizeGame]);

  // Redimensionner quand le jeu devient actif
  useEffect(() => {
    if (running) {
      resizeGame();
    }
  }, [running, resizeGame]);

  return (
    <div className="obby-container" style={{ width: '100%', height: '100%', position: 'relative' }}>
      <div ref={gameContainerRef} className="game-container" style={{ position: 'absolute' }}>
        <canvas 
          ref={canvasRef} 
          className="game-canvas"
          width={960}
          height={540}
        />
        
        <div className="ui-overlay">
          <div className="level-indicator">Level: {currentLevel + 1}</div>
          
          <div className={`in-game-controls ${!running ? 'hidden' : ''}`}>
            <button className="ig-btn" onClick={togglePause}>
              {isPaused ? "Resume (P)" : "Pause (P)"}
            </button>
            <button className="ig-btn" onClick={restartLevel}>
              Restart (R)
            </button>
          </div>
          
          <div className={`mobile-game-controls ${!running ? 'hidden' : ''}`}>
            <button className="ig-btn" onClick={togglePause}>
              {isPaused ? <ResumeIcon /> : <PauseIcon />}
            </button>
            <button className="ig-btn" onClick={restartLevel}>
              <RestartIcon />
            </button>
          </div>
          
          <div className="mobile-controls">
            <div className="control-area move-controls">
              <div 
                className="control-btn"
                onTouchStart={(e) => { e.preventDefault(); handleTouch('a', true); }}
                onTouchEnd={() => handleTouch('a', false)}
              >
                ‹
              </div>
              <div 
                className="control-btn"
                onTouchStart={(e) => { e.preventDefault(); handleTouch('d', true); }}
                onTouchEnd={() => handleTouch('d', false)}
              >
                ›
              </div>
            </div>
            <div className="control-area jump-control">
              <div 
                className="control-btn jump-btn"
                onTouchStart={(e) => { e.preventDefault(); handleTouch(' ', true); }}
                onTouchEnd={() => handleTouch(' ', false)}
              >
                ▲
              </div>
            </div>
          </div>
        </div>
        
        <div className={`menu ${running ? 'hidden' : ''}`}>
          <h1>{menuTitle}</h1>
          <p>Use arrow keys or A/D to move, and W or Space to jump.</p>
          <div className="skin-selector-container">
            {Object.values(SKINS).map(skin => (
              <div
                key={skin.id}
                className={`skin-choice ${currentSkin.id === skin.id ? 'selected' : ''}`}
                onClick={() => selectSkin(skin)}
              >
                <canvas width={42} height={42} ref={canvas => {
                  if (canvas) {
                    const ctx = canvas.getContext('2d');
                    if (ctx) skin.draw(ctx, 42, 42, {});
                  }
                }} />
              </div>
            ))}
          </div>
          <button className="start-button" onClick={startGame}>
            {menuTitle.includes("Beat") ? "Play Again" : "Start Game"}
          </button>
        </div>
        
        <div 
          className="transition-overlay" 
          style={{ opacity: fade }}
        />
        
        <div className={`pause-overlay ${!isPaused ? 'hidden' : ''}`}>
          PAUSED
        </div>
      </div>
    </div>
  );
};

export default Obby2D;