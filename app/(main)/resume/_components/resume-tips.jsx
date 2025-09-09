"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Lightbulb, 
  Target, 
  CheckCircle, 
  AlertTriangle, 
  BookOpen,
  TrendingUp,
  Users,
  Clock,
  FileText,
  Star,
  ArrowRight,
  ChevronDown,
  ChevronUp
} from "lucide-react";

const RESUME_TIPS = {
  general: [
    {
      title: "Keep it Concise",
      description: "Aim for 1-2 pages maximum. Recruiters spend only 6-7 seconds scanning resumes.",
      icon: Clock,
      category: "essential",
      color: "bg-blue-900/50 text-blue-300 border-blue-700"
    },
    {
      title: "Use Action Verbs",
      description: "Start bullet points with strong action verbs like 'Developed,' 'Implemented,' 'Led.'",
      icon: TrendingUp,
      category: "writing",
      color: "bg-green-900/50 text-green-300 border-green-700"
    },
    {
      title: "Quantify Achievements",
      description: "Include numbers and metrics to demonstrate impact: 'Increased sales by 25%.'",
      icon: Target,
      category: "impact",
      color: "bg-purple-900/50 text-purple-300 border-purple-700"
    },
    {
      title: "Tailor to Job",
      description: "Customize your resume for each position by highlighting relevant skills and experiences.",
      icon: Users,
      category: "strategy",
      color: "bg-orange-900/50 text-orange-300 border-orange-700"
    }
  ],
  sections: [
    {
      title: "Contact Information",
      tips: [
        "Include a professional email address",
        "Add your LinkedIn profile URL",
        "Include your phone number",
        "Consider adding a portfolio website if relevant"
      ]
    },
    {
      title: "Professional Summary",
      tips: [
        "Keep it to 2-3 sentences maximum",
        "Highlight your key strengths and career objectives",
        "Make it specific to the role you're applying for",
        "Avoid generic statements"
      ]
    },
    {
      title: "Skills Section",
      tips: [
        "List technical skills, soft skills, and tools",
        "Use bullet points for better readability",
        "Include proficiency levels if relevant",
        "Prioritize skills mentioned in the job description"
      ]
    },
    {
      title: "Work Experience",
      tips: [
        "Focus on achievements and quantifiable results",
        "Use action verbs to start each bullet point",
        "Include relevant metrics and KPIs",
        "List experiences in reverse chronological order"
      ]
    },
    {
      title: "Education",
      tips: [
        "Include relevant certifications and academic achievements",
        "List education in reverse chronological order",
        "Include GPA if it's 3.5 or higher",
        "Add relevant coursework for recent graduates"
      ]
    },
    {
      title: "Projects",
      tips: [
        "Highlight projects that demonstrate your skills",
        "Include links to live projects or GitHub repositories",
        "Describe the problem, solution, and outcome",
        "Focus on projects relevant to the target role"
      ]
    },
    {
      title: "Achievements & Awards",
      tips: [
        "List notable accomplishments and recognitions",
        "Include awards, honors, and special achievements",
        "Quantify achievements when possible",
        "Focus on recent and relevant achievements"
      ]
    },
    {
      title: "Certifications",
      tips: [
        "Include professional certifications and training",
        "List relevant industry certifications",
        "Include completion dates and issuing organizations",
        "Prioritize certifications mentioned in job descriptions"
      ]
    },
    {
      title: "Languages",
      tips: [
        "List languages you speak with proficiency levels",
        "Use standard proficiency terms (Fluent, Intermediate, Basic)",
        "Include relevant language certifications",
        "Only include languages relevant to the position"
      ]
    }
  ],
  mistakes: [
    {
      title: "Spelling and Grammar Errors",
      description: "Always proofread your resume multiple times and use spell-check tools.",
      severity: "high",
      color: "bg-red-900/50 text-red-300 border-red-700"
    },
    {
      title: "Generic Objective Statements",
      description: "Avoid generic statements like 'Seeking a challenging position.' Be specific.",
      severity: "medium",
      color: "bg-yellow-900/50 text-yellow-300 border-yellow-700"
    },
    {
      title: "Including Irrelevant Information",
      description: "Don't include personal information like age, marital status, or photo.",
      severity: "medium",
      color: "bg-yellow-900/50 text-yellow-300 border-yellow-700"
    },
    {
      title: "Using Passive Language",
      description: "Use active voice and strong action verbs instead of passive language.",
      severity: "medium",
      color: "bg-yellow-900/50 text-yellow-300 border-yellow-700"
    },
    {
      title: "Inconsistent Formatting",
      description: "Maintain consistent formatting, fonts, and spacing throughout the document.",
      severity: "high",
      color: "bg-red-900/50 text-red-300 border-red-700"
    }
  ]
};

export function ResumeTips({ showTips, onToggleTips }) {
  const [expandedSections, setExpandedSections] = useState({
    general: true,
    sections: false,
    mistakes: false
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  if (!showTips) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-6 w-6 text-yellow-400" />
          <h2 className="text-xl font-bold text-white">Resume Tips & Best Practices</h2>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onToggleTips}
          className="bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600"
        >
          Hide Tips
        </Button>
      </div>

      {/* General Tips */}
      <Card className="bg-gray-800 border-gray-600">
        <CardHeader 
          className="cursor-pointer hover:bg-gray-700 transition-colors"
          onClick={() => toggleSection('general')}
        >
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-white">
              <Star className="h-5 w-5 text-yellow-400" />
              Essential Tips
            </CardTitle>
            {expandedSections.general ? (
              <ChevronUp className="h-5 w-5 text-gray-400" />
            ) : (
              <ChevronDown className="h-5 w-5 text-gray-400" />
            )}
          </div>
        </CardHeader>
        {expandedSections.general && (
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {RESUME_TIPS.general.map((tip, index) => (
                <div key={index} className={`p-4 rounded-lg border ${tip.color}`}>
                  <div className="flex items-start gap-3">
                    <tip.icon className="h-5 w-5 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-medium mb-1 text-white">{tip.title}</h4>
                      <p className="text-sm">{tip.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        )}
      </Card>

      {/* Section-Specific Tips */}
      <Card className="bg-gray-800 border-gray-600">
        <CardHeader 
          className="cursor-pointer hover:bg-gray-700 transition-colors"
          onClick={() => toggleSection('sections')}
        >
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-white">
              <FileText className="h-5 w-5 text-blue-400" />
              Section Guidelines
            </CardTitle>
            {expandedSections.sections ? (
              <ChevronUp className="h-5 w-5 text-gray-400" />
            ) : (
              <ChevronDown className="h-5 w-5 text-gray-400" />
            )}
          </div>
        </CardHeader>
        {expandedSections.sections && (
          <CardContent>
            <div className="space-y-4">
              {RESUME_TIPS.sections.map((section, index) => (
                <div key={index} className="border border-gray-600 rounded-lg p-4 bg-gray-700">
                  <h4 className="font-medium text-gray-200 mb-3 flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-400" />
                    {section.title}
                  </h4>
                  <ul className="space-y-2">
                    {section.tips.map((tip, tipIndex) => (
                      <li key={tipIndex} className="text-sm text-gray-300 flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </CardContent>
        )}
      </Card>

      {/* Common Mistakes */}
      <Card className="bg-gray-800 border-gray-600">
        <CardHeader 
          className="cursor-pointer hover:bg-gray-700 transition-colors"
          onClick={() => toggleSection('mistakes')}
        >
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-white">
              <AlertTriangle className="h-5 w-5 text-red-400" />
              Common Mistakes to Avoid
            </CardTitle>
            {expandedSections.mistakes ? (
              <ChevronUp className="h-5 w-5 text-gray-400" />
            ) : (
              <ChevronDown className="h-5 w-5 text-gray-400" />
            )}
          </div>
        </CardHeader>
        {expandedSections.mistakes && (
          <CardContent>
            <div className="space-y-4">
              {RESUME_TIPS.mistakes.map((mistake, index) => (
                <div key={index} className={`p-4 rounded-lg border ${mistake.color}`}>
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-white">{mistake.title}</h4>
                        <Badge 
                          variant={mistake.severity === 'high' ? 'destructive' : 'secondary'}
                          className="text-xs bg-red-900 text-red-300 border-red-700"
                        >
                          {mistake.severity === 'high' ? 'Critical' : 'Important'}
                        </Badge>
                      </div>
                      <p className="text-sm">{mistake.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
} 