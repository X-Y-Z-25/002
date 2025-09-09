"use client";

import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { generateDomainQuestion as generateDomainQuestionAPI, evaluateDomainAnswer, saveQuizResult } from "@/actions/interview";
import QuizResult from "./quiz-result";
import Timer from "./timer";
import useFetch from "@/hooks/use-fetch";
import { BarLoader } from "react-spinners";
import { industries } from "@/data/industries";
import { Play, Square, RotateCcw, Send, Code, FileText, Calculator, Lightbulb, ArrowLeft, ArrowRight, Clock } from "lucide-react";

export default function DomainQuiz({ onComplete, suppressSave = false }) {
  const [questions, setQuestions] = useState({
    easy: null,
    medium: null,
    hard: null
  });
  const [currentDifficulty, setCurrentDifficulty] = useState("easy");
  const [userAnswers, setUserAnswers] = useState({
    easy: "",
    medium: "",
    hard: ""
  });
  const [evaluations, setEvaluations] = useState({
    easy: null,
    medium: null,
    hard: null
  });
  const [questionStarted, setQuestionStarted] = useState(false);
  const [userIndustry, setUserIndustry] = useState(null);
  const [totalTimeLimit] = useState(90); // 1.5 hours total for three questions
  const [timeRemaining, setTimeRemaining] = useState(90 * 60); // 90 minutes in seconds
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [scores, setScores] = useState({
    easy: null,
    medium: null,
    hard: null
  });
  const [isRunning, setIsRunning] = useState(false);
  const [output, setOutput] = useState("");
  const [isExecuting, setIsExecuting] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("63"); // Default to JavaScript
  const [questionHistory, setQuestionHistory] = useState([]); // Track generated questions (session)
  const [persistentHistory, setPersistentHistory] = useState([]); // Track across sessions (localStorage)
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoadingIndustry, setIsLoadingIndustry] = useState(true);
  const [quizCompleted, setQuizCompleted] = useState(false); // Track if quiz is completed
  const [comprehensiveFeedback, setComprehensiveFeedback] = useState(null); // Store comprehensive feedback
  const [isGeneratingFeedback, setIsGeneratingFeedback] = useState(false); // Track feedback generation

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
    loading: generatingQuestion,
    fn: generateQuestionFn,
    data: questionData,
    setData: setQuestionData,
  } = useFetch(generateDomainQuestionAPI);

  const {
    loading: evaluatingAnswer,
    fn: evaluateAnswerFn,
    data: evaluationData,
    setData: setEvaluationData,
  } = useFetch(evaluateDomainAnswer);

  const editorRef = useRef(null);
  const timerRef = useRef(null);

  // Language options for the code editor
  const languageOptions = [
    { id: "63", name: "JavaScript (Node.js)", extension: ".js" },
    { id: "71", name: "Python (3.8.1)", extension: ".py" },
    { id: "62", name: "Java (OpenJDK 13.0.1)", extension: ".java" },
    { id: "54", name: "C++ (GCC 9.2.0)", extension: ".cpp" },
    { id: "51", name: "C# (Mono 6.6.0.161)", extension: ".cs" },
  ];

  const difficulties = [
    { key: "easy", label: "Easy", color: "text-green-600", bgColor: "bg-green-50" },
    { key: "medium", label: "Medium", color: "text-yellow-600", bgColor: "bg-yellow-50" },
    { key: "hard", label: "Hard", color: "text-red-600", bgColor: "bg-red-50" }
  ];

  useEffect(() => {
    // Load persistent history from localStorage
    try {
      const stored = localStorage.getItem('domainQuestionHistory');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) setPersistentHistory(parsed);
      }
    } catch {}

    // Get user's industry info
    const getUserIndustry = async () => {
      try {
        console.log('Fetching user industry...');
        const response = await fetch('/api/user/industry');
        console.log('Response status:', response.status);
        
        if (response.ok) {
          const data = await response.json();
          console.log('User industry data:', data);
          setUserIndustry(data.industry);
          console.log('Set userIndustry to:', data.industry);
        } else {
          console.error('Failed to fetch user industry:', response.status);
          // Set a default industry if the API fails
          setUserIndustry('tech-software-development');
          console.log('Set fallback userIndustry to: tech-software-development');
        }
      } catch (error) {
        console.error('Error fetching user industry:', error);
        // Set a default industry if the API fails
        setUserIndustry('tech-software-development');
        console.log('Set fallback userIndustry to: tech-software-development');
      } finally {
        setIsLoadingIndustry(false);
      }
    };
    getUserIndustry();
  }, []);

  useEffect(() => {
    if (questionData) {
      setQuestions(prev => ({
        ...prev,
        [currentDifficulty]: questionData
      }));

      // Add to histories to avoid duplicates moving forward
      setQuestionHistory(prev => [...prev, questionData.title]);
      try {
        const updated = [questionData.title, ...persistentHistory.filter(t => t !== questionData.title)].slice(0, 20);
        setPersistentHistory(updated);
        localStorage.setItem('domainQuestionHistory', JSON.stringify(updated));
      } catch {}

      setIsGenerating(false);
    }
  }, [questionData, currentDifficulty, persistentHistory]);

  useEffect(() => {
    if (evaluationData) {
      setEvaluations(prev => ({
        ...prev,
        [currentDifficulty]: evaluationData
      }));
      // Store the score when evaluation is received
      setScores(prev => ({
        ...prev,
        [currentDifficulty]: evaluationData.score
      }));
      setIsEvaluating(false);
    }
  }, [evaluationData, currentDifficulty]);

  // Timer effect
  useEffect(() => {
    if (questionStarted && timeRemaining > 0 && !quizCompleted) {
      timerRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleTimeUp();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [questionStarted, timeRemaining, quizCompleted]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleRunCode = async () => {
    if (!userAnswers[currentDifficulty].trim()) {
      toast.error("Please write some code first");
      return;
    }

    setIsExecuting(true);
    setOutput("Executing code...");

    try {
      const detectedLanguage = detectLanguage(userAnswers[currentDifficulty]);
      const token = await submitCode(userAnswers[currentDifficulty], detectedLanguage);
      
      // Poll for results
      const result = await pollResults(token);
      const formattedOutput = formatOutput(result);
      setOutput(formattedOutput);
    } catch (error) {
      setOutput(`Error: ${error.message}`);
    } finally {
      setIsExecuting(false);
    }
  };

  const detectLanguage = (code) => {
    // Simple language detection based on code patterns
    if (code.includes('console.log') || code.includes('function') || code.includes('const ')) {
      return "63"; // JavaScript
    } else if (code.includes('print(') || code.includes('def ') || code.includes('import ')) {
      return "71"; // Python
    } else if (code.includes('public class') || code.includes('System.out.println')) {
      return "62"; // Java
    } else if (code.includes('#include') || code.includes('cout <<')) {
      return "54"; // C++
    } else if (code.includes('using System') || code.includes('Console.WriteLine')) {
      return "51"; // C#
    }
    return selectedLanguage; // Default to selected language
  };

  const submitCode = async (sourceCode, languageId) => {
    const response = await fetch('https://judge0-ce.p.rapidapi.com/submissions', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'X-RapidAPI-Key': process.env.NEXT_PUBLIC_RAPIDAPI_KEY,
        'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
      },
      body: JSON.stringify({
        source_code: sourceCode,
        language_id: languageId,
        stdin: ''
      })
    });

    const data = await response.json();
    return data.token;
  };

  const pollResults = async (token, maxAttempts = 10) => {
    for (let i = 0; i < maxAttempts; i++) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const response = await fetch(`https://judge0-ce.p.rapidapi.com/submissions/${token}`, {
        headers: {
          'X-RapidAPI-Key': process.env.NEXT_PUBLIC_RAPIDAPI_KEY,
          'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
        }
      });
      
      const data = await response.json();
      
      if (data.status?.id > 2) { // Status > 2 means processing is complete
        return data;
      }
    }
    
    throw new Error('Code execution timeout');
  };

  const formatOutput = (result) => {
    let output = '';
    
    if (result.stdout) {
      output += `Output:\n${result.stdout}\n\n`;
    }
    
    if (result.stderr) {
      output += `Errors:\n${result.stderr}\n\n`;
    }
    
    if (result.compile_output) {
      output += `Compilation:\n${result.compile_output}\n\n`;
    }
    
    if (result.message) {
      output += `Message:\n${result.message}\n\n`;
    }
    
    if (result.time) {
      output += `Execution Time: ${result.time}s\n`;
    }
    
    if (result.memory) {
      output += `Memory Used: ${result.memory}KB\n`;
    }
    
    return output || 'No output generated';
  };

  const handleStopCode = () => {
    setIsRunning(false);
    setIsExecuting(false);
  };

  const handleResetCode = () => {
    setUserAnswers(prev => ({
      ...prev,
      [currentDifficulty]: ""
    }));
    setOutput("");
    setIsRunning(false);
    setIsExecuting(false);
  };

  const handleSubmit = async () => {
    console.log('handleSubmit called');
    console.log('userIndustry:', userIndustry);
    console.log('currentAnswer:', userAnswers[currentDifficulty]);
    
    if (!userAnswers[currentDifficulty].trim()) {
      toast.error("Please provide an answer before submitting");
      return;
    }
    if (!userIndustry) {
      toast.error("Industry information not loaded. Please wait and try again.");
      console.error('userIndustry is null/undefined');
      return;
    }
    if (evaluations[currentDifficulty]) {
      toast.error("This section has already been submitted");
      return;
    }
    
    setIsEvaluating(true);
    try {
      console.log('Calling evaluateAnswerFn with:', {
        question: questions[currentDifficulty],
        answer: userAnswers[currentDifficulty],
        industry: userIndustry
      });
      await evaluateAnswerFn(questions[currentDifficulty], userAnswers[currentDifficulty], userIndustry);
    } catch (error) {
      console.error('Error in evaluateAnswerFn:', error);
      toast.error("Failed to evaluate answer");
      setIsEvaluating(false);
    }
  };

  const handleFinishQuiz = async () => {
    const completedScores = Object.values(scores).filter(score => score !== null);
    if (completedScores.length === 3) {
      const averageScore = completedScores.reduce((a, b) => a + b, 0) / 3;
      
      // Generate comprehensive AI feedback for all 3 levels
      try {
        await generateComprehensiveFeedback();
      } catch (error) {
        console.error('Error generating comprehensive feedback:', error);
        // Set a fallback message if comprehensive feedback fails
        setComprehensiveFeedback('Comprehensive feedback generation failed. Please review the individual question feedback below for detailed insights.');
        // Continue with quiz completion even if feedback generation fails
      }
      
      // Save Domain assessment with full per-difficulty Q/A unless suppressed (e.g., inside Complete Test)
      try {
        if (!suppressSave) {
          const diffs = ["easy", "medium", "hard"];
          const stripHtml = (html) => String(html || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
          const qa = diffs.map((d) => {
            const q = questions[d] || {};
            const evaln = evaluations[d] || {};
            const explanationText = [evaln.feedback, evaln.corrections].filter(Boolean).join("\n\n");
            return {
              question: stripHtml(q.question || q.title || `${d} question`),
              correctAnswer: "N/A",
              userAnswer: stripHtml(userAnswers[d] || "").slice(0, 4000),
              explanation: stripHtml(explanationText).slice(0, 4000),
            };
          });
          await saveQuizResult(qa, qa.map(q => q.userAnswer), Math.round(averageScore), "Domain");
        }
      } catch (e) {
        // non-blocking
      }

      if (onComplete) {
        const diffs = ["easy","medium","hard"];
        const detailed = diffs.map(d => ({
          difficulty: d,
          question: questions[d],
          userAnswer: userAnswers[d],
          evaluation: evaluations[d]
        }));
        
        // Create questions and answers arrays for complete test compatibility
        const allQuestions = diffs.map(d => questions[d]).filter(Boolean);
        const allAnswers = diffs.map(d => userAnswers[d]).filter(Boolean);
        
        onComplete(averageScore, { 
          details: detailed,
          questions: allQuestions,
          answers: allAnswers
        });
      }
      setQuizCompleted(true);
    } else {
      toast.error("Please complete all three questions before finishing");
    }
  };

  const handleTimeUp = () => {
    toast.warning("Time's up! Submitting your answer...");
    handleSubmit();
  };

  const generateComprehensiveFeedback = async () => {
    if (!userIndustry || Object.values(evaluations).some(evaluation => !evaluation)) {
      return;
    }

    setIsGeneratingFeedback(true);
    
    try {
      const response = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: `Please provide comprehensive feedback for a domain interview round with the following results:

Industry: ${userIndustry}
Easy Question Score: ${scores.easy}%
Medium Question Score: ${scores.medium}%
Hard Question Score: ${scores.hard}%

Easy Question Feedback: ${evaluations.easy?.feedback || 'No feedback available'}
Medium Question Feedback: ${evaluations.medium?.feedback || 'No feedback available'}
Hard Question Feedback: ${evaluations.hard?.feedback || 'No feedback available'}

Please provide:
1. Overall performance assessment
2. Strengths demonstrated across all levels
3. Areas for improvement
4. Specific recommendations for each difficulty level
5. Next steps for skill development
6. Industry-specific insights

Format the response in a clear, actionable way that helps the candidate understand their performance and how to improve.`,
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
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        userIndustry,
        scores,
        evaluations: Object.keys(evaluations).reduce((acc, key) => {
          acc[key] = evaluations[key] ? 'present' : 'missing';
          return acc;
        }, {})
      });
      setComprehensiveFeedback('Unable to generate comprehensive feedback at this time. Please try again later.');
    } finally {
      setIsGeneratingFeedback(false);
    }
  };

  const startNewQuiz = () => {
    setQuestions({ easy: null, medium: null, hard: null });
    setUserAnswers({ easy: "", medium: "", hard: "" });
    setEvaluations({ easy: null, medium: null, hard: null });
    setScores({ easy: null, medium: null, hard: null });
    setCurrentDifficulty("easy");
    setOutput("");
    setIsRunning(false);
    setTimeRemaining(90 * 60); // Reset to 1.5 hours
    setQuestionStarted(false);
    setQuestionHistory([]); // Clear question history
    setQuestionData(null); // Clear question data
    setEvaluationData(null); // Clear evaluation data
    setQuizCompleted(false); // Reset completion state
    setComprehensiveFeedback(null); // Clear comprehensive feedback
    setIsGeneratingFeedback(false); // Reset feedback generation state
    generateAllQuestions();
  };

  const handleStartQuiz = () => {
    setQuestionStarted(true);
    setTimeRemaining(90 * 60); // Start with 1.5 hours
    setQuestionHistory([]); // Clear question history
    setQuizCompleted(false); // Reset completion state
    generateAllQuestions();
  };

  // Helper that retries generation to ensure uniqueness
  const generateUniqueQuestion = async (difficulty, historyList) => {
    const maxAttempts = 3;
    let attempt = 0;
    let lastError = null;
    const seen = new Set(historyList);
    while (attempt < maxAttempts) {
      attempt += 1;
      try {
        const preferredLanguageName = (workspaceType === 'code') ?
          (
            {
              "63": "JavaScript",
              "71": "Python",
              "62": "Java",
              "54": "C++",
              "51": "C#"
            }[selectedLanguage] || "JavaScript"
          ) : null;
        const q = await generateDomainQuestionAPI(difficulty, Array.from(seen), preferredLanguageName);
        if (q && q.title && !seen.has(q.title)) return q;
        seen.add(q?.title || `unknown-${attempt}`);
      } catch (e) {
        lastError = e;
      }
    }
    if (lastError) throw lastError;
    throw new Error('Failed to generate unique question');
  };

  // Replace generateAllQuestions with a version that uses retry and persistent history
  const generateAllQuestions = async () => {
    setIsGenerating(true);
    try {
      // Start with combined history (persistent + session)
      const baseHistory = Array.from(new Set([...
        persistentHistory,
        ...questionHistory
      ].filter(Boolean)));

      // Generate easy question
      const easy = await generateUniqueQuestion("easy", baseHistory);
      setQuestions(prev => ({ ...prev, easy }));
      setQuestionHistory(prev => [...prev, easy?.title]);
      try {
        const updated = [easy?.title, ...baseHistory.filter(t => t !== easy?.title)].slice(0, 20);
        setPersistentHistory(updated);
        localStorage.setItem('domainQuestionHistory', JSON.stringify(updated));
      } catch {}

      // Generate medium question
      const medium = await generateUniqueQuestion("medium", [...baseHistory, easy?.title].filter(Boolean));
      setQuestions(prev => ({ ...prev, medium }));
      setQuestionHistory(prev => [...prev, medium?.title]);
      try {
        const updated = [medium?.title, easy?.title, ...baseHistory.filter(t => t !== medium?.title && t !== easy?.title)].slice(0, 20);
        setPersistentHistory(updated);
        localStorage.setItem('domainQuestionHistory', JSON.stringify(updated));
      } catch {}

      // Generate hard question
      const hard = await generateUniqueQuestion("hard", [...baseHistory, easy?.title, medium?.title].filter(Boolean));
      setQuestions(prev => ({ ...prev, hard }));
      setQuestionHistory(prev => [...prev, hard?.title]);
      try {
        const updated = [hard?.title, medium?.title, easy?.title, ...baseHistory.filter(t => t !== hard?.title && t !== medium?.title && t !== easy?.title)].slice(0, 20);
        setPersistentHistory(updated);
        localStorage.setItem('domainQuestionHistory', JSON.stringify(updated));
      } catch {}

      setIsGenerating(false);
    } catch (error) {
      toast.error("Failed to generate questions");
      setIsGenerating(false);
    }
  };

  const switchDifficulty = (difficulty) => {
    setCurrentDifficulty(difficulty);
    setOutput(""); // Clear output when switching
    // Clear the evaluation display when switching (but keep the evaluation data)
    setEvaluationData(null);
  };

  const getRound2TypeInfo = () => {
    try {
      if (!userIndustry) return { name: "Domain Questions", description: "Test your technical knowledge and expertise in your industry", icon: FileText };
      
      const industryId = userIndustry.split('-')[0];
      const industryData = industries.find(ind => ind.id === industryId);
      
      if (!industryData) return { name: "Domain Questions", description: "Test your technical knowledge and expertise in your industry", icon: FileText };
      
      const round2TypeMap = {
        coding: { name: "Coding Questions", description: "Programming problems, algorithms, and coding challenges", icon: Code },
        case_study: { name: "Case Study Questions", description: "Business case studies and strategic analysis", icon: Calculator },
        scenario_based: { name: "Scenario Questions", description: "Healthcare scenarios and medical decision making", icon: FileText },
        technical_mcq: { name: "Technical Questions", description: "Technical problems and engineering solutions", icon: Calculator },
        business_scenario: { name: "Business Scenarios", description: "Retail and e-commerce business scenarios", icon: Calculator },
        creative_task: { name: "Creative Tasks", description: "Creative problem solving and content creation", icon: Lightbulb },
        lesson_plan: { name: "Lesson Planning", description: "Educational scenarios and teaching methodologies", icon: FileText },
        technical_case: { name: "Technical Cases", description: "Energy and utilities technical cases", icon: Calculator },
        technical_scenario: { name: "Technical Scenarios", description: "Transportation and logistics scenarios", icon: Calculator },
        practical_scenario: { name: "Practical Scenarios", description: "Agricultural and food production scenarios", icon: FileText },
        project_scenario: { name: "Project Scenarios", description: "Construction and real estate project scenarios", icon: Calculator },
        service_scenario: { name: "Service Scenarios", description: "Hospitality and tourism service scenarios", icon: FileText },
        impact_scenario: { name: "Impact Scenarios", description: "Non-profit and social impact scenarios", icon: Lightbulb }
      };
      
      return round2TypeMap[industryData.round2Type] || { name: "Domain Questions", description: "Test your technical knowledge and expertise in your industry", icon: FileText };
    } catch (error) {
      console.error('Error getting round2 type info:', error);
      return { name: "Domain Questions", description: "Test your technical knowledge and expertise in your industry", icon: FileText };
    }
  };

  const getWorkspaceType = () => {
    try {
      if (!userIndustry) return "text";
      
      const industryId = userIndustry.split('-')[0];
      const industryData = industries.find(ind => ind.id === industryId);
      
      if (!industryData) return "text";
      
      const workspaceTypes = {
        coding: "code",
        case_study: "text",
        scenario_based: "text",
        technical_mcq: "text",
        business_scenario: "text",
        creative_task: "text",
        lesson_plan: "text",
        technical_case: "text",
        technical_scenario: "text",
        practical_scenario: "text",
        project_scenario: "text",
        service_scenario: "text",
        impact_scenario: "text"
      };
      
      return workspaceTypes[industryData.round2Type] || "text";
    } catch (error) {
      console.error('Error getting workspace type:', error);
      return "text";
    }
  };

  const getCodeExample = (languageId) => {
    const examples = {
      "63": "console.log('Hello, World!');", // JavaScript
      "71": "print('Hello, World!')", // Python
      "62": "public class Main {\n    public static void main(String[] args) {\n        System.out.println(\"Hello, World!\");\n    }\n}", // Java
      "54": "#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << \"Hello, World!\" << endl;\n    return 0;\n}", // C++
      "51": "using System;\n\nclass Program {\n    static void Main() {\n        Console.WriteLine(\"Hello, World!\");\n    }\n}" // C#
    };
    return examples[languageId] || "// Write your code here";
  };

  if (isLoadingIndustry) {
    return <BarLoader className="mt-4" width={"100%"} color="gray" />;
  }

  if (generatingQuestion || isGenerating) {
    return <BarLoader className="mt-4" width={"100%"} color="gray" />;
  }

  // Show results if quiz is completed
  if (quizCompleted) {
    const completedScores = Object.values(scores).filter(score => score !== null);
    const averageScore = completedScores.reduce((a, b) => a + b, 0) / 3;
    return (
      <div className="mx-2 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl font-bold text-green-600">Domain Round Completed!</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{averageScore.toFixed(1)}%</p>
                <p className="text-muted-foreground">Average Score</p>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {difficulties.map((diff) => (
                  <div key={diff.key} className="text-center">
                    <p className="font-semibold">{diff.label}</p>
                    <p className={`text-lg ${scores[diff.key] >= 60 ? 'text-green-600' : 'text-red-600'}`}>
                      {scores[diff.key] ? scores[diff.key].toFixed(1) + '%' : 'Not completed'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={startNewQuiz} className="w-full">
              Start New Quiz
            </Button>
          </CardFooter>
        </Card>

        {/* Comprehensive AI Feedback */}
        {isGeneratingFeedback && (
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
              <CardTitle className="text-lg font-bold text-blue-600 flex items-center justify-between">
                <span>Comprehensive AI Feedback</span>
                {comprehensiveFeedback.includes('failed') && (
                  <Button 
                    onClick={generateComprehensiveFeedback}
                    disabled={isGeneratingFeedback}
                    size="sm"
                    variant="outline"
                  >
                    {isGeneratingFeedback ? 'Retrying...' : 'Retry'}
                  </Button>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div 
                className="prose prose-gray dark:prose-invert max-w-none text-sm bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg whitespace-pre-line"
                dangerouslySetInnerHTML={{ __html: comprehensiveFeedback }}
              />
            </CardContent>
          </Card>
        )}

        {/* Individual Question Feedback */}
        <div className="grid gap-4">
          {difficulties.map((diff) => {
            const evaluation = evaluations[diff.key];
            if (!evaluation) return null;
            
            return (
              <Card key={diff.key}>
                <CardHeader>
                  <CardTitle className="text-lg font-bold flex items-center justify-between">
                    <span>{diff.label} Question Feedback</span>
                    <span className={`text-lg ${evaluation.score >= 60 ? 'text-green-600' : 'text-red-600'}`}>
                      {evaluation.score.toFixed(1)}%
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h5 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Feedback:</h5>
                    <div 
                      className="prose prose-gray dark:prose-invert max-w-none text-sm bg-gray-50 dark:bg-gray-800 p-4 rounded-lg"
                      dangerouslySetInnerHTML={{ __html: evaluation.feedback }}
                    />
                  </div>
                  
                  {evaluation.corrections && (
                    <div>
                      <h5 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Corrections:</h5>
                      <div 
                        className="prose prose-gray dark:prose-invert max-w-none text-sm bg-red-50 dark:bg-red-900/20 p-4 rounded-lg"
                        dangerouslySetInnerHTML={{ __html: evaluation.corrections }}
                      />
                    </div>
                  )}
                  
                  {evaluation.improvementTips && evaluation.improvementTips.length > 0 && (
                    <div>
                      <h5 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Improvement Tips:</h5>
                      <ul className="list-disc list-inside space-y-1 text-sm bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                        {evaluation.improvementTips.map((tip, index) => (
                          <li key={index} className="text-gray-700 dark:text-gray-300">{tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  const round2TypeInfo = getRound2TypeInfo();
  const workspaceType = getWorkspaceType();

  if (!questions.easy && !questions.medium && !questions.hard) {
    return (
      <Card className="mx-2">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-green-600 flex items-center space-x-2">
            <round2TypeInfo.icon className="h-6 w-6" />
            <span>{round2TypeInfo.name}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            {round2TypeInfo.description} (3 questions: Easy, Medium, Hard - 1.5 hours total)
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            <strong>Format:</strong> Interactive questions with detailed evaluation
          </p>
        </CardContent>
        <CardFooter>
          <Button onClick={handleStartQuiz} className="w-full">
            Start {round2TypeInfo.name}
          </Button>
        </CardFooter>
      </Card>
    );
  }

  const currentQuestion = questions[currentDifficulty];
  const currentAnswer = userAnswers[currentDifficulty];
  const currentEvaluation = evaluations[currentDifficulty];

  // Safety check to prevent rendering with invalid data
  if (!userIndustry) {
    return (
      <Card className="mx-2">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-red-600">Error Loading Quiz</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Unable to load user industry information. Please refresh the page or try again later.
          </p>
        </CardContent>
        <CardFooter>
          <Button onClick={() => window.location.reload()} className="w-full">
            Refresh Page
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <>
      {questionStarted && (
        <div className="mx-2 mb-4">
          <div className="flex justify-between items-center bg-gray-100 p-3 rounded-lg">
            <div className="flex items-center space-x-4">
              <div>
                <span className="font-semibold">Domain Quiz</span>
                <span className="text-sm text-muted-foreground ml-2">(1.5 hours total)</span>
              </div>
              <div className="flex space-x-2">
                {difficulties.map((diff) => {
                  const evalStatus = evaluations[diff.key];
                  let statusIcon = null;
                  if (evalStatus) {
                    statusIcon = evalStatus.score >= 60 ? (
                      <span className="ml-1 text-green-600">✓</span>
                    ) : (
                      <span className="ml-1 text-red-600">✗</span>
                    );
                  } else {
                    statusIcon = <span className="ml-1 text-gray-400">Not Completed</span>;
                  }
                  return (
                    <Button
                      key={diff.key}
                      variant={currentDifficulty === diff.key ? "default" : "outline"}
                      size="sm"
                      onClick={() => switchDifficulty(diff.key)}
                      className={`${diff.color} ${currentDifficulty === diff.key ? diff.bgColor : ''}`}
                    >
                      {diff.label}
                      {scores[diff.key] && (
                        <span className="ml-1 text-xs">({scores[diff.key].toFixed(0)}%)</span>
                      )}
                      {statusIcon}
                    </Button>
                  );
                })}
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-green-700">Time Remaining</div>
              <div className="font-mono text-green-900 text-lg">{formatTime(timeRemaining)}</div>
            </div>
          </div>
        </div>
      )}
      
      <div className="mx-2 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Side - Question */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-bold text-green-600 flex items-center justify-between">
              <span>{currentQuestion?.title || `${currentDifficulty.charAt(0).toUpperCase() + currentDifficulty.slice(1)} Question`}</span>
              <span className={`px-2 py-1 rounded text-xs font-medium ${difficulties.find(d => d.key === currentDifficulty)?.color}`}>
                {currentDifficulty.charAt(0).toUpperCase() + currentDifficulty.slice(1)}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {currentQuestion && (
              <>
                <div 
                  className="prose max-w-none dark:prose-invert"
                  dangerouslySetInnerHTML={{ __html: currentQuestion.question }}
                />
                
                {currentQuestion.hints && currentQuestion.hints.length > 0 && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                    <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Hints:</h4>
                    <ul className="list-disc list-inside space-y-1 text-blue-700 dark:text-blue-300">
                      {currentQuestion.hints.map((hint, index) => (
                        <li key={index}>{hint}</li>
                      ))}
                    </ul>
                  </div>
                )}

              </>
            )}
          </CardContent>
        </Card>

        {/* Right Side - Editor */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-bold text-blue-600">
              {workspaceType === "code" ? "Code Editor" : "Answer Editor"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {workspaceType === "code" && (
              <>
                <div className="flex items-center justify-between">
                  <Label htmlFor="language">Programming Language:</Label>
                  <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {languageOptions.map((lang) => (
                        <SelectItem key={lang.id} value={lang.id}>
                          {lang.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="code">Your Code:</Label>
                  <Textarea
                    id="code"
                    ref={editorRef}
                    value={userAnswers[currentDifficulty]}
                    onChange={(e) => setUserAnswers(prev => ({
                      ...prev,
                      [currentDifficulty]: e.target.value
                    }))}
                    placeholder={getCodeExample(selectedLanguage)}
                    className="font-mono min-h-[300px] dark:bg-gray-800 dark:text-white"
                    disabled={!!evaluations[currentDifficulty]}
                  />
                </div>
                
                <div className="flex space-x-2">
                  <Button 
                    onClick={handleRunCode} 
                    disabled={isExecuting || !userAnswers[currentDifficulty].trim()}
                    className="flex items-center space-x-2"
                  >
                    <Play className="h-4 w-4" />
                    <span>Run Code</span>
                  </Button>
                  <Button 
                    onClick={handleStopCode} 
                    disabled={!isExecuting}
                    variant="outline"
                    className="flex items-center space-x-2"
                  >
                    <Square className="h-4 w-4" />
                    <span>Stop</span>
                  </Button>
                  <Button 
                    onClick={handleResetCode} 
                    variant="outline"
                    className="flex items-center space-x-2"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Reset</span>
                  </Button>
                </div>
                
                {output && (
                  <div className="space-y-2">
                    <Label>Output:</Label>
                    <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg font-mono text-sm whitespace-pre-wrap max-h-40 overflow-y-auto dark:text-white">
                      {output}
                    </div>
                  </div>
                )}
              </>
            )}

            {workspaceType === "text" && (
              <div className="space-y-2">
                <Label htmlFor="answer">Your Answer:</Label>
                <Textarea
                  id="answer"
                  value={userAnswers[currentDifficulty]}
                  onChange={e => setUserAnswers(prev => ({ ...prev, [currentDifficulty]: e.target.value }))}
                  rows={10}
                  minLength={10}
                  className="min-h-[300px] font-mono text-base dark:bg-gray-800 dark:text-white border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                  disabled={!!evaluations[currentDifficulty]}
                />
              </div>
            )}

            <div className="flex justify-end space-x-2 pt-4">
              <Button
                onClick={handleSubmit}
                disabled={!userAnswers[currentDifficulty].trim() || isEvaluating || !userIndustry || !!evaluations[currentDifficulty]}
                className="flex items-center space-x-2"
              >
                {isEvaluating ? (
                  <BarLoader className="h-4 w-4" color="white" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>{isEvaluating ? "Evaluating..." : "Submit Answer"}</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Full Width Evaluation Results */}
      {currentEvaluation && (
        <div className="mx-2 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-bold text-green-600">Evaluation Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-gray-900 dark:text-gray-100">Score</h4>
                <div className="text-right">
                  <div className="text-3xl font-bold text-green-600">{currentEvaluation.score}%</div>
                  <div className="text-sm text-muted-foreground">Performance</div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h5 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Feedback:</h5>
                  <div 
                    className="prose prose-gray dark:prose-invert max-w-none text-sm bg-gray-50 dark:bg-gray-800 p-4 rounded-lg"
                    dangerouslySetInnerHTML={{ __html: currentEvaluation.feedback }}
                  />
                </div>
                
                {currentEvaluation.corrections && (
                  <div>
                    <h5 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Corrections:</h5>
                    <div 
                      className="prose prose-gray dark:prose-invert max-w-none text-sm bg-red-50 dark:bg-red-900/20 p-4 rounded-lg"
                      dangerouslySetInnerHTML={{ __html: currentEvaluation.corrections }}
                    />
                  </div>
                )}
                
                {currentEvaluation.improvementTips && currentEvaluation.improvementTips.length > 0 && (
                  <div>
                    <h5 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Improvement Tips:</h5>
                    <ul className="list-disc list-inside space-y-1 text-sm bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                      {currentEvaluation.improvementTips.map((tip, index) => (
                        <li key={index} className="text-gray-700 dark:text-gray-300">{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Completion Message - Show when all sections are submitted */}
      {Object.values(evaluations).filter(evaluation => evaluation !== null).length === 3 && !quizCompleted && (
        <div className="mx-2 mt-6">
          <Card className="border-2 border-green-200 bg-green-50 dark:bg-green-900/20">
            <CardContent className="pt-6">
              <div className="text-center space-y-4">
                <h3 className="text-xl font-bold text-green-700 dark:text-green-300">
                  All Sections Completed! 🎉
                </h3>
                <p className="text-green-600 dark:text-green-400">
                  You have successfully submitted all three sections. Your final score will be calculated as the average of all three sections.
                </p>
                <div className="grid grid-cols-3 gap-4">
                  {difficulties.map((diff) => (
                    <div key={diff.key} className="text-center">
                      <p className="font-semibold text-green-700 dark:text-green-300">{diff.label}</p>
                      <p className={`text-lg font-bold ${scores[diff.key] >= 60 ? 'text-green-600' : 'text-red-600'}`}>
                        {scores[diff.key] ? scores[diff.key].toFixed(1) + '%' : 'N/A'}
                      </p>
                    </div>
                  ))}
                </div>
                <Button 
                  onClick={handleFinishQuiz}
                  disabled={isGeneratingFeedback}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  {isGeneratingFeedback ? (
                    <>
                      <BarLoader className="h-4 w-4 mr-2" color="white" />
                      Generating Feedback...
                    </>
                  ) : (
                    "View Final Results"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Finish Quiz Button - Full Width */}
      {Object.values(evaluations).filter(evaluation => evaluation !== null).length === 3 && (
        <div className="mx-2 mt-6 flex justify-center">
          <Button 
            onClick={handleFinishQuiz}
            disabled={isGeneratingFeedback}
            size="lg"
            className="px-8"
          >
            {isGeneratingFeedback ? (
              <>
                <BarLoader className="h-4 w-4 mr-2" color="white" />
                Generating Feedback...
              </>
            ) : (
              "Finish Quiz"
            )}
          </Button>
        </div>
      )}
    </>
  );
} 