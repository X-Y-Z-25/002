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
import { Textarea } from "@/components/ui/textarea";
import { generateCommunicationQuiz, saveQuizResult } from "@/actions/interview";
import QuizResult from "./quiz-result";
import Timer from "./timer";
import useFetch from "@/hooks/use-fetch";
import { BarLoader } from "react-spinners";
import { Clock } from "lucide-react";

export default function CommunicationQuiz({ onComplete, timeLimit = 15, suppressSave = false }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [quizStarted, setQuizStarted] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [comprehensiveFeedback, setComprehensiveFeedback] = useState(null);
  const [timeLeft, setTimeLeft] = useState(timeLimit * 60);

  const sanitizeFeedback = (text) => {
    try {
      return String(text || "")
        .replace(/\*\*/g, "")
        .replace(/^##\s*/gm, "")
        .trim();
    } catch {
      return text;
    }
  };

  const {
    loading: generatingQuiz,
    fn: generateQuizFn,
    data: quizData,
    setData: setQuizData,
  } = useFetch(generateCommunicationQuiz);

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
        await saveQuizResultFn(quizData, answers, score, "Communication");
      }
      
      // Generate comprehensive feedback for communication quiz
      await generateComprehensiveFeedback();
      
      toast.success("Communication quiz completed!");
      if (onComplete) {
        onComplete(score, { questions: quizData, answers });
      }
    } catch (error) {
      toast.error(error.message || "Failed to save quiz results");
    }
  };

  const generateComprehensiveFeedback = async () => {
    setIsEvaluating(true);
    
    try {
      const response = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: `Please provide comprehensive feedback for a communication interview round with the following results:

Quiz Score: ${calculateScore()}%

Questions and Answers:
${quizData.map((q, index) => `
Question ${index + 1}: ${q.question}
${q.type === 'mcq' ? `User Answer: ${answers[index] || 'Not answered'}
Correct Answer: ${q.correctAnswer}` : `User Answer: ${answers[index] || 'Not answered'}`}
`).join('\n')}

Please provide:
1. Overall communication assessment
2. Strengths in communication skills
3. Areas for improvement
4. Specific feedback on written responses
5. Recommendations for better interview performance
6. Tips for professional communication

Format the response in a clear, actionable way that helps the candidate improve their communication skills.`,
          roadmapOnly: true
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setComprehensiveFeedback(sanitizeFeedback(data.answer));
      } else {
        throw new Error('Failed to generate comprehensive feedback');
      }
    } catch (error) {
      console.error('Error generating comprehensive feedback:', error);
      setComprehensiveFeedback('Unable to generate comprehensive feedback at this time.');
    } finally {
      setIsEvaluating(false);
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
      <div className="mx-2 space-y-6">
        <QuizResult result={resultData} onStartNew={startNewQuiz} />
        
        {/* Comprehensive AI Feedback */}
        {isEvaluating && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-bold text-blue-600">Generating Comprehensive Feedback...</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center py-8">
                <BarLoader width={"100%"} color="blue" />
              </div>
            </CardContent>
          </Card>
        )}

        {comprehensiveFeedback && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-bold text-blue-600">Comprehensive AI Feedback</CardTitle>
            </CardHeader>
            <CardContent>
              <div 
                className="prose prose-gray dark:prose-invert max-w-none text-sm bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg whitespace-pre-line"
                dangerouslySetInnerHTML={{ __html: comprehensiveFeedback }}
              />
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  if (!quizData) {
    return (
      <Card className="mx-2">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-purple-600">Communication Round</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            This communication quiz contains 15 questions to test your communication skills, behavioral responses, and interpersonal abilities in professional settings.
          </p>
          <div className="text-sm text-muted-foreground mt-2 space-y-1">
            <p><strong>Format:</strong> 10 Multiple Choice + 5 Written Questions</p>
            <p><strong>Written Questions:</strong> 3 Personal + 2 Scenario-based</p>
            <p><strong>Time Limit:</strong> {timeLimit} minutes</p>
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleStartQuiz} className="w-full">
            Start Communication Quiz
          </Button>
        </CardFooter>
      </Card>
    );
  }

  const question = quizData[currentQuestion];
  const isWritten = question?.type === 'written';
  const writtenWordCount = isWritten ? (answers[currentQuestion]?.trim()?.split(/\s+/).filter(Boolean).length || 0) : 0;
  const requiresMinWords = isWritten && currentQuestion >= (quizData.length - 5);
  const meetsWordRequirement = !requiresMinWords || (writtenWordCount >= 80 && writtenWordCount <= 1000);

  return (
    <>
      <Card className="mx-2">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-bold text-purple-600">
              Communication Round - Question {currentQuestion + 1} of {quizData.length}
            </CardTitle>
            {quizStarted && (
              <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-purple-600" />
                <span className="text-lg font-mono font-bold text-purple-600">
                  {formatTime(timeLeft)}
                </span>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-lg font-medium">{question.question}</p>
          
          {question.type === 'mcq' ? (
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
          ) : (
            <div className="space-y-2">
              <Label htmlFor="written-answer">Your Answer:</Label>
              <Textarea
                id="written-answer"
                value={answers[currentQuestion] || ''}
                onChange={(e) => handleAnswer(e.target.value)}
                rows={6}
                className="min-h-[150px] font-mono text-base dark:bg-gray-800 dark:text-white border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Write your detailed answer here..."
              />
              {/* Hide sample answers for written questions */}
              {requiresMinWords && (
                <p className={`text-xs ${meetsWordRequirement ? 'text-green-600' : 'text-red-600'}`}>
                  Word count: {writtenWordCount}. Please write at least 80 words.
                </p>
              )}
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button
            onClick={handleNext}
            disabled={!answers[currentQuestion] || savingResult || !meetsWordRequirement}
          >
            {savingResult && (
              <BarLoader className="mt-4" width={"100%"} color="gray" />
            )}
            {currentQuestion < quizData.length - 1
              ? "Next Question"
              : "Finish Communication Quiz"}
          </Button>
        </CardFooter>
      </Card>
    </>
  );
} 