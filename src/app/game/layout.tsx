
"use client";

import { ReactNode } from "react";
import { GameProvider } from "@/contexts/GameContext";

export default function GameLayout({ children }: { children: ReactNode }) {
  return <GameProvider>{children}</GameProvider>;
}
