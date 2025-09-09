"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  Briefcase, 
  GraduationCap, 
  Code, 
  Palette,
  Check,
  Eye
} from "lucide-react";

const RESUME_TEMPLATES = [
  {
    id: "professional",
    name: "Professional",
    description: "Clean and traditional format perfect for corporate roles",
    category: "Corporate",
    features: ["Clean typography", "Professional layout", "ATS-friendly"],
    icon: FileText,
    color: "bg-blue-500",
    preview: "professional-template.png"
  },
  {
    id: "creative",
    name: "Creative",
    description: "Modern design with visual elements for creative industries",
    category: "Creative",
    features: ["Visual elements", "Modern design", "Portfolio-style"],
    icon: Palette,
    color: "bg-purple-500",
    preview: "creative-template.png"
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Simple and elegant design focusing on content",
    category: "Minimal",
    features: ["Clean design", "Focus on content", "Easy to scan"],
    icon: FileText,
    color: "bg-gray-500",
    preview: "minimal-template.png"
  },
  {
    id: "technical",
    name: "Technical",
    description: "Optimized for technical roles with skill emphasis",
    category: "Technical",
    features: ["Skill-focused", "Project highlights", "Technical layout"],
    icon: Code,
    color: "bg-green-500",
    preview: "technical-template.png"
  },
  {
    id: "executive",
    name: "Executive",
    description: "Sophisticated design for senior-level positions",
    category: "Executive",
    features: ["Executive layout", "Leadership focus", "Premium design"],
    icon: Briefcase,
    color: "bg-indigo-500",
    preview: "executive-template.png"
  },
  {
    id: "academic",
    name: "Academic",
    description: "Designed for research and academic positions",
    category: "Academic",
    features: ["Publication focus", "Research emphasis", "Academic layout"],
    icon: GraduationCap,
    color: "bg-orange-500",
    preview: "academic-template.png"
  }
];

export function ResumeTemplates({ onSelectTemplate, selectedTemplate }) {
  const [previewTemplate, setPreviewTemplate] = useState(null);

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-white">Choose Your Resume Template</h2>
        <p className="text-gray-300">Select a template that best represents your professional style</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {RESUME_TEMPLATES.map((template) => (
          <Card 
            key={template.id} 
            className={`relative cursor-pointer transition-all duration-200 hover:shadow-lg bg-gray-800 border-gray-600 ${
              selectedTemplate === template.id 
                ? 'ring-2 ring-blue-500 bg-blue-900/20' 
                : 'hover:bg-gray-700'
            }`}
            onClick={() => onSelectTemplate(template.id)}
          >
            {selectedTemplate === template.id && (
              <div className="absolute top-3 right-3">
                <div className="bg-blue-500 text-white rounded-full p-1">
                  <Check className="h-4 w-4" />
                </div>
              </div>
            )}
            
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${template.color} text-white`}>
                    <template.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle className="text-lg text-white">{template.name}</CardTitle>
                    <Badge variant="outline" className="text-xs bg-gray-700 text-gray-300 border-gray-600">
                      {template.category}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-300 leading-relaxed">
                {template.description}
              </p>
              
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-gray-200">Features:</h4>
                <ul className="space-y-1">
                  {template.features.map((feature, index) => (
                    <li key={index} className="text-xs text-gray-400 flex items-center gap-2">
                      <div className="w-1 h-1 bg-gray-500 rounded-full"></div>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPreviewTemplate(template);
                  }}
                  className="text-xs bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600"
                >
                  <Eye className="h-3 w-3 mr-1" />
                  Preview
                </Button>
                
                <Button
                  size="sm"
                  className={`text-xs ${
                    selectedTemplate === template.id 
                      ? 'bg-blue-600 hover:bg-blue-700' 
                      : 'bg-gray-600 hover:bg-gray-700'
                  }`}
                >
                  {selectedTemplate === template.id ? 'Selected' : 'Select'}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Template Preview Modal */}
      {previewTemplate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 border border-gray-600 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">Template Preview: {previewTemplate.name}</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setPreviewTemplate(null)}
                  className="text-gray-400 hover:text-white"
                >
                  ×
                </Button>
              </div>
              
              <div className="border border-gray-600 rounded-lg p-4 bg-gray-700">
                <div className="text-center py-8">
                  <div className={`inline-flex p-4 rounded-lg ${previewTemplate.color} text-white mb-4`}>
                    <previewTemplate.icon className="h-8 w-8" />
                  </div>
                  <h4 className="text-lg font-semibold mb-2 text-white">{previewTemplate.name} Template</h4>
                  <p className="text-gray-300 mb-4">{previewTemplate.description}</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                    <div>
                      <h5 className="font-medium mb-2 text-gray-200">Template Features:</h5>
                      <ul className="space-y-1 text-sm text-gray-300">
                        {previewTemplate.features.map((feature, index) => (
                          <li key={index} className="flex items-center gap-2">
                            <Check className="h-3 w-3 text-green-400" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div>
                      <h5 className="font-medium mb-2 text-gray-200">Best For:</h5>
                      <p className="text-sm text-gray-300">
                        {previewTemplate.category === "Corporate" && "Traditional corporate roles, business positions"}
                        {previewTemplate.category === "Creative" && "Design, marketing, creative industries"}
                        {previewTemplate.category === "Minimal" && "Clean, content-focused resumes"}
                        {previewTemplate.category === "Technical" && "Software development, engineering roles"}
                        {previewTemplate.category === "Executive" && "Senior management, leadership positions"}
                        {previewTemplate.category === "Academic" && "Research, teaching, academic positions"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end gap-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => setPreviewTemplate(null)}
                  className="bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600"
                >
                  Close
                </Button>
                <Button
                  onClick={() => {
                    onSelectTemplate(previewTemplate.id);
                    setPreviewTemplate(null);
                  }}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Use This Template
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 