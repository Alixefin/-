
"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { usePathname } from 'next/navigation';

interface GameContextType {
  playerName: string;
  setPlayerName: (name: string) => void;
  score: number;
  setScore: (score: number) => void;
  level: number;
  setLevel: (level: number) => void;
  resetGame: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider = ({ children }: { children: ReactNode }) => {
  const [playerName, setPlayerNameState] = useState('');
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const pathname = usePathname();

  const setPlayerName = (name: string) => {
    setPlayerNameState(name);
    // Reset game state when a new player is set
    setScore(0);
    setLevel(1);
  };
  
  const resetGame = () => {
    setScore(0);
    setLevel(1);
  }
  
  // Reset game state if user navigates away from play pages
  useEffect(() => {
    if (!pathname.startsWith('/game/play')) {
      resetGame();
    }
  }, [pathname]);


  return (
    <GameContext.Provider value={{
      playerName,
      setPlayerName,
      score,
      setScore,
      level,
      setLevel,
      resetGame,
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGameContext = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGameContext must be used within a GameProvider');
  }
  return context;
};
