"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, Target, Trophy, MessageCircle } from "lucide-react";

export default function StatsCards({ assessments }) {
  const getAverageScore = () => {
    if (!assessments?.length) return 0;
    const total = assessments.reduce(
      (sum, assessment) => sum + assessment.quizScore,
      0
    );
    return (total / assessments.length).toFixed(1);
  };

  const getLatestAssessment = () => {
    if (!assessments?.length) return null;
    // Sort by date and get the most recent
    const sortedAssessments = [...assessments].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
    return sortedAssessments[0];
  };

  const getTotalQuestions = () => {
    if (!assessments?.length) return 0;
    return assessments.reduce(
      (sum, assessment) => sum + assessment.questions.length,
      0
    );
  };

  const getCompleteTestStats = () => {
    if (!assessments?.length) return { count: 0, avgScore: 0, bestScore: 0 };
    
    const completeTests = assessments.filter(assessment => 
      assessment.category.toLowerCase() === 'complete test'
    );
    
    if (completeTests.length === 0) return { count: 0, avgScore: 0, bestScore: 0 };
    
    const scores = completeTests.map(test => test.quizScore);
    const avgScore = Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
    const bestScore = Math.max(...scores);
    
    return {
      count: completeTests.length,
      avgScore,
      bestScore
    };
  };

  const latestAssessment = getLatestAssessment();
  const completeTestStats = getCompleteTestStats();

  return (
    <div className="grid gap-4 md:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Average Score</CardTitle>
          <Trophy className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{getAverageScore()}%</div>
          <p className="text-xs text-muted-foreground">
            Across all assessments
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Questions Practiced
          </CardTitle>
          <Brain className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{getTotalQuestions()}</div>
          <p className="text-xs text-muted-foreground">Total questions</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Latest Score</CardTitle>
          <Target className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {latestAssessment?.quizScore.toFixed(1) || 0}%
          </div>
          <p className="text-xs text-muted-foreground">
            {latestAssessment ? `${latestAssessment.category} Round` : "No assessments yet"}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Complete Tests</CardTitle>
          <MessageCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{completeTestStats.count}</div>
          <p className="text-xs text-muted-foreground">
            {completeTestStats.count > 0 ? `Avg: ${completeTestStats.avgScore}%` : "No complete tests yet"}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
