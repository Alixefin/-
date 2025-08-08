
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useGameContext } from "@/contexts/GameContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Gamepad2, Play, Trophy, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function GameStartPage() {
  const router = useRouter();
  const { setPlayerName, playerName } = useGameContext();
  const [localPlayerName, setLocalPlayerName] = useState(playerName || "");
  const [error, setError] = useState("");

  const handleStartGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (localPlayerName.trim().length < 2) {
      setError("Please enter a name with at least 2 characters.");
      return;
    }
    setError("");
    setPlayerName(localPlayerName);
    router.push("/game/play");
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-background to-secondary/30 p-4">
        <div className="absolute top-4 left-4">
            <Button asChild variant="outline">
                <Link href="/"><ArrowLeft className="mr-2 h-4 w-4"/>Back to Home</Link>
            </Button>
        </div>
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <Gamepad2 className="mx-auto h-16 w-16 text-primary" />
          <CardTitle className="text-4xl font-headline mt-4">Know Your Coursemate</CardTitle>
          <CardDescription className="text-lg">How well do you know your clan?</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleStartGame} className="space-y-6">
            <div>
              <Input
                id="playerName"
                type="text"
                placeholder="Enter your name to play"
                value={localPlayerName}
                onChange={(e) => setLocalPlayerName(e.target.value)}
                className="text-center text-lg py-6"
                aria-label="Player Name"
              />
              {error && <p className="text-destructive text-sm text-center mt-2">{error}</p>}
            </div>
            <Button type="submit" size="lg" className="w-full text-xl py-8">
              <Play className="mr-2" /> Start Game
            </Button>
          </form>
          <Button asChild variant="outline" size="lg" className="w-full mt-4 text-lg py-7">
            <Link href="/game/leaderboard">
              <Trophy className="mr-2 text-amber-500" /> View Leaderboard
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
