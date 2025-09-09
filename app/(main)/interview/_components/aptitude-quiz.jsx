"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { generateAptitudeQuiz, saveQuizResult } from "@/actions/interview";
import QuizResult from "./quiz-result";
import Timer from "./timer";
import useFetch from "@/hooks/use-fetch";
import { BarLoader } from "react-spinners";
import { Clock } from "lucide-react";

export default function AptitudeQuiz({ onComplete, timeLimit = 35, suppressSave = false }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [quizStarted, setQuizStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(timeLimit * 60);

  const {
    loading: generatingQuiz,
    fn: generateQuizFn,
    data: quizData,
    setData: setQuizData,
  } = useFetch(generateAptitudeQuiz);

  const {
    loading: savingResult,
    fn: saveQuizResultFn,
    data: resultData,
    setData: setResultData,
  } = useFetch(saveQuizResult);

  useEffect(() => {
    if (quizData) {
      setAnswers(new Array(quizData.length).fill(null));
    }
  }, [quizData]);

  // Timer effect
  useEffect(() => {
    if (!quizStarted || !quizData) return;

    const timer = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timer);
          handleTimeUp();
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [quizStarted, quizData]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleAnswer = (answer) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answer;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < quizData.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      finishQuiz();
    }
  };

  const calculateScore = () => {
    let correct = 0;
    answers.forEach((answer, index) => {
      if (answer === quizData[index].correctAnswer) {
        correct++;
      }
    });
    return (correct / quizData.length) * 100;
  };

  const finishQuiz = async () => {
    const score = calculateScore();
    try {
      if (!suppressSave) {
        await saveQuizResultFn(quizData, answers, score, "Aptitude");
      }
      toast.success("Aptitude quiz completed!");
      if (onComplete) {
        onComplete(score, { questions: quizData, answers });
      }
    } catch (error) {
      toast.error(error.message || "Failed to save quiz results");
    }
  };

  const handleTimeUp = () => {
    toast.warning("Time's up! Submitting your answers...");
    finishQuiz();
  };

  const startNewQuiz = () => {
    setCurrentQuestion(0);
    setAnswers([]);
    setQuizStarted(false);
    setResultData(null);
    setQuizData(null); // Clear previous quiz data
    setTimeLeft(timeLimit * 60); // Reset timer
    // Force fresh quiz generation
    generateQuizFn();
  };

  const handleStartQuiz = () => {
    setQuizStarted(true);
    setTimeLeft(timeLimit * 60); // Reset timer
    setQuizData(null); // Clear any existing quiz data
    generateQuizFn();
  };

  if (generatingQuiz) {
    return <BarLoader className="mt-4" width={"100%"} color="gray" />;
  }

  // Show results if quiz is completed
  if (resultData) {
    return (
      <div className="mx-2">
        <QuizResult result={resultData} onStartNew={startNewQuiz} />
      </div>
    );
  }

  if (!quizData) {
    return (
      <Card className="mx-2">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-blue-600">Aptitude Round</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            This aptitude quiz contains 25 questions: 15 aptitude/logical reasoning questions and 10 technical questions relevant to your industry.
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            <strong>Time Limit:</strong> {timeLimit} minutes
          </p>
        </CardContent>
        <CardFooter>
          <Button onClick={handleStartQuiz} className="w-full">
            Start Aptitude Quiz
          </Button>
        </CardFooter>
      </Card>
    );
  }

  const question = quizData[currentQuestion];

  return (
    <>
      <Card className="mx-2">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-bold text-blue-600">
              Aptitude Round - Question {currentQuestion + 1} of {quizData.length}
            </CardTitle>
            {quizStarted && (
              <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-blue-600" />
                <span className="text-lg font-mono font-bold text-blue-600">
                  {formatTime(timeLeft)}
                </span>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-lg font-medium">{question.question}</p>
          <RadioGroup
            onValueChange={handleAnswer}
            value={answers[currentQuestion]}
            className="space-y-2"
          >
            {question.options.map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <RadioGroupItem value={option} id={`option-${index}`} />
                <Label htmlFor={`option-${index}`}>{option}</Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button
            onClick={handleNext}
            disabled={!answers[currentQuestion] || savingResult}
          >
            {savingResult && (
              <BarLoader className="mt-4" width={"100%"} color="gray" />
            )}
            {currentQuestion < quizData.length - 1
              ? "Next Question"
              : "Finish Aptitude Quiz"}
          </Button>
        </CardFooter>
      </Card>
    </>
  );
} 