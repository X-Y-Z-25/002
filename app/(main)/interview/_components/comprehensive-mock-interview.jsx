"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, Target, MessageCircle, Trophy } from "lucide-react";
import AptitudeQuiz from "./aptitude-quiz";
import DomainQuiz from "./domain-quiz";
import CommunicationQuiz from "./communication-quiz";
import CompleteMockTest from "./complete-mock-test";

export default function ComprehensiveMockInterview() {
  const [activeTab, setActiveTab] = useState("aptitude");

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="aptitude" className="flex items-center space-x-2">
            <Brain className="h-4 w-4" />
            <span className="hidden sm:inline">Aptitude</span>
            <span className="sm:hidden">Apt</span>
          </TabsTrigger>
          <TabsTrigger value="domain" className="flex items-center space-x-2">
            <Target className="h-4 w-4" />
            <span className="hidden sm:inline">Domain</span>
            <span className="sm:hidden">Dom</span>
          </TabsTrigger>
          <TabsTrigger value="communication" className="flex items-center space-x-2">
            <MessageCircle className="h-4 w-4" />
            <span className="hidden sm:inline">Communication</span>
            <span className="sm:hidden">Comm</span>
          </TabsTrigger>
          <TabsTrigger value="complete" className="flex items-center space-x-2">
            <Trophy className="h-4 w-4" />
            <span className="hidden sm:inline">Complete Test</span>
            <span className="sm:hidden">Complete</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="aptitude" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Brain className="h-6 w-6 text-blue-600" />
                <span>Aptitude Round</span>
              </CardTitle>
              <p className="text-muted-foreground">
                Test your logical reasoning, problem-solving, and technical knowledge with 25 questions (35 minutes)
              </p>
            </CardHeader>
            <CardContent>
              <AptitudeQuiz timeLimit={35} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="domain" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-6 w-6 text-green-600" />
                <span>Domain Round</span>
              </CardTitle>
              <p className="text-muted-foreground">
                Test your industry-specific knowledge and expertise with 10 domain questions (20-45 minutes based on type)
              </p>
            </CardHeader>
            <CardContent>
              <DomainQuiz />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="communication" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MessageCircle className="h-6 w-6 text-purple-600" />
                <span>Communication Round</span>
              </CardTitle>
              <p className="text-muted-foreground">
                Test your communication skills and behavioral responses with 15 questions (15 minutes)
              </p>
            </CardHeader>
            <CardContent>
              <CommunicationQuiz timeLimit={15} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="complete" className="mt-6">
          <CompleteMockTest />
        </TabsContent>
      </Tabs>
    </div>
  );
} 