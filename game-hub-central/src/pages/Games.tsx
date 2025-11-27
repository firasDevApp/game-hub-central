import React, { useState } from "react";
import MemoryCardGame from "./games/MemoryCardGame/MemoryCardGame";
import { Navbar } from "@/components/Navbar";
import Obby2D from "./games/Obby2D/Obby2D";
import CatapultGame from './games/Catapult/CatapultGame';
import TicTacToe from './games/TicTacToe/TicTacToe';
import SnakeGame from './games/SnakeGame/SnakeGame';
import IndexHome from './games/IndexHome';

const Sidebar = ({ game, setGame }: { game: string; setGame: (g: string) => void }) => {
  const items = [
    { id: "index", label: "Home" },
    { id: "memory", label: "Memory Card" },
    { id: "obby", label: "Obby 2D" },
    { id: "catapult", label: "Catapult" },
    { id: "tictactoe", label: "Tic-Tac-Toe" },
    { id: "snake", label: "Snake 2D" },
   
  ];
  
  return (
    <aside className="sidebar">
      <div className="logo">GameBox 3D</div>
      <nav className="menu">
        {items.map(it => (
          <button
            key={it.id}
            className={`menu-btn ${game === it.id ? "active" : ""}`}
            onClick={() => setGame(it.id)}
          >
            {it.label}
          </button>
        ))}
      </nav>
    </aside>
  );
};

export default function GameBox() {
  const [game, setGame] = useState("index");

  const scenes: Record<string, React.ReactNode> = {
     index: <IndexHome onGameSelect={setGame} />,
    memory: <MemoryCardGame />,
    obby: <Obby2D />,
    catapult: <CatapultGame />,
    tictactoe: <TicTacToe />,
    snake: <SnakeGame />,
   
  };

  return (
    <>
      <Navbar />
      <div className="appWrap">
        <Sidebar game={game} setGame={setGame} />
        <main className="mainContent">
          <div className="game-wrapper">
            {scenes[game]}
          </div>
        </main>

        <style>{`
          *,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
          body,html,#root{height:100%;background:#0f172a;font-family:system-ui,sans-serif}
          .appWrap{display:flex;min-height:100vh;background:linear-gradient(135deg,#0f172a,#1e293b);color:#e2e8f0}
          .sidebar{width:280px;padding:30px 20px;background:rgba(15,23,42,.95);backdrop-filter:blur(12px);border-right:1px solid rgba(100,100,255,.1)}
          .logo{font-size:28px;font-weight:900;margin-bottom:30px;background:linear-gradient(90deg,#f97316,#ec4899);-webkit-background-clip:text;color:transparent;text-align:center}
          .menu-btn{width:100%;padding:16px 20px;margin:8px 0;border-radius:12px;background:transparent;color:#cbd5e1;border:none;cursor:pointer;font-size:16px;transition:all .2s}
          .menu-btn:hover{background:rgba(99,102,241,.3);transform:translateX(10px)}
          .menu-btn.active{background:rgba(99,102,241,.5);color:white;box-shadow:0 0 20px rgba(99,102,241,.6)}
          .mainContent{flex:1;display:flex;justify-content:center;align-items:center;padding:20px;overflow:auto}
          .game-wrapper{width:100%;height:100%;max-width:1200px;max-height:800px;display:flex;justify-content:center;align-items:center;}
          
          @media (max-width: 768px) {
            .appWrap{flex-direction:column;}
            .sidebar{width:100%;padding:20px;border-right:none;border-bottom:1px solid rgba(100,100,255,.1)}
            .menu{display:flex;gap:10px;overflow-x:auto;}
            .menu-btn{flex-shrink:0;margin:0;}
            .mainContent{padding:10px;}
            .game-wrapper{max-height:70vh;}
          }
        `}</style>
      </div>
    </>
  );
}