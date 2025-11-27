import React, { useState, useEffect } from 'react';
import './TicTacToe.css';

type GameMode = 'ai' | '2player';

const TicTacToe: React.FC = () => {
  const [gameMode, setGameMode] = useState<GameMode>('ai');
  const [gameStarted, setGameStarted] = useState(false);
  const [board, setBoard] = useState<string[]>(Array(9).fill(''));
  const [currentPlayer, setCurrentPlayer] = useState<'O' | 'X'>('O');
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<string>('');
  const [showPopup, setShowPopup] = useState(false);

  const winningPatterns = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6] // diagonals
  ];

  const resetGame = () => {
    setBoard(Array(9).fill(''));
    setCurrentPlayer('O');
    setGameOver(false);
    setWinner('');
    setShowPopup(false);
  };

  const checkWinner = (currentBoard: string[]): string => {
    for (const pattern of winningPatterns) {
      const [a, b, c] = pattern;
      if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
        return currentBoard[a];
      }
    }
    return currentBoard.includes('') ? '' : 'tie';
  };

  const makeMove = (index: number) => {
    if (board[index] || gameOver || (gameMode === 'ai' && currentPlayer === 'X')) {
      return;
    }

    const newBoard = [...board];
    newBoard[index] = currentPlayer;
    setBoard(newBoard);

    const gameWinner = checkWinner(newBoard);
    
    if (gameWinner) {
      setGameOver(true);
      setWinner(gameWinner);
      setShowPopup(true);
    } else if (gameMode === 'ai') {
      setCurrentPlayer('X');
      setTimeout(() => aiMove(newBoard), 500);
    } else {
      setCurrentPlayer(currentPlayer === 'O' ? 'X' : 'O');
    }
  };

  const aiMove = (currentBoard: string[]) => {
    if (gameOver) return;

    // Check for winning move
    for (const pattern of winningPatterns) {
      const [a, b, c] = pattern;
      const positions = [currentBoard[a], currentBoard[b], currentBoard[c]];
      
      if (positions.filter(cell => cell === 'X').length === 2 && positions.includes('')) {
        const emptyIndex = pattern[positions.indexOf('')];
        const newBoard = [...currentBoard];
        newBoard[emptyIndex] = 'X';
        setBoard(newBoard);
        const gameWinner = checkWinner(newBoard);
        if (gameWinner) {
          setGameOver(true);
          setWinner(gameWinner);
          setShowPopup(true);
        }
        setCurrentPlayer('O');
        return;
      }
    }

    // Block player's winning move
    for (const pattern of winningPatterns) {
      const [a, b, c] = pattern;
      const positions = [currentBoard[a], currentBoard[b], currentBoard[c]];
      
      if (positions.filter(cell => cell === 'O').length === 2 && positions.includes('')) {
        const emptyIndex = pattern[positions.indexOf('')];
        const newBoard = [...currentBoard];
        newBoard[emptyIndex] = 'X';
        setBoard(newBoard);
        setCurrentPlayer('O');
        return;
      }
    }

    // Take center if available
    if (!currentBoard[4]) {
      const newBoard = [...currentBoard];
      newBoard[4] = 'X';
      setBoard(newBoard);
      setCurrentPlayer('O');
      return;
    }

    // Random move
    const emptyIndices = currentBoard
      .map((cell, index) => cell === '' ? index : -1)
      .filter(index => index !== -1);
    
    if (emptyIndices.length > 0) {
      const randomIndex = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
      const newBoard = [...currentBoard];
      newBoard[randomIndex] = 'X';
      setBoard(newBoard);
      const gameWinner = checkWinner(newBoard);
      if (gameWinner) {
        setGameOver(true);
        setWinner(gameWinner);
        setShowPopup(true);
      }
      setCurrentPlayer('O');
    }
  };

  const startGame = () => {
    setGameStarted(true);
    resetGame();
  };

  const chooseOtherMethod = () => {
    setGameStarted(false);
    resetGame();
  };

  return (
    <div className="tic-tac-toe-container">
      {!gameStarted ? (
        <div className="popup-container">
          <div className="game-type-container">
            <div className="game-type">Game Type :</div>
            <select 
              className="game-type" 
              value={gameMode}
              onChange={(e) => setGameMode(e.target.value as GameMode)}
            >
              <option value="ai">With AI</option>
              <option value="2player">2-Player</option>
            </select>
          </div>
          <button className="start-btn" onClick={startGame}>Start</button>
        </div>
      ) : (
        <div className="game-content">
          <p className="playing-with">
            {gameMode === 'ai' ? 'You are playing with AI' : 'You are playing 2-player mode'}
          </p>
          <div className={`gameBoard ${gameMode}`}>
            {board.map((cell, index) => (
              <div
                key={index}
                className={`box ${cell ? 'filled' : ''}`}
                onClick={() => makeMove(index)}
              >
                {cell}
              </div>
            ))}
          </div>
        </div>
      )}

      {showPopup && (
        <div className="popup">
          <div className="popup-content">
            <p className="win-loose">
              {winner === 'tie' ? "It's a tie!" : `Winner is ${winner}!`}
            </p>
            <button className="ok-btn" onClick={resetGame}>Reset</button>
            <button className="play-other" onClick={chooseOtherMethod}>
              Choose Other Method
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TicTacToe;