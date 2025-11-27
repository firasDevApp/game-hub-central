// src/components/MemoryCardGame.tsx
import React, { useEffect, useState } from "react";
import "./MemoryCardGame.css";

const images = [
  'https://c4.wallpaperflare.com/wallpaper/965/883/624/manga-one-piece-wallpaper-preview.jpg',
  'https://c4.wallpaperflare.com/wallpaper/332/915/762/one-piece-roronoa-zoro-hd-wallpaper-preview.jpg',
  'https://c4.wallpaperflare.com/wallpaper/304/611/782/anime-one-piece-brook-one-piece-franky-one-piece-wallpaper-preview.jpg',
  'https://c4.wallpaperflare.com/wallpaper/127/164/7/kid-luffy-monkey-d-luffy-one-piece-anime-hd-wallpaper-preview.jpg',
  'https://c4.wallpaperflare.com/wallpaper/360/1000/1001/one-piece-roronoa-zoro-sword-katana-wallpaper-preview.jpg',
  'https://c4.wallpaperflare.com/wallpaper/919/561/125/one-piece-tony-tony-chopper-nami-roronoa-zoro-wallpaper-preview.jpg',
  'https://c4.wallpaperflare.com/wallpaper/74/949/231/anime-one-piece-monkey-d-luffy-wallpaper-preview.jpg',
  'https://c4.wallpaperflare.com/wallpaper/61/187/681/one-piece-going-merry-one-piece-sunny-one-piece-thousand-sunny-hd-wallpaper-preview.jpg',
  'https://c4.wallpaperflare.com/wallpaper/572/642/430/one-piece-monkey-d-luffy-gear-5th-sun-god-nika-hd-wallpaper-preview.jpg'
];

interface CardType {
  id: number;
  image: string;
  flipped: boolean;
  matched: boolean;
}

const MemoryCardGame: React.FC = () => {
  const [cards, setCards] = useState<CardType[]>([]);
  const [firstCard, setFirstCard] = useState<CardType | null>(null);
  const [secondCard, setSecondCard] = useState<CardType | null>(null);
  const [playerTurn, setPlayerTurn] = useState<1 | 2>(1);
  const [player1Matches, setPlayer1Matches] = useState(0);
  const [player2Matches, setPlayer2Matches] = useState(0);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [winModalVisible, setWinModalVisible] = useState(false);

  useEffect(() => { newGame(); }, []);

  useEffect(() => {
    let timer: number;
    if (timerRunning) timer = window.setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(timer);
  }, [timerRunning]);

  useEffect(() => {
    if (player1Matches + player2Matches === images.length) {
      endGame();
    }
  }, [player1Matches, player2Matches]);

  const shuffleArray = (array: any[]) => array.sort(() => Math.random() - 0.5);

  const newGame = () => {
    const doubled = [...images, ...images].map((img, i) => ({
      id: i,
      image: img,
      flipped: false,
      matched: false
    }));
    setCards(shuffleArray(doubled));
    setFirstCard(null);
    setSecondCard(null);
    setPlayerTurn(1);
    setPlayer1Matches(0);
    setPlayer2Matches(0);
    setMoves(0);
    setSeconds(0);
    setTimerRunning(false);
    setWinModalVisible(false);
  };


  const endGame = () => { setTimerRunning(false); setWinModalVisible(true); };
  const flipCard = (card: CardType) => {
    if (card.flipped || card.matched || secondCard) return;
    if (!timerRunning) setTimerRunning(true);

    setCards(c => c.map(x => x.id === card.id ? { ...x, flipped: true } : x));

    if (!firstCard) setFirstCard(card);
    else {
      setSecondCard(card);
      setMoves(m => m + 1);
      setTimeout(() => checkMatch(card), 800);
    }
  };

  const checkMatch = (card: CardType) => {
    if (firstCard && firstCard.image === card.image) {
      setCards(c => c.map(x => x.image === card.image ? { ...x, matched: true } : x));
      if (playerTurn === 1) setPlayer1Matches(m => m + 1);
      else setPlayer2Matches(m => m + 1);
      // same player plays again
    } else {
      setCards(c => c.map(x =>
        (x.id === card.id || x.id === firstCard?.id) ? { ...x, flipped: false } : x
      ));
      setPlayerTurn(prev => prev === 1 ? 2 : 1); // switch turn
    }
    setFirstCard(null);
    setSecondCard(null);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <div className="container">
      {/* HEADER */}
      <div className="header">
        <h1>🎲 Memory Duel</h1>
        <div className="stats">
          <div className="stat">
            <div className="stat-label">Player 1</div>
            <div className="stat-value">{player1Matches}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Player 2</div>
            <div className="stat-value">{player2Matches}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Moves</div>
            <div className="stat-value">{moves}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Time</div>
            <div className="stat-value">{formatTime(seconds)}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Turn</div>
            <div className="stat-value">{playerTurn === 1 ? "Player 1" : "Player 2"}</div>
          </div>
          <div className="stat">
            <div className="stat-label">New Game</div>
            <div className="stat-value"><button className="btn" onClick={newGame}>🔄</button></div>
          </div>
        </div>
      </div>

      {/* GAME BOARD */}
      <div className="game-board">
        {cards.map(card => (
          <div
            key={card.id}
            className={`card ${card.flipped || card.matched ? "flipped" : ""}`}
            onClick={() => flipCard(card)}
          >
            <div className="card-front">⭐</div>
            <div className="card-back">
              <img src={card.image} alt="card" />
            </div>
          </div>
        ))}
      </div>

      {/* WIN MODAL */}
      {winModalVisible && (
        <div className="modal show">
          <div className="modal-content">
            <h2>🏆 Game Over!</h2>
            <p>
              Player 1 Matches: <strong>{player1Matches}</strong> <br />
              Player 2 Matches: <strong>{player2Matches}</strong> <br />
              Moves: <strong>{moves}</strong> <br />
              Time: <strong>{formatTime(seconds)}</strong>
            </p>
            <button className="btn" onClick={newGame}>Play Again</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemoryCardGame;
