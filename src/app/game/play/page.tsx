
"use client";

import { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useGameContext } from '@/contexts/GameContext';
import { useAppContext } from '@/contexts/AppContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { AlertTriangle, CheckCircle, XCircle, Loader2, Trophy, Home } from 'lucide-react';
import type { Student } from '@/types';

type QuestionType = 'image-to-name' | 'name-to-image';

interface Question {
  correctStudent: Student;
  options: Student[];
  type: QuestionType;
}

const GAME_TIMER_SECONDS = 10;

export default function GamePlayPage() {
  const router = useRouter();
  const { students: allStudents, addLeaderboardEntry } = useAppContext();
  const { playerName, score, setScore, level, setLevel } = useGameContext();

  const [question, setQuestion] = useState<Question | null>(null);
  const [timeLeft, setTimeLeft] = useState(GAME_TIMER_SECONDS);
  const [progress, setProgress] = useState(100);
  const [isPaused, setIsPaused] = useState(true); // Start paused
  const [selectedAnswerId, setSelectedAnswerId] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isSubmittingScore, setIsSubmittingScore] = useState(false);
  const [imagesLoadedCount, setImagesLoadedCount] = useState(0);
  const [requiredImages, setRequiredImages] = useState(0);

  // Memoize students with images to prevent re-filtering on every render
  const studentsWithImages = useMemo(() => allStudents.filter(s => s.image_src), [allStudents]);

  // Redirect if player name is not set or not enough students to play
  useEffect(() => {
    if (!playerName || studentsWithImages.length < 3) {
      router.replace('/game');
    }
  }, [playerName, router, studentsWithImages]);
  
  // Game Timer Logic
  useEffect(() => {
    if (isPaused || isGameOver) return;

    if (timeLeft <= 0) {
      handleGameOver('time');
      return;
    }

    const intervalId = setInterval(() => {
      setTimeLeft(prev => prev - 1);
      setProgress(prev => prev - (100 / GAME_TIMER_SECONDS));
    }, 1000);

    return () => clearInterval(intervalId);
  }, [timeLeft, isPaused, isGameOver]);
  
  // Start timer only when all images are loaded
  useEffect(() => {
    if (requiredImages > 0 && imagesLoadedCount === requiredImages) {
      setIsPaused(false);
    }
  }, [imagesLoadedCount, requiredImages]);

  // Generate a new question
  const generateQuestion = useCallback(() => {
    if (studentsWithImages.length < 3) return;
    
    setIsPaused(true); // Pause for the new question
    setImagesLoadedCount(0); // Reset image load counter

    // Get a random student for the correct answer
    const correctStudent = studentsWithImages[Math.floor(Math.random() * studentsWithImages.length)];
    
    // Get two other random students for incorrect options
    let incorrectOptions: Student[] = [];
    while (incorrectOptions.length < 2) {
      const randomStudent = studentsWithImages[Math.floor(Math.random() * studentsWithImages.length)];
      if (randomStudent.id !== correctStudent.id && !incorrectOptions.find(s => s.id === randomStudent.id)) {
        incorrectOptions.push(randomStudent);
      }
    }

    const options = [correctStudent, ...incorrectOptions].sort(() => Math.random() - 0.5);
    const type: QuestionType = Math.random() > 0.5 ? 'image-to-name' : 'name-to-image';
    
    setRequiredImages(type === 'image-to-name' ? 1 : 3);
    setQuestion({ correctStudent, options, type });
  }, [studentsWithImages]);
  
  // Load first question on component mount
  useEffect(() => {
    if (studentsWithImages.length >= 3) {
       generateQuestion();
    }
  }, [studentsWithImages, generateQuestion]);

  const handleImageLoad = () => {
    setImagesLoadedCount(prev => prev + 1);
  };

  const handleAnswer = (selectedStudent: Student) => {
    setIsPaused(true);
    setSelectedAnswerId(selectedStudent.id);
    const wasCorrect = selectedStudent.id === question?.correctStudent.id;
    setIsCorrect(wasCorrect);

    setTimeout(() => {
      if (wasCorrect) {
        setScore(score + 1);
        setLevel(level + 1);
        generateQuestion();
        setTimeLeft(GAME_TIMER_SECONDS);
        setProgress(100);
        setIsCorrect(null);
        setSelectedAnswerId(null);
        // Timer will be unpaused by the useEffect watching imagesLoadedCount
      } else {
        handleGameOver('wrong');
      }
    }, 1500);
  };
  
  const handleGameOver = async (reason: 'time' | 'wrong') => {
    setIsGameOver(true);
    setIsPaused(true);
    setIsSubmittingScore(true);
    try {
        if(score > 0) {
            await addLeaderboardEntry({ player_name: playerName, score });
        }
    } catch(e) {
        console.error("Failed to submit score", e);
    } finally {
        setIsSubmittingScore(false);
    }
  };

  const getButtonClass = (optionId: string) => {
    if (selectedAnswerId !== null) {
        if (optionId === question?.correctStudent.id) {
            return 'bg-green-500 hover:bg-green-600 text-white border-green-500';
        }
        if (optionId === selectedAnswerId && isCorrect === false) {
            return 'bg-destructive hover:bg-destructive/90 text-destructive-foreground';
        }
    }
    return '';
  }

  if (!question) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <p className="ml-4">Preparing the game...</p>
      </div>
    );
  }

  if (isGameOver) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-background p-4">
            <Card className="w-full max-w-md text-center shadow-2xl">
                <CardHeader>
                    <CardTitle className="text-4xl font-headline text-destructive">Game Over!</CardTitle>
                    <CardDescription>Well played, {playerName}!</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="text-6xl font-bold text-primary">{score}</div>
                    <p className="text-muted-foreground">You reached level {level}.</p>
                    {isSubmittingScore ? (
                        <div className="flex items-center justify-center space-x-2">
                            <Loader2 className="animate-spin" /> <span>Saving score...</span>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-4">
                           <Button size="lg" onClick={() => router.push('/game/leaderboard')}>
                             <Trophy className="mr-2"/> View Leaderboard
                           </Button>
                           <Button size="lg" variant="outline" onClick={() => router.push('/game')}>
                             Play Again
                           </Button>
                           <Button size="lg" variant="ghost" onClick={() => router.push('/')}>
                             <Home className="mr-2"/> Back to Home
                           </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
  }

  return (
    <div className="flex flex-col items-center min-h-screen bg-background p-4 pt-8 md:p-8">
      <Card className="w-full max-w-2xl shadow-lg">
        <CardHeader>
          <div className="flex justify-between items-center mb-4">
            <div>
              <p className="font-semibold text-primary">{playerName}</p>
              <p className="text-sm text-muted-foreground">Score: {score}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold text-primary">Level {level}</p>
              <p className="text-sm text-muted-foreground">Time Left: {isPaused ? '-' : timeLeft}s</p>
            </div>
          </div>
          <Progress value={progress} className="w-full" />
        </CardHeader>
        <CardContent className="text-center">
          {isPaused && imagesLoadedCount < requiredImages && (
            <div className="flex items-center justify-center my-8">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="ml-4 text-muted-foreground">Loading assets...</p>
            </div>
          )}
          <div style={{visibility: (isPaused && imagesLoadedCount < requiredImages) ? 'hidden' : 'visible'}}>
            {question.type === 'image-to-name' ? (
              <>
                <h2 className="text-2xl font-semibold mb-6">Who is this?</h2>
                <div className="relative w-48 h-48 sm:w-64 sm:h-64 mx-auto rounded-lg overflow-hidden mb-8 shadow-md">
                  <Image
                    src={question.correctStudent.image_src!}
                    alt="Student to identify"
                    layout="fill"
                    objectFit="cover"
                    unoptimized
                    onLoad={handleImageLoad}
                    priority
                  />
                </div>
                <div className="grid grid-cols-1 gap-4">
                  {question.options.map(option => (
                    <Button
                      key={option.id}
                      size="lg"
                      className={`text-lg py-7 transition-all duration-300 ${getButtonClass(option.id)}`}
                      onClick={() => handleAnswer(option)}
                      disabled={isPaused}
                    >
                      {option.id === selectedAnswerId && isCorrect && <CheckCircle className="mr-2" />}
                      {option.id === selectedAnswerId && isCorrect === false && <XCircle className="mr-2" />}
                      {option.name}
                    </Button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <h2 className="text-2xl font-semibold mb-6">Which one is <span className="text-primary">{question.correctStudent.name}</span>?</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {question.options.map(option => (
                    <button
                      key={option.id}
                      className={`relative rounded-lg overflow-hidden border-4 transition-all duration-300 ${
                          selectedAnswerId !== null ? 
                          (option.id === question.correctStudent.id ? 'border-green-500' : 
                           (option.id === selectedAnswerId ? 'border-destructive' : 'border-transparent'))
                          : 'border-transparent hover:border-primary'
                      }`}
                      onClick={() => handleAnswer(option)}
                      disabled={isPaused}
                    >
                      <div className="relative w-full aspect-square">
                          <Image
                            src={option.image_src!}
                            alt={option.name}
                            layout="fill"
                            objectFit="cover"
                            unoptimized
                            onLoad={handleImageLoad}
                            priority
                          />
                          {selectedAnswerId !== null && (
                              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                  {option.id === question.correctStudent.id && <CheckCircle className="w-16 h-16 text-white"/>}
                                  {option.id === selectedAnswerId && isCorrect === false && <XCircle className="w-16 h-16 text-white"/>}
                              </div>
                          )}
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
