import React, { useState, useEffect, useCallback, useRef } from 'react';

interface Position {
  x: number;
  y: number;
}

const SnakeGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const gridSize = 20;
  const gameWidth = 400;
  const gameHeight = 400;

  const [snake, setSnake] = useState<Position[]>([
    { x: 5 * gridSize, y: 10 * gridSize },
    { x: 4 * gridSize, y: 10 * gridSize },
    { x: 3 * gridSize, y: 10 * gridSize }
  ]);
  const [food, setFood] = useState<Position>({ x: 0, y: 0 });
  const [direction, setDirection] = useState<Position>({ x: gridSize, y: 0 });
  const [nextDirection, setNextDirection] = useState<Position>({ x: gridSize, y: 0 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isGameStarted, setIsGameStarted] = useState(false); // Nouvel état
  const [gameSpeed, setGameSpeed] = useState(100);

  // Initialize high score from localStorage
  useEffect(() => {
    const savedHighScore = localStorage.getItem('snakeHighScore');
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore));
    }
    createFood();
  }, []);

  // Create food at random position
  const createFood = useCallback(() => {
    const availablePositions: Position[] = [];
    
    for (let x = 0; x < gameWidth; x += gridSize) {
      for (let y = 0; y < gameHeight; y += gridSize) {
        const isOccupied = snake.some(segment => segment.x === x && segment.y === y);
        if (!isOccupied) {
          availablePositions.push({ x, y });
        }
      }
    }
    
    const randomIndex = Math.floor(Math.random() * availablePositions.length);
    setFood(availablePositions[randomIndex]);
  }, [snake]);

  // Check collision
  const checkCollision = useCallback((head: Position): boolean => {
    // Check collision with self
    for (let i = 1; i < snake.length; i++) {
      if (head.x === snake[i].x && head.y === snake[i].y) {
        return true;
      }
    }
    return false;
  }, [snake]);

  // Move snake
  const moveSnake = useCallback(() => {
    if (!isGameStarted) return; // Ne pas bouger si le jeu n'est pas démarré
    
    setDirection(nextDirection);
    
    const head = { ...snake[0] };
    head.x += nextDirection.x;
    head.y += nextDirection.y;
    
    // Handle wrapping around edges
    if (head.x >= gameWidth) head.x = 0;
    if (head.x < 0) head.x = gameWidth - gridSize;
    if (head.y >= gameHeight) head.y = 0;
    if (head.y < 0) head.y = gameHeight - gridSize;
    
    const newSnake = [head, ...snake];
    
    // Check if food is eaten
    if (head.x === food.x && head.y === food.y) {
      setScore(prev => {
        const newScore = prev + 1;
        if (newScore > highScore) {
          setHighScore(newScore);
          localStorage.setItem('snakeHighScore', newScore.toString());
        }
        
        // Speed up game every 5 points
        if (newScore % 5 === 0 && gameSpeed > 60) {
          setGameSpeed(prevSpeed => prevSpeed - 5);
        }
        
        return newScore;
      });
      createFood();
    } else {
      newSnake.pop();
    }
    
    // Check collision
    if (checkCollision(head)) {
      gameOver();
      return;
    }
    
    setSnake(newSnake);
  }, [snake, food, nextDirection, highScore, gameSpeed, createFood, checkCollision, isGameStarted]);

  // Game loop
  useEffect(() => {
    if (!isGameStarted || isPaused || isGameOver) return;
    
    gameIntervalRef.current = setInterval(moveSnake, gameSpeed);
    
    return () => {
      if (gameIntervalRef.current) {
        clearInterval(gameIntervalRef.current);
      }
    };
  }, [isGameStarted, isPaused, isGameOver, gameSpeed, moveSnake]);

  // Draw game
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, gameWidth, gameHeight);
    
    // Draw grid
    ctx.fillStyle = '#1e2a4a';
    for (let x = 0; x < gameWidth; x += gridSize) {
      for (let y = 0; y < gameHeight; y += gridSize) {
        if ((x / gridSize + y / gridSize) % 2 === 0) {
          ctx.fillRect(x, y, gridSize, gridSize);
        }
      }
    }
    
    // Draw snake
    snake.forEach((segment, index) => {
      const hue = 230 - index * (50 / snake.length);
      ctx.fillStyle = index === 0 ? '#4d54e0' : `hsl(${hue}, 80%, 60%)`;
      drawRoundedRect(ctx, segment.x, segment.y, gridSize, gridSize, index === 0 ? 8 : 5);
      
      // Draw eyes for head
      if (index === 0) {
        ctx.fillStyle = '#fff';
        if (direction.x > 0) { // Right
          ctx.fillRect(segment.x + gridSize - 7, segment.y + 5, 3, 3);
          ctx.fillRect(segment.x + gridSize - 7, segment.y + gridSize - 8, 3, 3);
        } else if (direction.x < 0) { // Left
          ctx.fillRect(segment.x + 4, segment.y + 5, 3, 3);
          ctx.fillRect(segment.x + 4, segment.y + gridSize - 8, 3, 3);
        } else if (direction.y < 0) { // Up
          ctx.fillRect(segment.x + 5, segment.y + 4, 3, 3);
          ctx.fillRect(segment.x + gridSize - 8, segment.y + 4, 3, 3);
        } else { // Down
          ctx.fillRect(segment.x + 5, segment.y + gridSize - 7, 3, 3);
          ctx.fillRect(segment.x + gridSize - 8, segment.y + gridSize - 7, 3, 3);
        }
      }
    });
    
    // Draw food
    ctx.shadowColor = 'rgba(0, 255, 170, 0.8)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#00ffaa';
    drawRoundedRect(ctx, food.x, food.y, gridSize, gridSize, 10);
    ctx.shadowBlur = 0;
  }, [snake, food, direction]);

  // Helper function to draw rounded rectangles
  const drawRoundedRect = (
    ctx: CanvasRenderingContext2D, 
    x: number, 
    y: number, 
    width: number, 
    height: number, 
    radius: number
  ) => {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    ctx.fill();
  };

  // Handle keyboard input
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!isGameStarted) return; // Ignorer les inputs si le jeu n'est pas démarré
    
    if (['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown', ' '].includes(e.key)) {
      e.preventDefault();
    }

    switch (e.key) {
      case 'ArrowLeft':
        if (direction.x === 0) {
          setNextDirection({ x: -gridSize, y: 0 });
        }
        break;
      case 'ArrowUp':
        if (direction.y === 0) {
          setNextDirection({ x: 0, y: -gridSize });
        }
        break;
      case 'ArrowRight':
        if (direction.x === 0) {
          setNextDirection({ x: gridSize, y: 0 });
        }
        break;
      case 'ArrowDown':
        if (direction.y === 0) {
          setNextDirection({ x: 0, y: gridSize });
        }
        break;
      case ' ':
        togglePause();
        break;
    }
  }, [direction, isGameStarted]);

  // Touch controls
  const touchStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!isGameStarted) return;
    
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY
    };
    e.preventDefault();
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!isGameStarted) return;
    
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    
    const diffX = touchEndX - touchStartRef.current.x;
    const diffY = touchEndY - touchStartRef.current.y;
    
    if (Math.abs(diffX) > Math.abs(diffY)) {
      if (diffX > 0 && direction.x === 0) {
        setNextDirection({ x: gridSize, y: 0 });
      } else if (diffX < 0 && direction.x === 0) {
        setNextDirection({ x: -gridSize, y: 0 });
      }
    } else {
      if (diffY > 0 && direction.y === 0) {
        setNextDirection({ x: 0, y: gridSize });
      } else if (diffY < 0 && direction.y === 0) {
        setNextDirection({ x: 0, y: -gridSize });
      }
    }
    e.preventDefault();
  };

  // Initialize game
  const initGame = () => {
    setSnake([
      { x: 5 * gridSize, y: 10 * gridSize },
      { x: 4 * gridSize, y: 10 * gridSize },
      { x: 3 * gridSize, y: 10 * gridSize }
    ]);
    setDirection({ x: gridSize, y: 0 });
    setNextDirection({ x: gridSize, y: 0 });
    setScore(0);
    setGameSpeed(100);
    setIsGameOver(false);
    setIsPaused(false);
    createFood();
  };

  const startGame = () => {
    if (gameIntervalRef.current) {
      clearInterval(gameIntervalRef.current);
    }
    initGame();
    setIsGameStarted(true); // Démarrer le jeu
  };

  const togglePause = () => {
    if (!isGameOver && isGameStarted) {
      setIsPaused(prev => !prev);
    }
  };

  const gameOver = () => {
    setIsGameOver(true);
    setIsGameStarted(false); // Arrêter le jeu
    if (gameIntervalRef.current) {
      clearInterval(gameIntervalRef.current);
    }
  };

  // Event listeners
  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  // Draw on every update
  useEffect(() => {
    draw();
  }, [draw]);

  return (
    <div className="snake-game-container">
      <h1 className="title">MODERN SNAKE</h1>
      <div className="score-container">
        <div>Score: <span id="score">{score}</span></div>
        <div>High Score: <span id="high-score">{highScore}</span></div>
      </div>
      <div className="game-container">
        <canvas
          ref={canvasRef}
          width={gameWidth}
          height={gameHeight}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        />
        
        {/* Écran de démarrage */}
        {!isGameStarted && !isGameOver && (
          <div className="start-screen active">
            <h2>READY TO PLAY?</h2>
            <p>Use arrow keys or swipe to control the snake</p>
            <button className="snakeBTN start-btn" onClick={startGame}>
              Start Game
            </button>
          </div>
        )}
        
        {/* Écran Game Over */}
        {isGameOver && (
          <div className="game-over active">
            <h2>GAME OVER</h2>
            <p>Score: <span id="final-score">{score}</span></p>
            <button className="snakeBTN" onClick={startGame}>Play Again</button>
          </div>
        )}
      </div>
      
      <div className="controls">
        <button className="snakeBTN" onClick={startGame}>
          {isGameStarted ? 'Restart Game' : 'Start Game'}
        </button>
        <button 
          className="snakeBTN" 
          onClick={togglePause}
          disabled={!isGameStarted || isGameOver}
        >
          {isPaused ? 'Resume' : 'Pause'}
        </button>
      </div>

      <style>{`
        .snake-game-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #fff;
          padding: 20px;
        }

        .title {
          font-size: 32px;
          margin-bottom: 20px;
          font-weight: 700;
          color: #4d54e0;
          letter-spacing: 1px;
        }

        .score-container {
          display: flex;
          justify-content: space-between;
          width: 400px;
          margin-bottom: 10px;
          padding: 10px 0;
          font-size: 18px;
        }

        .game-container {
          position: relative;
          width: 400px;
          height: 400px;
          box-shadow: 0 0 40px rgba(0, 255, 170, 0.15);
          border-radius: 8px;
          overflow: hidden;
        }

        canvas {
          background-color: #16213e;
          display: block;
          touch-action: none;
        }

        .controls {
          margin-top: 20px;
          display: flex;
          gap: 15px;
        }

        button.snakeBTN {
          background-color: #4d54e0;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 4px;
          font-size: 16px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        button.snakeBTN:hover:not(:disabled) {
          background-color: #5a61ff;
          transform: translateY(-2px);
        }

        button.snakeBTN:disabled {
          background-color: #666;
          cursor: not-allowed;
          transform: none;
        }

        .start-screen, .game-over {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-color: rgba(22, 33, 62, 0.9);
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.3s ease;
        }

        .start-screen.active, .game-over.active {
          opacity: 1;
          pointer-events: all;
        }

        .start-screen h2, .game-over h2 {
          font-size: 36px;
          margin-bottom: 20px;
          color: #4d54e0;
        }

        .start-screen p {
          font-size: 18px;
          margin-bottom: 30px;
          text-align: center;
          color: #e2e8f0;
        }

        .game-over h2 {
          color: #ff6b6b;
        }

        .game-over p {
          font-size: 20px;
          margin-bottom: 20px;
        }

        .start-btn {
          font-size: 20px;
          padding: 12px 24px;
        }

        .game-over button.snakeBTN {
          background-color: #ff6b6b;
          font-size: 18px;
          padding: 10px 20px;
        }

        .game-over button.snakeBTN:hover {
          background-color: #ff8080;
        }

        @media (max-width: 768px) {
          .game-container, .score-container {
            width: 100%;
            max-width: 400px;
          }
          
          canvas {
            width: 100%;
            height: auto;
          }
          
          .start-screen h2, .game-over h2 {
            font-size: 28px;
          }
          
          .start-screen p {
            font-size: 16px;
            padding: 0 20px;
          }
        }
      `}</style>
    </div>
  );
};

export default SnakeGame;