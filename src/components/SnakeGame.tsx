import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Point, Direction } from '../types';

const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = Direction.UP;
const GAME_SPEED = 90; // Slightly faster for "high-octane"

export const SnakeGame: React.FC<{ onScoreUpdate: (score: number) => void }> = ({ onScoreUpdate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(true);
  
  const moveSnake = useCallback(() => {
    if (gameOver || isPaused) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = { ...head };

      switch (direction) {
        case Direction.UP: newHead.y -= 1; break;
        case Direction.DOWN: newHead.y += 1; break;
        case Direction.LEFT: newHead.x -= 1; break;
        case Direction.RIGHT: newHead.x += 1; break;
      }

      // Wall collision
      if (
        newHead.x < 0 || newHead.x >= GRID_SIZE ||
        newHead.y < 0 || newHead.y >= GRID_SIZE
      ) {
        setGameOver(true);
        return prevSnake;
      }

      // Self collision
      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Food collision
      if (newHead.x === food.x && newHead.y === food.y) {
        const newScore = score + 16; // Hex points
        setScore(newScore);
        onScoreUpdate(newScore);
        generateFood(newSnake);
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, gameOver, isPaused, score, onScoreUpdate]);

  const generateFood = (currentSnake: Point[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    setFood(newFood);
  };

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': 
        case 'w':
          if (direction !== Direction.DOWN) setDirection(Direction.UP); break;
        case 'ArrowDown': 
        case 's':
          if (direction !== Direction.UP) setDirection(Direction.DOWN); break;
        case 'ArrowLeft': 
        case 'a':
          if (direction !== Direction.RIGHT) setDirection(Direction.LEFT); break;
        case 'ArrowRight': 
        case 'd':
          if (direction !== Direction.LEFT) setDirection(Direction.RIGHT); break;
        case ' ': setIsPaused(p => !p); break;
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [direction]);

  useEffect(() => {
    const interval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(interval);
  }, [moveSnake]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = canvas.width / GRID_SIZE;

    // Clear background
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid details (Terminal/Matrix style)
    ctx.strokeStyle = '#002222';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * cellSize, 0);
        ctx.lineTo(i * cellSize, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * cellSize);
        ctx.lineTo(canvas.width, i * cellSize);
        ctx.stroke();
    }

    // Draw snake (Glitchy block style)
    snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? '#ff00ff' : '#00ffff';
      // Draw blocky squares with offset for "tearing" effect every few frames (simulated)
      const tearOffset = (Math.random() > 0.95) ? (Math.random() > 0.5 ? 2 : -2) : 0;
      
      ctx.fillRect(
        segment.x * cellSize + 1 + tearOffset, 
        segment.y * cellSize + 1, 
        cellSize - 2, 
        cellSize - 2
      );
    });

    // Draw food
    ctx.fillStyle = '#39ff14';
    // Square food instead of round to fit the aesthetic
    ctx.fillRect(
      food.x * cellSize + 2 + (Math.random() > 0.8 ? 2 : 0),
      food.y * cellSize + 2,
      cellSize - 4,
      cellSize - 4
    );
  }, [snake, food]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setGameOver(false);
    setScore(0);
    onScoreUpdate(0);
    setIsPaused(false);
    generateFood(INITIAL_SNAKE);
  };

  return (
    <div className="relative flex flex-col items-center gap-6 w-full">
      <div className="flex justify-between w-full font-display text-glitch-cyan px-2 max-w-[420px]">
        <span>MEM_ADDR: <span className="text-white">0x{score.toString(16).padStart(4, '0').toUpperCase()}</span></span>
        <span className="text-glitch-magenta">BLOCKS_ALLOC: {snake.length}</span>
      </div>
      
      <div className="relative group p-2 raw-border bg-black max-w-[420px] w-full">
        {/* Aspect ratio container to keep canvas square and responsive */}
        <div className="w-full relative pb-[100%]">
          <canvas
            ref={canvasRef}
            width={400}
            height={400}
            className={`absolute inset-0 w-full h-full cursor-none ${gameOver ? 'grayscale contrast-200' : ''}`}
          />
        </div>
        
        {(gameOver || isPaused) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 p-4 border-2 border-glitch-magenta scale-95 z-20">
            {gameOver ? (
              <>
                <h2 className="text-4xl md:text-5xl font-display text-glitch-magenta mb-4 glitch-text" data-text="FATAL_ERR">FATAL_ERR</h2>
                <p className="text-xl md:text-2xl font-sans text-white mb-8 bg-glitch-magenta text-black px-2">DATA CORRUPTION: 0x{score.toString(16).toUpperCase()}</p>
              </>
            ) : (
              <h2 className="text-4xl font-display text-glitch-cyan mb-8 border-b-4 border-glitch-cyan pb-2 inline-block">SYS_HALT</h2>
            )}
            
            <button
              onClick={gameOver ? resetGame : () => setIsPaused(false)}
              className="raw-button px-8 py-4 text-xl md:text-2xl w-full max-w-[200px]"
            >
              {gameOver ? 'REBOOT' : 'RESUME'}
            </button>
          </div>
        )}
      </div>

      <div className="w-full max-w-[420px] bg-zinc-900 border-l-4 border-glitch-lime p-4 flex flex-col">
          <span className="text-lg text-zinc-400 font-display mb-2 border-b border-zinc-800 pb-1">INPUT_VECTORS</span>
          <div className="grid grid-cols-2 gap-4 text-lg">
            <div><span className="text-glitch-lime border border-glitch-lime px-2 py-0.5 bg-black">W A S D</span> / <span className="text-glitch-lime border border-glitch-lime px-2 py-0.5 bg-black">ARROWS</span></div>
            <div className="text-zinc-500">MANUAL OVERRIDE</div>
            <div><span className="text-glitch-magenta border border-glitch-magenta px-2 py-0.5 bg-black">SPACE</span></div>
            <div className="text-zinc-500">SYS_HALT TOGGLE</div>
          </div>
      </div>
    </div>
  );
};
