import React, { useEffect, useRef, useState } from "react";

/* --------------------------------------------------------------------------
  Games Big Pack - Single React file with 10 compact playable games.
  - Modern single interface, sidebar navigation, responsive.
  - Each game is implemented inside a compact component for clarity.
  - Not production-grade but playable and easy to extend.
--------------------------------------------------------------------------*/

/* --------------------------- Shared UI pieces --------------------------- */
const Sidebar = ({ game, setGame }) => {
  const items = [
  
    { id: "pong", label: "Pong" },
    { id: "breakout", label: "Breakout" },
    { id: "dino", label: "Dino (T-Rex)" },
    { id: "2048", label: "2048" },
    { id: "connect4", label: "Puissance-4" },
    { id: "space", label: "Space Invaders" },
    { id: "car", label: "Car Racing (Dodge)" },
    { id: "sudoku", label: "Sudoku" },
    { id: "aim", label: "Aim Trainer" },
  ];

  return (
    <aside className="sidebar">
      <div className="logo">🎮 GameBox — Pack</div>
      <nav className="menu">
        {items.map((it) => (
          <button
            key={it.id}
            onClick={() => setGame(it.id)}
            className={`menu-btn ${game === it.id ? "active" : ""}`}
          >
            {it.label}
          </button>
        ))}
      </nav>
      <div style={{ marginTop: "auto", fontSize: 12, color: "var(--muted)" }}>
        Pack: 10 jeux • Mode sombre • Local
      </div>
    </aside>
  );
};

const Card = ({ title, children }) => (
  <div className="card">
    <h2>{title}</h2>
    <div>{children}</div>
  </div>
);


/* ------------------------------- GAME: Pong ------------------------------ */
/* simple pong with player vs simple AI */
function Pong() {
  const canvasRef = useRef();
  const [running, setRunning] = useState(false);
  const [score, setScore] = useState({ p: 0, ai: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = 640, H = 360;
    canvas.width = W; canvas.height = H;

    let raf;
    let ball = { x: W / 2, y: H / 2, vx: 3, vy: 2, r: 8 };
    let paddle = { x: 20, y: H / 2 - 40, w: 10, h: 80 };
    let paddleAI = { x: W - 30, y: H / 2 - 40, w: 10, h: 80 };
    let mouseY = H / 2;
    let runningLocal = running;

    const resetBall = (dir = 1) => {
      ball.x = W / 2; ball.y = H / 2;
      ball.vx = 3 * dir; ball.vy = 2 * (Math.random() > 0.5 ? 1 : -1);
    };

    function draw() {
      ctx.fillStyle = "#071025"; ctx.fillRect(0, 0, W, H);
      // center line
      ctx.fillStyle = "#254e7b"; ctx.fillRect(W/2-1, 0, 2, H);
      // paddles
      ctx.fillStyle = "#60a5fa";
      ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
      ctx.fillRect(paddleAI.x, paddleAI.y, paddleAI.w, paddleAI.h);
      // ball
      ctx.beginPath(); ctx.fillStyle = "#fb923c";
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
      // score
      ctx.fillStyle = "white"; ctx.font = "20px monospace";
      ctx.fillText(score.p, W/2 - 40, 30); ctx.fillText(score.ai, W/2 + 30, 30);
    }

    function step() {
      if (!runningLocal) { draw(); raf = requestAnimationFrame(step); return; }
      // ball
      ball.x += ball.vx; ball.y += ball.vy;
      if (ball.y - ball.r < 0 || ball.y + ball.r > H) ball.vy *= -1;
      // paddle collision
      if (ball.x - ball.r < paddle.x + paddle.w) {
        if (ball.y > paddle.y && ball.y < paddle.y + paddle.h) {
          ball.vx = -ball.vx; ball.x = paddle.x + paddle.w + ball.r;
        }
      }
      if (ball.x + ball.r > paddleAI.x) {
        if (ball.y > paddleAI.y && ball.y < paddleAI.y + paddleAI.h) {
          ball.vx = -ball.vx; ball.x = paddleAI.x - ball.r;
        }
      }
      // score
      if (ball.x < 0) { setScore((s)=>({p:s.p, ai:s.ai+1})); resetBall(1); runningLocal=false; setRunning(false); }
      if (ball.x > W) { setScore((s)=>({p:s.p+1, ai:s.ai})); resetBall(-1); runningLocal=false; setRunning(false); }

      // simple AI follow
      const centerAI = paddleAI.y + paddleAI.h/2;
      if (centerAI < ball.y) paddleAI.y += 2;
      else paddleAI.y -= 2;
      // clamp
      paddleAI.y = Math.max(0, Math.min(H - paddleAI.h, paddleAI.y));

      draw();
      raf = requestAnimationFrame(step);
    }

    function onMove(e) {
      const rect = canvas.getBoundingClientRect();
      const y = ((e.clientY || (e.touches && e.touches[0].clientY)) - rect.top);
      paddle.y = Math.max(0, Math.min(H - paddle.h, y - paddle.h / 2));
    }
    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("touchmove", onMove);
    raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("touchmove", onMove);
    };
    // eslint-disable-next-line
  }, [running, canvasRef]);

  return (
    <Card title="Pong (Player vs AI)">
      <p style={{ color: "var(--muted)" }}>Déplace la souris / finger pour contrôler la raquette.</p>
      <canvas ref={canvasRef} style={{ width: "100%", maxWidth: 800, height: 420, borderRadius: 12, marginTop: 8 }} />
      <div style={{ marginTop: 8 }}>
        <button onClick={() => setRunning((r) => !r)} className="ctrl">{running ? "Pause" : "Start"}</button>
        <button onClick={() => window.location.reload()} className="ctrl">Reset</button>
      </div>
    </Card>
  );
}

/* ----------------------------- GAME: Breakout --------------------------- */
/* simple breakout with bricks and paddle */
function Breakout() {
  const canvasRef = useRef();
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = 640, H = 420;
    canvas.width = W; canvas.height = H;
    let raf;
    let ball = { x: W/2, y: H - 60, vx: 3, vy: -3, r: 8 };
    let paddle = { w: 100, h: 12, x: W/2 - 50, y: H - 40 };
    let cols = 8, rows = 4;
    let bricks = [];
    let runningLocal = running;
    function initBricks() {
      bricks = [];
      const bw = (W - 80) / cols, bh = 18;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          bricks.push({ x: 40 + c * bw, y: 40 + r * (bh + 8), w: bw - 8, h: bh, alive: true });
        }
      }
    }
    initBricks();

    function draw() {
      ctx.fillStyle = "#071025"; ctx.fillRect(0,0,W,H);
      // bricks
      for (let b of bricks) if (b.alive) {
        ctx.fillStyle = "#ef4444"; ctx.fillRect(b.x, b.y, b.w, b.h);
      }
      // paddle
      ctx.fillStyle = "#60a5fa"; ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
      // ball
      ctx.beginPath(); ctx.fillStyle = "#fbbf24"; ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI*2); ctx.fill();
    }

    function step() {
      if (!runningLocal) { draw(); raf = requestAnimationFrame(step); return; }
      ball.x += ball.vx; ball.y += ball.vy;
      // wall
      if (ball.x - ball.r < 0 || ball.x + ball.r > W) ball.vx *= -1;
      if (ball.y - ball.r < 0) ball.vy *= -1;
      // paddle
      if (ball.y + ball.r > paddle.y && ball.x > paddle.x && ball.x < paddle.x + paddle.w) {
        ball.vy *= -1; ball.y = paddle.y - ball.r;
      }
      // bricks
      for (let b of bricks) if (b.alive) {
        if (ball.x > b.x && ball.x < b.x + b.w && ball.y - ball.r < b.y + b.h && ball.y + ball.r > b.y) {
          b.alive = false; ball.vy *= -1;
        }
      }
      // lose
      if (ball.y - ball.r > H) { runningLocal = false; setRunning(false); }
      draw();
      raf = requestAnimationFrame(step);
    }

    function onMove(e) {
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX || (e.touches && e.touches[0].clientX)) - rect.left);
      paddle.x = Math.max(0, Math.min(W - paddle.w, x - paddle.w / 2));
    }

    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("touchmove", onMove);
    raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("touchmove", onMove);
    };
    // eslint-disable-next-line
  }, [running]);

  return (
    <Card title="Breakout (Casse-brique)">
      <p style={{ color: "var(--muted)" }}>Déplace la souris pour déplacer la palette.</p>
      <canvas ref={canvasRef} style={{ width: "100%", maxWidth: 840, height: 480, borderRadius: 12, marginTop: 8 }} />
      <div style={{ marginTop: 8 }}>
        <button onClick={() => setRunning((r) => !r)} className="ctrl">{running ? "Pause" : "Start"}</button>
        <button onClick={() => window.location.reload()} className="ctrl">Reset</button>
      </div>
    </Card>
  );
}

/* ------------------------------- GAME: Dino ------------------------------ */
/* simple runner: press space to jump over obstacles */
function Dino() {
  const canvasRef = useRef();
  const [running, setRunning] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = 720, H = 200;
    canvas.width = W; canvas.height = H;
    let raf;
    let dino = { x: 60, y: H - 28, vy: 0, onGround: true };
    let obstacles = [];
    let frame = 0;
    let runningLocal = running;
    setScore(0);

    function reset() {
      dino = { x: 60, y: H - 28, vy: 0, onGround: true };
      obstacles = [];
      frame = 0;
      setScore(0);
    }

    function step() {
      frame++;
      if (runningLocal) {
        dino.vy += 0.8;
        dino.y += dino.vy;
        if (dino.y >= H - 28) { dino.y = H - 28; dino.vy = 0; dino.onGround = true; }
        if (frame % 100 === 0) obstacles.push({ x: W, w: 18 + Math.random() * 14 });
        for (let o of obstacles) o.x -= 6;
        if (obstacles.length && obstacles[0].x < -50) { obstacles.shift(); setScore((s)=>s+1); }
        // collision
        for (let o of obstacles) {
          if (dino.x + 24 > o.x && dino.x < o.x + o.w && dino.y + 24 > H - 28 - 6) {
            runningLocal = false; setRunning(false);
          }
        }
      }
      draw();
      raf = requestAnimationFrame(step);
    }

    function draw() {
      ctx.fillStyle = "#0b1220"; ctx.fillRect(0,0,W,H);
      // ground
      ctx.fillStyle = "#0f1724"; ctx.fillRect(0, H - 20, W, 20);
      // dino
      ctx.fillStyle = "#eab308"; ctx.fillRect(dino.x, dino.y - 24, 24, 24);
      // obstacles
      ctx.fillStyle = "#ef4444";
      for (let o of obstacles) ctx.fillRect(o.x, H - 20 - 16, o.w, 16);
      // score
      ctx.fillStyle = "white"; ctx.font = "18px monospace"; ctx.fillText("Score: " + score, 12, 20);
      if (!runningLocal) {
        ctx.fillStyle = "rgba(0,0,0,0.5)"; ctx.fillRect(W/2 - 160, 60, 320, 60);
        ctx.fillStyle = "white"; ctx.textAlign = "center";
        ctx.fillText("Space pour sauter / Clique pour démarrer", W/2, 95);
        ctx.textAlign = "start";
      }
    }

    function jump() {
      if (!runningLocal) { runningLocal = true; setRunning(true); reset(); }
      if (dino.onGround) { dino.vy = -12; dino.onGround = false; }
    }

    function onKey(e) { if (e.code === "Space") { e.preventDefault(); jump(); } }
    canvas.addEventListener("mousedown", jump);
    window.addEventListener("keydown", onKey);
    raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("mousedown", jump);
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line
  }, [running]);

  return (
    <Card title="Dino (Runner)">
      <p style={{ color: "var(--muted)" }}>Space / Clique pour sauter</p>
      <canvas ref={canvasRef} style={{ width: "100%", maxWidth: 820, height: 240, borderRadius: 12, marginTop: 8 }} />
      <div style={{ marginTop: 8 }}>
        <button onClick={() => setRunning((r) => !r)} className="ctrl">{running ? "Pause" : "Start"}</button>
        <button onClick={() => window.location.reload()} className="ctrl">Reset</button>
      </div>
    </Card>
  );
}

/* ------------------------------- GAME: 2048 ------------------------------ */
/* Compact 2048 playable implementation */
function Game2048() {
  const [grid, setGrid] = useState([]);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const g = [
      [0,0,0,0],
      [0,0,0,0],
      [0,0,0,0],
      [0,0,0,0],
    ];
    function addRandom(gridLocal) {
      const empties = [];
      for (let r=0;r<4;r++) for (let c=0;c<4;c++) if (gridLocal[r][c]===0) empties.push([r,c]);
      if (!empties.length) return gridLocal;
      const [r,c] = empties[Math.floor(Math.random()*empties.length)];
      gridLocal[r][c] = Math.random() < 0.9 ? 2 : 4;
      return gridLocal;
    }
    addRandom(g); addRandom(g);
    setGrid(g);
    setScore(0);
  }, []);

  useEffect(() => {
    function move(dir) {
      setGrid((prev) => {
        let moved=false;
        let s=0;
        const rotate = (m) => m[0].map((_,i)=>m.map(row=>row[i]).reverse());
        const rotBack = (m) => m[0].map((_,i)=>m.map(row=>row[row.length-1-i]));
        let gridLocal = prev.map(r=>r.slice());
        // turn grid so that we can always move left
        if (dir==="up") gridLocal = rotBack(gridLocal);
        if (dir==="down") gridLocal = rotate(gridLocal);
        if (dir==="right") { for (let r=0;r<4;r++) gridLocal[r] = gridLocal[r].reverse(); }

        // move left logic
        for (let r=0;r<4;r++){
          let row = gridLocal[r].filter(x=>x!==0);
          for (let i=0;i<row.length-1;i++){
            if (row[i]===row[i+1]) { row[i]*=2; s+=row[i]; row.splice(i+1,1); }
          }
          while (row.length<4) row.push(0);
          for (let c=0;c<4;c++) if (gridLocal[r][c]!==row[c]) moved=true;
          gridLocal[r]=row;
        }

        // undo rotations
        if (dir==="right") for (let r=0;r<4;r++) gridLocal[r]=gridLocal[r].reverse();
        if (dir==="down") gridLocal = rotate(gridLocal);
        if (dir==="up") gridLocal = rotBack(gridLocal);

        if (moved) {
          // add new tile
          const empties=[];
          for (let r=0;r<4;r++) for (let c=0;c<4;c++) if (gridLocal[r][c]===0) empties.push([r,c]);
          if (empties.length) {
            const [rr,cc] = empties[Math.floor(Math.random()*empties.length)];
            gridLocal[rr][cc] = Math.random() < 0.9 ? 2 : 4;
          }
          setScore((sc)=>sc+s);
        }
        return gridLocal;
      });
    }

    function onKey(e) {
      if (["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code)){
        e.preventDefault();
        const map = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };
        move(map[e.code]);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function restart() {
    window.location.reload();
  }

  return (
    <Card title="2048">
      <p style={{ color: "var(--muted)" }}>Utilise les flèches pour déplacer les tuiles.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, width: 360, marginTop: 12 }}>
        {grid.flat().map((v,i)=>(
          <div key={i} className="tile">{v===0 ? "" : v}</div>
        ))}
      </div>
      <div style={{ marginTop: 12 }}>
        <span style={{ marginRight: 12 }}>Score: {score}</span>
        <button onClick={restart} className="ctrl">Restart</button>
      </div>
    </Card>
  );
}

/* --------------------------- GAME: Connect4 ----------------------------- */
function Connect4() {
  const rows = 6, cols = 7;
  const [board, setBoard] = useState(() => Array.from({length: rows}, ()=>Array(cols).fill(0)));
  const [turn, setTurn] = useState(1);
  const [winner, setWinner] = useState(0);

  function drop(col) {
    if (winner) return;
    const b = board.map(r=>r.slice());
    for (let r = rows-1; r >= 0; r--) {
      if (b[r][col] === 0) {
        b[r][col] = turn;
        setBoard(b);
        setTurn(turn===1?2:1);
        const w = checkWin(b);
        if (w) setWinner(w);
        return;
      }
    }
  }

  function checkWin(b) {
    // horizontal, vertical, diagonal
    for (let r=0;r<rows;r++) for (let c=0;c<cols;c++) {
      const p = b[r][c]; if (!p) continue;
      // check right
      if (c+3<cols && p===b[r][c+1] && p===b[r][c+2] && p===b[r][c+3]) return p;
      // down
      if (r+3<rows && p===b[r+1][c] && p===b[r+2][c] && p===b[r+3][c]) return p;
      // diag down-right
      if (r+3<rows && c+3<cols && p===b[r+1][c+1] && p===b[r+2][c+2] && p===b[r+3][c+3]) return p;
      // diag down-left
      if (r+3<rows && c-3>=0 && p===b[r+1][c-1] && p===b[r+2][c-2] && p===b[r+3][c-3]) return p;
    }
    return 0;
  }

  function reset() { setBoard(Array.from({length: rows}, ()=>Array(cols).fill(0))); setTurn(1); setWinner(0); }

  return (
    <Card title="Puissance-4">
      <p style={{ color: "var(--muted)" }}>Clique en haut des colonnes pour déposer.</p>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols},48px)`, gap: 8, marginTop: 12 }}>
        {Array.from({length: cols}).map((_,c)=>(
          <button key={c} onClick={()=>drop(c)} className="colBtn" />
        ))}
        <div style={{ gridColumn: `1 / span ${cols}` }} />
        {board.flat().map((cell, idx) => {
          const r = Math.floor(idx/cols), c = idx%cols;
          return <div key={idx} className="cf-cell">{cell===0 ? "" : cell===1 ? <div className="disc red" /> : <div className="disc blue" />}</div>;
        })}
      </div>
      <div style={{ marginTop: 12 }}>
        {winner ? <b>Gagnant: Joueur {winner}</b> : <span>Tour: Joueur {turn}</span>}
        <div style={{ marginTop: 8 }}>
          <button onClick={reset} className="ctrl">Restart</button>
        </div>
      </div>
    </Card>
  );
}

/* -------------------------- GAME: Space Invaders ------------------------ */
/* simplified space invaders: move and shoot */
function SpaceInvaders() {
  const canvasRef = useRef();
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = 640, H = 420;
    canvas.width = W; canvas.height = H;
    let raf;
    let player = { x: W/2, y: H - 40, w: 40 };
    let bullets = [];
    let enemies = [];
    let frame = 0;
    let runningLocal = running;

    function initEnemies() {
      enemies = [];
      for (let r=0;r<3;r++) for (let c=0;c<8;c++) enemies.push({ x: 60 + c*60, y: 40 + r*40, w: 34, h: 28, alive: true });
    }
    initEnemies();

    function draw() {
      ctx.fillStyle = "#071025"; ctx.fillRect(0,0,W,H);
      // player
      ctx.fillStyle = "#60a5fa"; ctx.fillRect(player.x - player.w/2, player.y, player.w, 10);
      // bullets
      ctx.fillStyle = "#f97316"; for (let b of bullets) ctx.fillRect(b.x-2, b.y, 4, 10);
      // enemies
      ctx.fillStyle = "#4ade80"; for (let e of enemies) if (e.alive) ctx.fillRect(e.x, e.y, e.w, e.h);
    }

    function step() {
      frame++;
      if (!runningLocal) { draw(); raf = requestAnimationFrame(step); return; }
      // bullets
      for (let b of bullets) b.y -= 6;
      bullets = bullets.filter(b=>b.y > 0);
      // collisions
      for (let b of bullets) for (let e of enemies) if (e.alive) {
        if (b.x > e.x && b.x < e.x + e.w && b.y < e.y + e.h && b.y > e.y) { e.alive = false; b.y = -100; }
      }
      // move enemies slowly
      if (frame % 60 === 0) {
        for (let e of enemies) if (e.alive) e.x += (Math.random()>0.5?10:-10);
      }
      draw();
      raf = requestAnimationFrame(step);
    }

    function shoot() {
      bullets.push({ x: player.x, y: player.y - 10 });
    }
    function move(x) { player.x = Math.max(20, Math.min(W-20, x)); }

    function onKey(e) {
      if (e.code === "ArrowLeft") move(player.x - 20);
      if (e.code === "ArrowRight") move(player.x + 20);
      if (e.code === "Space") shoot();
      if (e.code === "KeyS") setRunning((r)=>!r);
    }
    window.addEventListener("keydown", onKey);
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("keydown", onKey); };
    // eslint-disable-next-line
  }, [running]);

  return (
    <Card title="Space Invaders (simplifié)">
      <p style={{ color: "var(--muted)" }}>Flèches = déplacer, Space = tirer, S = start/pause</p>
      <canvas ref={canvasRef} style={{ width: "100%", maxWidth: 820, height: 480, borderRadius: 12, marginTop: 8 }} />
      <div style={{ marginTop: 8 }}>
        <button onClick={() => setRunning((r)=>!r)} className="ctrl">{running ? "Pause" : "Start"}</button>
        <button onClick={() => window.location.reload()} className="ctrl">Reset</button>
      </div>
    </Card>
  );
}

/* --------------------------- GAME: Car Racing --------------------------- */
/* simple dodge game: move left/right to avoid obstacles */
function CarRacing() {
  const canvasRef = useRef();
  const [running, setRunning] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = 360, H = 600;
    canvas.width = W; canvas.height = H;
    let raf;
    let car = { x: W/2 - 18, y: H - 120, w: 36, h: 60 };
    let obs = [];
    let frame = 0;
    let runningLocal = running;
    setScore(0);

    function step() {
      frame++;
      if (runningLocal) {
        if (frame % 60 === 0) obs.push({ x: 40 + Math.random() * (W - 80), y: -80, w: 40, h: 60 });
        for (let o of obs) o.y += 5;
        if (obs.length && obs[0].y > H) { obs.shift(); setScore(s=>s+1); }
        // collision
        for (let o of obs) {
          if (o.x < car.x + car.w && o.x + o.w > car.x && o.y < car.y + car.h && o.y + o.h > car.y) {
            runningLocal = false; setRunning(false);
          }
        }
      }
      draw();
      raf = requestAnimationFrame(step);
    }

    function draw() {
      ctx.fillStyle = "#071025"; ctx.fillRect(0,0,W,H);
      // road
      ctx.fillStyle = "#111827"; ctx.fillRect(30,0,W-60,H);
      // car
      ctx.fillStyle = "#f97316"; ctx.fillRect(car.x, car.y, car.w, car.h);
      // obstacles
      ctx.fillStyle = "#ef4444";
      for (let o of obs) ctx.fillRect(o.x, o.y, o.w, o.h);
      ctx.fillStyle = "white"; ctx.font = "18px monospace"; ctx.fillText("Score: "+score, 10, 20);
      if (!runningLocal) {
        ctx.fillStyle = "rgba(0,0,0,0.5)"; ctx.fillRect(W/2 - 120, H/2 - 40, 240, 80);
        ctx.fillStyle = "white"; ctx.textAlign = "center"; ctx.fillText("← → pour bouger • Clique pour démarrer", W/2, H/2);
        ctx.textAlign = "start";
      }
    }

    function onKey(e) {
      if (e.code === "ArrowLeft") car.x = Math.max(40, car.x - 40);
      if (e.code === "ArrowRight") car.x = Math.min(W - 40 - car.w, car.x + 40);
      if (e.code === "Space") { runningLocal = true; setRunning(true); }
    }
    window.addEventListener("keydown", onKey);
    canvas.addEventListener("mousedown", () => { setRunning(true); });
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("keydown", onKey); };
    // eslint-disable-next-line
  }, [running]);

  return (
    <Card title="Car Racing (Dodge)">
      <p style={{ color: "var(--muted)" }}>Flèches gauche/droite pour bouger</p>
      <canvas ref={canvasRef} style={{ width: "100%", maxWidth: 360, height: 600, borderRadius: 12, marginTop: 8 }} />
      <div style={{ marginTop: 8 }}>
        <span style={{ marginRight: 12 }}>Score: {score}</span>
        <button onClick={() => setRunning((r)=>!r)} className="ctrl">{running ? "Pause" : "Start"}</button>
      </div>
    </Card>
  );
}

/* ----------------------------- GAME: Sudoku ----------------------------- */
/* Provide a fixed puzzle + simple UI, no solver (user fills) */
function Sudoku() {
  const preset = [
    [5,3,0, 0,7,0, 0,0,0],
    [6,0,0, 1,9,5, 0,0,0],
    [0,9,8, 0,0,0, 0,6,0],

    [8,0,0, 0,6,0, 0,0,3],
    [4,0,0, 8,0,3, 0,0,1],
    [7,0,0, 0,2,0, 0,0,6],

    [0,6,0, 0,0,0, 2,8,0],
    [0,0,0, 4,1,9, 0,0,5],
    [0,0,0, 0,8,0, 0,7,9],
  ];
  const [grid, setGrid] = useState(preset);
  const [message, setMessage] = useState("");

  function setCell(r,c,v) {
    if (preset[r][c] !== 0) return;
    const g = grid.map(row => row.slice());
    g[r][c] = v;
    setGrid(g);
  }

  function reset() { setGrid(preset.map(r=>r.slice())); setMessage(""); }
  function check() {
    // very quick check: rows columns boxes each must contain 1..9
    const ok = (arr) => {
      const s = new Set(arr);
      for (let i=1;i<=9;i++) if (!s.has(i)) return false;
      return true;
    }
    for (let r=0;r<9;r++) if (!ok(grid[r])) { setMessage("Erreur dans une ligne"); return; }
    for (let c=0;c<9;c++) {
      const col = []; for (let r=0;r<9;r++) col.push(grid[r][c]); if (!ok(col)) { setMessage("Erreur dans une colonne"); return; }
    }
    for (let br=0;br<3;br++) for (let bc=0;bc<3;bc++) {
      const block=[];
      for (let r=0;r<3;r++) for (let c=0;c<3;c++) block.push(grid[br*3+r][bc*3+c]);
      if (!ok(block)) { setMessage("Erreur dans un bloc"); return; }
    }
    setMessage("Bravo ! Solution correcte (ou cohérente)");
  }

  return (
    <Card title="Sudoku (puzzle)">
      <p style={{ color: "var(--muted)" }}>Clique sur une case vide et choisis un chiffre.</p>
      <div style={{ marginTop: 12 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(9,40px)", gap: 4 }}>
          {grid.flat().map((v, idx) => {
            const r = Math.floor(idx / 9), c = idx % 9;
            const isPreset = preset[r][c] !== 0;
            return (
              <div key={idx} className={`sud-cell ${isPreset ? "preset" : ""}`} onClick={() => {
                if (isPreset) return;
                const val = prompt("Entrez un chiffre 1-9 (0 pour effacer):", v || "");
                if (val === null) return;
                const n = parseInt(val || "0", 10);
                if (isNaN(n) || n<0 || n>9) return alert("Valeur invalide");
                setCell(r,c,n);
              }}>
                {v === 0 ? "" : v}
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 10 }}>
          <button onClick={check} className="ctrl">Vérifier</button>
          <button onClick={reset} className="ctrl">Reset</button>
          <div style={{ marginTop: 8, color: "var(--muted)" }}>{message}</div>
        </div>
      </div>
    </Card>
  );
}

/* -------------------------- GAME: Aim Trainer --------------------------- */
/* Click targets that appear randomly, simple scoring */
function AimTrainer() {
  const [targets, setTargets] = useState([]);
  const [score, setScore] = useState(0);
  const [running, setRunning] = useState(false);
  const areaRef = useRef();

  useEffect(() => {
    let t;
    if (running) {
      setScore(0);
      setTargets([]);
      t = setInterval(() => {
        setTargets((prev) => {
          const rect = areaRef.current?.getBoundingClientRect();
          const W = rect?.width || 600, H = rect?.height || 300;
          const x = Math.random() * (W - 60) + 30;
          const y = Math.random() * (H - 60) + 30;
          return [...prev, { id: Date.now() + Math.random(), x, y }];
        });
      }, 700);
    }
    return () => clearInterval(t);
  }, [running]);

  function hit(id) {
    setTargets((t) => t.filter(tt => tt.id !== id));
    setScore(s => s + 1);
  }

  return (
    <Card title="Aim Trainer">
      <p style={{ color: "var(--muted)" }}>Clique sur les cibles qui apparaissent.</p>
      <div ref={areaRef} className="aim-area">
        {targets.map(t => (
          <div key={t.id} className="target" style={{ left: t.x, top: t.y }} onClick={() => hit(t.id)} />
        ))}
      </div>
      <div style={{ marginTop: 8 }}>
        <span style={{ marginRight: 12 }}>Score: {score}</span>
        <button onClick={() => setRunning(r => !r)} className="ctrl">{running ? "Stop" : "Start"}</button>
        <button onClick={() => { setTargets([]); setScore(0); }} className="ctrl">Reset</button>
      </div>
    </Card>
  );
}

/* ----------------------------- Main Component --------------------------- */
export default function GamesBigPack() {
  const [game, setGame] = useState("flappy");

  return (
    <div className="appWrap">
      <Sidebar game={game} setGame={setGame} />
      <main className="mainContent">
      
        {game === "pong" && <Pong />}
        {game === "breakout" && <Breakout />}
        {game === "dino" && <Dino />}
        {game === "2048" && <Game2048 />}
        {game === "connect4" && <Connect4 />}
        {game === "space" && <SpaceInvaders />}
        {game === "car" && <CarRacing />}
        {game === "sudoku" && <Sudoku />}
        {game === "aim" && <AimTrainer />}
      </main>

      {/* Inline Styles for modern look */}
      <style>{`
        :root {
          --bg: #071025;
          --card: rgba(255,255,255,0.04);
          --muted: #94a3b8;
          --accent: #ef4444;
        }
        *{box-sizing:border-box}
        body,html,#root{height:100%}
        .appWrap{
          display:flex;
          min-height:100vh;
          background: linear-gradient(180deg, #041022 0%, #071025 100%);
          color: #e6eef6;
          font-family: Inter, system-ui, Arial, sans-serif;
        }
        .sidebar{
          width:260px;
          padding:20px;
          display:flex;
          flex-direction:column;
          gap:12px;
          background: linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01));
          border-right: 1px solid rgba(255,255,255,0.03);
          backdrop-filter: blur(8px);
        }
        .logo{ font-weight:700; font-size:18px; color:var(--accent); margin-bottom:4px }
        .menu{ display:flex; flex-direction:column; gap:8px; }
        .menu-btn{
          text-align:left;
          padding:10px 12px;
          border-radius:10px;
          border:none;
          background:transparent;
          color: #dbeafe;
          cursor:pointer;
          transition: all .15s;
        }
        .menu-btn:hover{ transform: translateX(6px); color: #fff }
        .menu-btn.active{ background: rgba(255,255,255,0.03); box-shadow: 0 6px 18px rgba(0,0,0,0.6) }

        .mainContent{
          padding:28px;
          display:flex;
          flex-direction:column;
          gap:20px;
          align-items:center;
          width:100%;
        }
        .card{
          width:100%;
          max-width:980px;
          background: var(--card);
          border-radius:14px;
          padding:18px;
          box-shadow: 0 10px 30px rgba(2,6,23,0.6);
        }
        .card h2{ margin:0 0 6px 0; }
        .ctrl{
          padding:8px 12px;
          margin-right:8px;
          border-radius:8px;
          border:none;
          background:#1f2937;
          color:white;
          cursor:pointer;
        }
        /* 2048 tile */
        .tile{
          height:64px;
          border-radius:8px;
          background: rgba(255,255,255,0.03);
          display:flex;
          align-items:center;
          justify-content:center;
          font-weight:700;
          color: white;
          font-size:18px;
        }
        /* Connect4 */
        .colBtn{ height: 30px; border-radius:6px; border:none; background:#111827; cursor:pointer }
        .cf-cell{ width:48px; height:48px; background:#0b1220; border-radius:6px; display:flex; align-items:center; justify-content:center; }
        .disc{ width:36px; height:36px; border-radius:50%; box-shadow: inset 0 -6px 10px rgba(0,0,0,0.3) }
        .red{ background:#ef4444 } .blue{ background:#60a5fa }
        /* Sudoku */
        .sud-cell{ width:40px; height:40px; display:flex; align-items:center; justify-content:center; border-radius:6px; background: rgba(255,255,255,0.02); cursor:pointer }
        .sud-cell.preset{ font-weight:700; color:#f1f5f9 }
        /* Aim */
        .aim-area{ position:relative; width:100%; max-width:800px; height:320px; background: rgba(255,255,255,0.02); border-radius:12px; margin-top:8px; overflow:hidden }
        .target{ position:absolute; width:36px; height:36px; border-radius:50%; background:#ef4444; box-shadow:0 6px 12px rgba(0,0,0,0.6); cursor:pointer; transform: translate(-50%,-50%); }
        /* small screens */
        @media (max-width:900px){
          .sidebar{ display:none }
          .mainContent{ padding:14px }
          .card{ max-width:100% }
        }
      `}</style>
    </div>
  );
}
