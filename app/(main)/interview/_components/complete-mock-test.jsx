"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { 
  Brain, 
  Target, 
  MessageCircle, 
  Trophy, 
  CheckCircle, 
  XCircle,
  ArrowRight,
  RefreshCw
} from "lucide-react";
import AptitudeQuiz from "./aptitude-quiz";
import DomainQuiz from "./domain-quiz";
import CommunicationQuiz from "./communication-quiz";
import { industries } from "@/data/industries";
import { createCompleteTest, updateCompleteTest, saveQuizResult } from "@/actions/interview";
import { BarLoader } from "react-spinners";

export default function CompleteMockTest() {
  const [currentRound, setCurrentRound] = useState(0); // 0: not started, 1: aptitude, 2: domain, 3: communication, 4: completed
  const [scores, setScores] = useState({
    aptitude: null,
    domain: null,
    communication: null,
  });
  const [roundPayloads, setRoundPayloads] = useState({
    aptitude: null,
    domain: null,
    communication: null,
  });
  const [completeSaved, setCompleteSaved] = useState(false);
  const [userIndustry, setUserIndustry] = useState(null);
  const [roundResults, setRoundResults] = useState([]);
  const [testCompleted, setTestCompleted] = useState(false);
  const [completeTestId, setCompleteTestId] = useState(null);
  const [domainTimeLimit, setDomainTimeLimit] = useState(20);
  const [comprehensiveFeedback, setComprehensiveFeedback] = useState(null);
  const [isGeneratingFeedback, setIsGeneratingFeedback] = useState(false);
  const [failedRound, setFailedRound] = useState(null);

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

  const CUT_OFF_SCORE = 60;

  useEffect(() => {
    // Get user's industry info
    const getUserIndustry = async () => {
      try {
        const response = await fetch('/api/user/industry');
        if (response.ok) {
          const data = await response.json();
          setUserIndustry(data.industry);
          
          // Set domain time limit based on round2Type
          const industryId = data.industry.split('-')[0];
          const industryData = industries.find(ind => ind.id === industryId);
          
          if (industryData) {
            const round2Type = industryData.round2Type;
            // Set time limits based on question type
            const timeLimits = {
              coding: 45, // Coding questions need more time
              case_study: 45, // Case studies need more time
              scenario_based: 45, // Scenario questions need more time
              technical_mcq: 20, // MCQ questions need less time
              business_scenario: 30, // Business scenarios need moderate time
              creative_task: 30, // Creative tasks need moderate time
              lesson_plan: 30, // Lesson planning needs moderate time
              technical_case: 45, // Technical cases need more time
              technical_scenario: 45, // Technical scenarios need more time
              practical_scenario: 30, // Practical scenarios need moderate time
              project_scenario: 30, // Project scenarios need moderate time
              service_scenario: 30, // Service scenarios need moderate time
              impact_scenario: 30, // Impact scenarios need moderate time
            };
            
            setDomainTimeLimit(timeLimits[round2Type] || 20);
          }
        }
      } catch (error) {
        console.error('Error fetching user industry:', error);
      }
    };
    getUserIndustry();
  }, []);

  const getRound2TypeInfo = () => {
    if (!userIndustry) return { name: "Domain Questions", description: "Test your technical knowledge and expertise in your industry" };
    
    const industryId = userIndustry.split('-')[0];
    const industryData = industries.find(ind => ind.id === industryId);
    
    if (!industryData) return { name: "Domain Questions", description: "Test your technical knowledge and expertise in your industry" };
    
    const round2TypeMap = {
      coding: { name: "Coding Questions", description: "Programming problems, algorithms, and coding challenges" },
      case_study: { name: "Case Study Questions", description: "Business case studies and strategic analysis" },
      scenario_based: { name: "Scenario Questions", description: "Healthcare scenarios and medical decision making" },
      technical_mcq: { name: "Technical MCQ", description: "Technical multiple choice questions and engineering principles" },
      business_scenario: { name: "Business Scenarios", description: "Retail and e-commerce business scenarios" },
      creative_task: { name: "Creative Tasks", description: "Creative problem solving and content creation" },
      lesson_plan: { name: "Lesson Planning", description: "Educational scenarios and teaching methodologies" },
      technical_case: { name: "Technical Cases", description: "Energy and utilities technical cases" },
      technical_scenario: { name: "Technical Scenarios", description: "Transportation and logistics scenarios" },
      practical_scenario: { name: "Practical Scenarios", description: "Agricultural and food production scenarios" },
      project_scenario: { name: "Project Scenarios", description: "Construction and real estate project scenarios" },
      service_scenario: { name: "Service Scenarios", description: "Hospitality and tourism service scenarios" },
      impact_scenario: { name: "Impact Scenarios", description: "Non-profit and social impact scenarios" }
    };
    
    return round2TypeMap[industryData.round2Type] || { name: "Domain Questions", description: "Test your technical knowledge and expertise in your industry" };
  };

  const handleRoundComplete = async (round, score, payload) => {
    const newScores = { ...scores, [round]: score };
    setScores(newScores);
    if (payload) {
      setRoundPayloads(prev => ({ ...prev, [round]: payload }));
    }
    
    const passed = score >= CUT_OFF_SCORE;
    const roundInfo = {
      round,
      score,
      passed,
      timestamp: new Date(),
    };
    
    setRoundResults(prev => [...prev, roundInfo]);
    
    // Update complete test in database
    if (completeTestId) {
      try {
        await updateCompleteTest(completeTestId, round, score, passed);
      } catch (error) {
        console.error('Error updating complete test:', error);
      }
    }
    
    if (passed) {
      toast.success(`${round.charAt(0).toUpperCase() + round.slice(1)} round passed! Score: ${score}%`);
      
      // Save individual round result
      try {
        if (payload && payload.questions && payload.answers) {
          await saveQuizResult(payload.questions, payload.answers, score, round.charAt(0).toUpperCase() + round.slice(1));
        }
      } catch (error) {
        console.error(`Error saving ${round} round result:`, error);
      }
      
      if (round === 'aptitude') {
        setCurrentRound(2); // Move to domain round
      } else if (round === 'domain') {
        setCurrentRound(3); // Move to communication round
      } else if (round === 'communication') {
        setCurrentRound(4); // Test completed
        setTestCompleted(true);
        
        // Save complete test result
        try {
          if (!completeSaved) {
            const overallScore = calculateOverallFromScores({ ...newScores });
            const combined = buildCompleteTestQuestions(roundPayloads);
            await saveQuizResult(combined.questions, combined.userAnswers, overallScore, "Complete Test");
            setCompleteSaved(true);
          }
        } catch (error) {
          console.error('Error saving complete test result:', error);
        }
        // Generate comprehensive feedback for all three rounds upon success
        try {
          const combined = buildCompleteTestQuestions(roundPayloads);
          await generateComprehensiveFeedback('All Rounds', calculateOverallFromScores({ ...newScores }), [...roundResults, roundInfo], combined);
        } catch (e) {}

        toast.success("Congratulations! You've completed all rounds successfully!");
      }
    } else {
      toast.error(`${round.charAt(0).toUpperCase() + round.slice(1)} round failed. Score: ${score}% (Required: ${CUT_OFF_SCORE}%)`);
      setFailedRound(round);
      setCurrentRound(0); // Back to start
      
      // Generate comprehensive feedback for failed round
      try {
        const partialCombined = buildCompleteTestQuestions({
          aptitude: round === 'aptitude' ? payload : roundPayloads.aptitude,
          domain: round === 'domain' ? payload : roundPayloads.domain,
          communication: null,
        });
        await generateComprehensiveFeedback(round, score, [...roundResults, roundInfo], partialCombined);
      } catch (error) {
        console.error('Error generating feedback for failed round:', error);
      }

      // Save an assessment entry for Complete Test even on failure so performance shows it (once per attempt)
      try {
        if (!completeSaved) {
          const combined = buildCompleteTestQuestions(roundPayloads);
          const overallScore = calculateOverallFromScores({ ...newScores });
          await saveQuizResult(combined.questions, combined.userAnswers, overallScore, "Complete Test");
          setCompleteSaved(true);
        }
      } catch (error) {
        // non-blocking
      }
    }
  };

  const buildCompleteTestQuestions = (payloads) => {
    const out = [];
    const pushAptitude = () => {
      const p = payloads.aptitude;
      if (!p?.questions) return;
      p.questions.forEach((q, i) => {
        out.push({
          question: q.question,
          answer: q.correctAnswer,
          userAnswer: (p.answers || [])[i],
          isCorrect: q.correctAnswer === (p.answers || [])[i],
          explanation: q.explanation,
        });
      });
    };
    const pushDomain = () => {
      const p = payloads.domain;
      if (!p?.details) return;
      p.details.forEach((d) => {
        const qText = (d.question?.question || d.question?.title || '').toString();
        const userAns = (d.userAnswer || '').toString();
        const exp = [d.evaluation?.feedback, d.evaluation?.corrections].filter(Boolean).join('\n\n');
        out.push({
          question: qText,
          answer: 'N/A',
          userAnswer: userAns,
          isCorrect: false,
          explanation: exp,
        });
      });
    };
    const pushCommunication = () => {
      const p = payloads.communication;
      if (!p?.questions) return;
      p.questions.forEach((q, i) => {
        out.push({
          question: q.question,
          answer: q.correctAnswer || q.sampleAnswer || 'N/A',
          userAnswer: (p.answers || [])[i],
          isCorrect: q.correctAnswer ? q.correctAnswer === (p.answers || [])[i] : false,
          explanation: q.explanation || (Array.isArray(q.evaluationCriteria) ? q.evaluationCriteria.join(', ') : ''),
        });
      });
    };
    pushAptitude();
    pushDomain();
    pushCommunication();
    return { questions: out, userAnswers: out.map(q => q.userAnswer) };
  };

  const calculateOverallFromScores = (sc) => {
    const vals = [sc.aptitude, sc.domain, sc.communication].filter(v => typeof v === 'number');
    if (vals.length === 0) return 0;
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  };

  const startTest = async () => {
    try {
      // Create new complete test record
      const test = await createCompleteTest();
      setCompleteTestId(test.id);
    } catch (error) {
      console.error('Error creating complete test:', error);
    }
    
    setCurrentRound(1);
    setScores({ aptitude: null, domain: null, communication: null });
    setRoundResults([]);
    setTestCompleted(false);
  };

  const resetTest = () => {
    setCurrentRound(0);
    setScores({ aptitude: null, domain: null, communication: null });
    setRoundResults([]);
    setTestCompleted(false);
    setCompleteTestId(null);
    setComprehensiveFeedback(null);
    setIsGeneratingFeedback(false);
    setFailedRound(null);
  };

  const calculateOverallScore = () => {
    const validScores = Object.values(scores).filter(score => score !== null);
    if (validScores.length === 0) return 0;
    return Math.round(validScores.reduce((sum, score) => sum + score, 0) / validScores.length);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreStatus = (score) => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Good";
    return "Needs Improvement";
  };

  const generateComprehensiveFeedback = async (round, score, roundResults, combinedQA) => {
    setIsGeneratingFeedback(true);
    
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      const response = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          question: `Please provide comprehensive feedback for a complete mock interview test with the following results:

Industry: ${userIndustry}
Failed Round: ${round}
Score in Failed Round: ${score}%
Cut-off Required: ${CUT_OFF_SCORE}%

All Round Results:
${roundResults.map(result => `
${result.round.charAt(0).toUpperCase() + result.round.slice(1)} Round: ${result.score}% (${result.passed ? 'Passed' : 'Failed'})
`).join('')}

Questions and Answers So Far:
${(combinedQA?.questions || []).map((q, idx) => `
Q${idx + 1}: ${q.question}
Your Answer: ${q.userAnswer || 'N/A'}
Correct Answer: ${q.answer || 'N/A'}
Explanation: ${q.explanation || 'N/A'}
`).join('')}

Please provide:
1. If failed: Analysis of why the candidate failed in the ${round} round
2. Specific areas that need improvement by round
3. Study recommendations per round
4. General interview preparation tips
5. How to better prepare for the next attempt
6. Industry-specific advice for ${userIndustry}
7. Actionable tips per round (bullet points)

Format the response in a clear, actionable way that helps the candidate understand performance and how to improve for the next attempt.`,
          roadmapOnly: true
        }),
      });
      clearTimeout(timeout);

      if (response.ok) {
        const data = await response.json();
        setComprehensiveFeedback(sanitizeFeedback(data.answer));
      } else {
        setComprehensiveFeedback('Unable to generate feedback right now. Please review the per-round details above.');
      }
    } catch (error) {
      setComprehensiveFeedback('Unable to generate feedback right now. Please review the per-round details above.');
    } finally {
      setIsGeneratingFeedback(false);
    }
  };

  const round2TypeInfo = getRound2TypeInfo();

  // Show individual round components
  if (currentRound === 1) {
    return (
      <div className="space-y-4">
        <Button 
          variant="outline" 
          onClick={() => setCurrentRound(0)}
          className="mb-4"
        >
          ← Back to Complete Test
        </Button>
        <AptitudeQuiz onComplete={(score, payload) => handleRoundComplete("aptitude", score, payload)} timeLimit={35} suppressSave={true} />
      </div>
    );
  }

  if (currentRound === 2) {
    return (
      <div className="space-y-4">
        <Button 
          variant="outline" 
          onClick={() => setCurrentRound(0)}
          className="mb-4"
        >
          ← Back to Complete Test
        </Button>
        <DomainQuiz onComplete={(score, payload) => handleRoundComplete("domain", score, payload)} suppressSave={true} />
      </div>
    );
  }

  if (currentRound === 3) {
    return (
      <div className="space-y-4">
        <Button 
          variant="outline" 
          onClick={() => setCurrentRound(0)}
          className="mb-4"
        >
          ← Back to Complete Test
        </Button>
        <CommunicationQuiz onComplete={(score, payload) => handleRoundComplete("communication", score, payload)} timeLimit={15} suppressSave={true} />
      </div>
    );
  }

  // Show test completion results
  if (currentRound === 4 && testCompleted) {
    const overallScore = calculateOverallScore();
    return (
      <Card className="border-2 border-green-200">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Trophy className="h-16 w-16 text-green-600" />
          </div>
          <CardTitle className="text-3xl font-bold text-green-600">
            Complete Test Passed!
          </CardTitle>
          <p className="text-muted-foreground">
            Congratulations! You've successfully completed all three rounds
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <div className={`text-4xl font-bold ${getScoreColor(overallScore)}`}>
              {overallScore}%
            </div>
            <p className="text-lg text-muted-foreground">Overall Score</p>
            <p className="text-sm text-muted-foreground">
              {getScoreStatus(overallScore)} Performance
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className={`text-2xl font-bold ${getScoreColor(scores.aptitude)}`}>
                {scores.aptitude}%
              </div>
              <p className="text-sm text-muted-foreground">Aptitude</p>
              <CheckCircle className="h-5 w-5 text-green-600 mx-auto mt-1" />
            </div>
            <div className="text-center">
              <div className={`text-2xl font-bold ${getScoreColor(scores.domain)}`}>
                {scores.domain}%
              </div>
              <p className="text-sm text-muted-foreground">Domain</p>
              <CheckCircle className="h-5 w-5 text-green-600 mx-auto mt-1" />
            </div>
            <div className="text-center">
              <div className={`text-2xl font-bold ${getScoreColor(scores.communication)}`}>
                {scores.communication}%
              </div>
              <p className="text-sm text-muted-foreground">Communication</p>
              <CheckCircle className="h-5 w-5 text-green-600 mx-auto mt-1" />
            </div>
          </div>

          <div className="flex justify-center space-x-4">
            <Button onClick={resetTest} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Take Test Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Show test overview and start button
  return (
    <Card className="border-2 border-primary/20">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <Trophy className="h-16 w-16 text-primary" />
        </div>
        <CardTitle className="text-3xl font-bold">Complete Mock Interview Test</CardTitle>
        <p className="text-muted-foreground">
          Take all three rounds in sequence with cut-off requirements
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="font-semibold text-yellow-800 mb-2">Important Rules:</h3>
          <ul className="text-sm text-yellow-700 space-y-1">
            <li>• You must score at least 60% in each round to proceed</li>
            <li>• If you fail any round, you must restart the entire test</li>
            <li>• All rounds must be completed in sequence</li>
            <li>• You can retake the test as many times as needed</li>
            <li>• Each round has a time limit - test will auto-submit when time expires</li>
          </ul>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Round 1: Aptitude */}
          <Card className="border-2 border-blue-200">
            <CardHeader className="text-center pb-2">
              <div className="flex justify-center mb-2">
                <Brain className="h-8 w-8 text-blue-600" />
              </div>
              <CardTitle className="text-lg font-bold text-blue-600">Round 1: Aptitude</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-2">
              <p className="text-sm text-muted-foreground">25 Questions</p>
              <div className="text-lg font-semibold text-blue-600">
                Cut-off: {CUT_OFF_SCORE}%
              </div>
              <p className="text-xs text-muted-foreground">
                15 Aptitude + 10 Technical
              </p>
              <p className="text-xs text-muted-foreground font-medium">
                Time: 35 minutes
              </p>
            </CardContent>
          </Card>

          {/* Round 2: Domain */}
          <Card className="border-2 border-green-200">
            <CardHeader className="text-center pb-2">
              <div className="flex justify-center mb-2">
                <Target className="h-8 w-8 text-green-600" />
              </div>
              <CardTitle className="text-lg font-bold text-green-600">Round 2: {round2TypeInfo.name}</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-2">
              <p className="text-sm text-muted-foreground">10 Questions</p>
              <div className="text-lg font-semibold text-green-600">
                Cut-off: {CUT_OFF_SCORE}%
              </div>
              <p className="text-xs text-muted-foreground">
                {round2TypeInfo.description}
              </p>
              <p className="text-xs text-muted-foreground font-medium">
                Time: {domainTimeLimit} minutes
              </p>
            </CardContent>
          </Card>

          {/* Round 3: Communication */}
          <Card className="border-2 border-purple-200">
            <CardHeader className="text-center pb-2">
              <div className="flex justify-center mb-2">
                <MessageCircle className="h-8 w-8 text-purple-600" />
              </div>
              <CardTitle className="text-lg font-bold text-purple-600">Round 3: Communication</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-2">
              <p className="text-sm text-muted-foreground">15 Questions</p>
              <div className="text-lg font-semibold text-purple-600">
                Cut-off: {CUT_OFF_SCORE}%
              </div>
              <p className="text-xs text-muted-foreground">
                Behavioral & Communication Skills
              </p>
              <p className="text-xs text-muted-foreground font-medium">
                Time: 15 minutes
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
          <Button onClick={startTest} size="lg" className="h-12 px-8">
            <ArrowRight className="h-5 w-5 mr-2" />
            Start Complete Test
          </Button>
        </div>

        {roundResults.length > 0 && (
          <div className="mt-6">
            <h3 className="font-semibold mb-3">Recent Attempts:</h3>
            <div className="space-y-2">
              {roundResults.slice(-5).reverse().map((result, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center space-x-3">
                    {result.passed ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-600" />
                    )}
                    <span className="font-medium capitalize">{result.round} Round</span>
                  </div>
                  <div className="text-right">
                    <div className={`font-bold ${getScoreColor(result.score)}`}>
                      {result.score}%
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {result.passed ? "Passed" : "Failed"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Comprehensive AI Feedback for Failed Rounds */}
        {isGeneratingFeedback && (
          <Card className="mt-6">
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

        {comprehensiveFeedback && failedRound && (
          <Card className="mt-6 border-2 border-red-200">
            <CardHeader>
              <CardTitle className="text-lg font-bold text-red-600">
                Comprehensive AI Feedback - {failedRound.charAt(0).toUpperCase() + failedRound.slice(1)} Round Failed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div 
                className="prose prose-gray dark:prose-invert max-w-none text-sm bg-red-50 dark:bg-red-900/20 p-4 rounded-lg whitespace-pre-line"
                dangerouslySetInnerHTML={{ __html: comprehensiveFeedback }}
              />
            </CardContent>
          </Card>
        )}
      </CardContent>
    </Card>
  );
} 