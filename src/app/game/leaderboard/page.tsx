
"use client";

import { useAppContext } from "@/contexts/AppContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, Trophy } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function LeaderboardPage() {
  const { leaderboard } = useAppContext();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
       <div className="w-full max-w-2xl mx-auto">
        <Button asChild variant="outline" className="mb-4">
          <Link href="/game">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Game Home
          </Link>
        </Button>
        <Card className="shadow-2xl">
          <CardHeader className="text-center">
            <Trophy className="mx-auto h-12 w-12 text-amber-500 mb-4" />
            <CardTitle className="text-3xl font-headline text-primary">Leaderboard</CardTitle>
            <CardDescription>Top 20 players in "Know Your Coursemate"</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">Rank</TableHead>
                  <TableHead>Player</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead className="text-right">Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leaderboard.map((entry, index) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-bold text-lg">{index + 1}</TableCell>
                    <TableCell className="font-medium">{entry.player_name}</TableCell>
                    <TableCell>{entry.score}</TableCell>
                    <TableCell className="text-right text-muted-foreground text-xs">
                      {formatDistanceToNow(new Date(entry.created_at!), { addSuffix: true })}
                    </TableCell>
                  </TableRow>
                ))}
                 {leaderboard.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                      No scores yet. Be the first to play!
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
