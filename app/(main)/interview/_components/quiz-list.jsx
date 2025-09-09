"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Brain, Target, MessageCircle, Trophy } from "lucide-react";
import QuizResult from "./quiz-result";

export default function QuizList({ assessments }) {
  const router = useRouter();
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [roundStats, setRoundStats] = useState({
    aptitude: { count: 0, avgScore: 0, bestScore: 0 },
    domain: { count: 0, avgScore: 0, bestScore: 0 },
    communication: { count: 0, avgScore: 0, bestScore: 0 },
    completeTest: { count: 0, avgScore: 0, bestScore: 0 },
  });

  useEffect(() => {
    if (assessments) {
      const stats = {
        aptitude: { count: 0, scores: [], avgScore: 0, bestScore: 0 },
        domain: { count: 0, scores: [], avgScore: 0, bestScore: 0 },
        communication: { count: 0, scores: [], avgScore: 0, bestScore: 0 },
        completeTest: { count: 0, scores: [], avgScore: 0, bestScore: 0 },
      };

      assessments.forEach((assessment) => {
        const category = assessment.category.toLowerCase();
        // Map different category names to our stats keys
        let statsKey = category;
        if (category === 'aptitude' || category === 'aptitude round') {
          statsKey = 'aptitude';
        } else if (category === 'domain' || category === 'domain round') {
          statsKey = 'domain';
        } else if (category === 'communication' || category === 'communication round') {
          statsKey = 'communication';
        } else if (category === 'complete test' || category === 'complete test round') {
          statsKey = 'completeTest';
        }
        
        if (stats[statsKey]) {
          stats[statsKey].count++;
          stats[statsKey].scores.push(assessment.quizScore);
        }
      });

      // Calculate averages and best scores
      Object.keys(stats).forEach((key) => {
        if (stats[key].scores.length > 0) {
          stats[key].avgScore = Math.round(
            stats[key].scores.reduce((sum, score) => sum + score, 0) / stats[key].scores.length
          );
          stats[key].bestScore = Math.max(...stats[key].scores);
        }
      });

      setRoundStats(stats);
    }
  }, [assessments]);

  const getCategoryIcon = (category) => {
    const normalizedCategory = category.toLowerCase();
    if (normalizedCategory.includes('aptitude')) {
      return <Brain className="h-4 w-4 text-blue-600" />;
    } else if (normalizedCategory.includes('domain')) {
      return <Target className="h-4 w-4 text-green-600" />;
    } else if (normalizedCategory.includes('communication')) {
      return <MessageCircle className="h-4 w-4 text-purple-600" />;
    } else if (normalizedCategory.includes('complete test')) {
      return <Trophy className="h-4 w-4 text-orange-600" />;
    }
    return <Trophy className="h-4 w-4" />;
  };

  const getCategoryColor = (category) => {
    const normalizedCategory = category.toLowerCase();
    if (normalizedCategory.includes('aptitude')) {
      return 'bg-blue-100 text-blue-800';
    } else if (normalizedCategory.includes('domain')) {
      return 'bg-green-100 text-green-800';
    } else if (normalizedCategory.includes('communication')) {
      return 'bg-purple-100 text-purple-800';
    } else if (normalizedCategory.includes('complete test')) {
      return 'bg-orange-100 text-orange-800';
    }
    return 'bg-gray-100 text-gray-800';
  };

  return (
    <>
      {/* Round Statistics */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="gradient-title text-2xl md:text-3xl">
            Round Statistics
          </CardTitle>
          <CardDescription>
            Overview of your performance across all interview rounds
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Aptitude Stats */}
            <Card className="border-2 border-blue-200">
              <CardHeader className="text-center pb-2">
                <div className="flex justify-center mb-2">
                  <Brain className="h-8 w-8 text-blue-600" />
                </div>
                <CardTitle className="text-lg font-bold text-blue-600">Aptitude Round</CardTitle>
              </CardHeader>
              <CardContent className="text-center space-y-2">
                <div className="text-2xl font-bold">{roundStats.aptitude.count}</div>
                <p className="text-sm text-muted-foreground">Times Taken</p>
                {roundStats.aptitude.count > 0 && (
                  <>
                    <div className="text-lg font-semibold text-blue-600">
                      {roundStats.aptitude.avgScore}%
                    </div>
                    <p className="text-xs text-muted-foreground">Average Score</p>
                    <div className="text-sm font-medium text-green-600">
                      Best: {roundStats.aptitude.bestScore}%
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Domain Stats */}
            <Card className="border-2 border-green-200">
              <CardHeader className="text-center pb-2">
                <div className="flex justify-center mb-2">
                  <Target className="h-8 w-8 text-green-600" />
                </div>
                <CardTitle className="text-lg font-bold text-green-600">Domain Round</CardTitle>
              </CardHeader>
              <CardContent className="text-center space-y-2">
                <div className="text-2xl font-bold">{roundStats.domain.count}</div>
                <p className="text-sm text-muted-foreground">Times Taken</p>
                {roundStats.domain.count > 0 && (
                  <>
                    <div className="text-lg font-semibold text-green-600">
                      {roundStats.domain.avgScore}%
                    </div>
                    <p className="text-xs text-muted-foreground">Average Score</p>
                    <div className="text-sm font-medium text-green-600">
                      Best: {roundStats.domain.bestScore}%
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Communication Stats */}
            <Card className="border-2 border-purple-200">
              <CardHeader className="text-center pb-2">
                <div className="flex justify-center mb-2">
                  <MessageCircle className="h-8 w-8 text-purple-600" />
                </div>
                <CardTitle className="text-lg font-bold text-purple-600">Communication Round</CardTitle>
              </CardHeader>
              <CardContent className="text-center space-y-2">
                <div className="text-2xl font-bold">{roundStats.communication.count}</div>
                <p className="text-sm text-muted-foreground">Times Taken</p>
                {roundStats.communication.count > 0 && (
                  <>
                    <div className="text-lg font-semibold text-purple-600">
                      {roundStats.communication.avgScore}%
                    </div>
                    <p className="text-xs text-muted-foreground">Average Score</p>
                    <div className="text-sm font-medium text-green-600">
                      Best: {roundStats.communication.bestScore}%
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Complete Test Stats */}
            <Card className="border-2 border-orange-200">
              <CardHeader className="text-center pb-2">
                <div className="flex justify-center mb-2">
                  <Trophy className="h-8 w-8 text-orange-600" />
                </div>
                <CardTitle className="text-lg font-bold text-orange-600">Complete Test</CardTitle>
              </CardHeader>
              <CardContent className="text-center space-y-2">
                <div className="text-2xl font-bold">{roundStats.completeTest.count}</div>
                <p className="text-sm text-muted-foreground">Times Completed</p>
                {roundStats.completeTest.count > 0 && (
                  <>
                    <div className="text-lg font-semibold text-orange-600">
                      {roundStats.completeTest.avgScore}%
                    </div>
                    <p className="text-xs text-muted-foreground">Average Score</p>
                    <div className="text-sm font-medium text-green-600">
                      Best: {roundStats.completeTest.bestScore}%
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* Recent Quizzes */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="gradient-title text-3xl md:text-4xl">
                Recent Quizzes
              </CardTitle>
              <CardDescription>
                Review your past quiz performance
              </CardDescription>
            </div>
            <Button onClick={() => router.push("/interview/mock")}>
              Start New Quiz
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {assessments?.map((assessment, i) => (
              <Card
                key={assessment.id}
                className="cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => setSelectedQuiz(assessment)}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {getCategoryIcon(assessment.category)}
                      <div>
                        <CardTitle className="gradient-title text-xl">
                          {assessment.category} Quiz
                        </CardTitle>
                        <Badge className={getCategoryColor(assessment.category)}>
                          {assessment.category}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">{assessment.quizScore.toFixed(1)}%</div>
                      <div className="text-sm text-muted-foreground">
                        {format(new Date(assessment.createdAt), "MMM dd, yyyy HH:mm")}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                {assessment.improvementTip && (
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {assessment.improvementTip}
                    </p>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!selectedQuiz} onOpenChange={() => setSelectedQuiz(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle></DialogTitle>
          </DialogHeader>
          <QuizResult
            result={selectedQuiz}
            hideStartNew
            onStartNew={() => router.push("/interview/mock")}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
