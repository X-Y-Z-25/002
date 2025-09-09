"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, Sparkles, Building, Briefcase, FileText, CheckCircle, ArrowRight, Lightbulb, Target, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { generateCoverLetter } from "@/actions/cover-letter";
import useFetch from "@/hooks/use-fetch";
import { coverLetterSchema } from "@/app/lib/schema";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function CoverLetterGenerator() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({});

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid },
    reset,
  } = useForm({
    resolver: zodResolver(coverLetterSchema),
    mode: "onChange",
  });

  const watchedFields = watch();
  const progress = Object.keys(watchedFields).filter(key => watchedFields[key]).length * 33.33;

  const {
    loading: generating,
    fn: generateLetterFn,
    data: generatedLetter,
  } = useFetch(generateCoverLetter);

  // Update content when letter is generated
  useEffect(() => {
    if (generatedLetter) {
      toast.success("Cover letter generated successfully!");
      router.push(`/ai-cover-letter/${generatedLetter.id}`);
      reset();
    }
  }, [generatedLetter]);

  const onSubmit = async (data) => {
    try {
      await generateLetterFn(data);
    } catch (error) {
      toast.error(error.message || "Failed to generate cover letter");
    }
  };

  const steps = [
    { id: 1, title: "Company Details", icon: Building },
    { id: 2, title: "Job Information", icon: Briefcase },
    { id: 3, title: "Job Description", icon: FileText },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Progress Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-blue-900/20 px-4 py-2 rounded-full mb-4">
          
        
        </div>
        
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-4">
          Create Your Cover Letter
        </h1>
        <p className="text-lg text-gray-300 max-w-2xl mx-auto">
          Fill in the details below and our AI will generate a personalized cover letter for your job application
        </p>
      </div>

      {/* Tips Card */}
      <Card className="bg-black border border-[#232323]">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="p-2 bg-gray-700 rounded-lg">
              <Lightbulb className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <h3 className="font-semibold text-white mb-2">Pro Tips for Better Results</h3>
              <ul className="text-sm text-gray-300 space-y-1">
                <li>• Be specific about the company and role you're applying for</li>
                <li>• Include key requirements from the job description</li>
                <li>• Mention relevant skills and experiences that match the position</li>
                <li>• Keep the job description concise but comprehensive</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Form */}
      <Card className="bg-black border border-[#232323] shadow-xl">
        <CardHeader className="text-center pb-6">
          <CardTitle className="text-2xl font-bold text-white">
            Job Application Details
          </CardTitle>
          <CardDescription className="text-gray-300">
            Provide comprehensive information to generate a targeted cover letter
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Company and Job Title */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label htmlFor="companyName" className="text-sm font-semibold text-gray-300">
                  <Building className="h-4 w-4 inline mr-2" />
                  Company Name *
                </Label>
                <Input
                  id="companyName"
                  placeholder="e.g., Google, Microsoft, Apple"
                  className="h-12 bg-gray-700 border-gray-600 focus:border-blue-500 focus:ring-blue-500 text-white placeholder-gray-400 transition-all duration-300"
                  {...register("companyName")}
                />
                {errors.companyName && (
                  <p className="text-sm text-red-400 flex items-center gap-1">
                    <span className="w-1 h-1 bg-red-400 rounded-full"></span>
                    {errors.companyName.message}
                  </p>
                )}
              </div>

              <div className="space-y-3">
                <Label htmlFor="jobTitle" className="text-sm font-semibold text-gray-300">
                  <Briefcase className="h-4 w-4 inline mr-2" />
                  Job Title *
                </Label>
                <Input
                  id="jobTitle"
                  placeholder="e.g., Senior Software Engineer"
                  className="h-12 bg-gray-700 border-gray-600 focus:border-blue-500 focus:ring-blue-500 text-white placeholder-gray-400 transition-all duration-300"
                  {...register("jobTitle")}
                />
                {errors.jobTitle && (
                  <p className="text-sm text-red-400 flex items-center gap-1">
                    <span className="w-1 h-1 bg-red-400 rounded-full"></span>
                    {errors.jobTitle.message}
                  </p>
                )}
              </div>
            </div>

            {/* Job Description */}
            <div className="space-y-3">
              <Label htmlFor="jobDescription" className="text-sm font-semibold text-gray-300">
                <FileText className="h-4 w-4 inline mr-2" />
                Job Description *
              </Label>
              <div className="relative">
                <Textarea
                  id="jobDescription"
                  placeholder="Paste the complete job description here. Include key responsibilities, requirements, and qualifications..."
                  className="h-40 bg-gray-700 border-gray-600 focus:border-blue-500 focus:ring-blue-500 text-white placeholder-gray-400 transition-all duration-300 resize-none"
                  {...register("jobDescription")}
                />
                <div className="absolute bottom-3 right-3">
                  <Badge variant="secondary" className="bg-blue-900/30 text-blue-300 text-xs">
                    {watchedFields.jobDescription?.length || 0} characters
                  </Badge>
                </div>
              </div>
              {errors.jobDescription && (
                <p className="text-sm text-red-400 flex items-center gap-1">
                  <span className="w-1 h-1 bg-red-400 rounded-full"></span>
                  {errors.jobDescription.message}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <div className="flex justify-center pt-4">
              <Button 
                type="submit" 
                disabled={generating || !isValid}
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {generating ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Generating Cover Letter...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-5 w-5" />
                    Generate Cover Letter
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
