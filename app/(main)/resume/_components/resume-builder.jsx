"use client";

import { useState, useEffect, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  Download,
  Edit,
  Loader2,
  Monitor,
  Save,
  User,
  Award,
  Languages,
  Briefcase,
  GraduationCap,
  FolderOpen,
  FileText,
  Github,
} from "lucide-react";
import { toast } from "sonner";
import MDEditor from "@uiw/react-md-editor";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { saveResume, getResume } from "@/actions/resume";
import { EntryForm } from "./entry-form";
import useFetch from "@/hooks/use-fetch";
import { useUser } from "@clerk/nextjs";
import { entriesToMarkdown } from "@/app/lib/helper";
import { resumeSchema } from "@/app/lib/schema";
import html2pdf from "html2pdf.js/dist/html2pdf.min.js";

export default function ResumeBuilder({ initialContent }) {
  const [activeTab, setActiveTab] = useState("edit");
  const [previewContent, setPreviewContent] = useState(initialContent);
  const { user } = useUser();
  const [resumeMode, setResumeMode] = useState("preview");
  const [isLoading, setIsLoading] = useState(true);
  const [analysisFile, setAnalysisFile] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef();

  const {
    control,
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resumeSchema),
    defaultValues: {
      name: "",
      contactInfo: {
        email: "",
        mobile: "",
        linkedin: "",
        twitter: "",
      },
      github: "",
      languagesKnown: "",
      achievements: "",
      certificates: [],
      summary: "",
      skills: "",
      experience: [],
      education: [],
      projects: [],
    },
  });

  const {
    loading: isSaving,
    fn: saveResumeFn,
    data: saveResult,
    error: saveError,
  } = useFetch(saveResume);

  // Watch form fields for preview updates
  const formValues = watch();

  // Load existing resume data
  useEffect(() => {
    const loadResumeData = async () => {
      try {
        const resumeData = await getResume();
        if (resumeData?.details) {
          const details = resumeData.details;
          // Populate form with existing data
          Object.keys(details).forEach(key => {
            if (details[key] !== null && details[key] !== undefined) {
              setValue(key, details[key]);
            }
          });
        }
        if (resumeData?.content) {
          setPreviewContent(resumeData.content);
        }
      } catch (error) {
        console.error("Error loading resume:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadResumeData();
  }, [setValue]);

  useEffect(() => {
    if (initialContent) setActiveTab("preview");
  }, [initialContent]);

  // Update preview content when form values change
  useEffect(() => {
    if (activeTab === "edit") {
      const newContent = getCombinedContent();
      setPreviewContent(newContent ? newContent : initialContent);
    }
  }, [formValues, activeTab]);

  // Handle save result
  useEffect(() => {
    if (saveResult && !isSaving) {
      toast.success("Resume saved successfully!");
    }
    if (saveError) {
      toast.error(saveError.message || "Failed to save resume");
    }
  }, [saveResult, saveError, isSaving]);

  const getContactMarkdown = () => {
    const { name, contactInfo } = formValues;
    const parts = [];
    if (contactInfo.email) parts.push(`📧 ${contactInfo.email}`);
    if (contactInfo.mobile) parts.push(`📱 ${contactInfo.mobile}`);
    if (contactInfo.linkedin)
      parts.push(`💼 [LinkedIn](${contactInfo.linkedin})`);
    if (contactInfo.twitter) parts.push(`🐦 [Twitter](${contactInfo.twitter})`);
    if (formValues.github) parts.push(`💻 [GitHub](${formValues.github})`);

    return parts.length > 0
      ? `## <div align="center">${name || user?.fullName || "Your Name"}</div>
        \n\n<div align="center">\n\n${parts.join(" | ")}\n\n</div>`
      : "";
  };

  const getCombinedContent = () => {
    const { summary, skills, achievements, languagesKnown, experience, education, projects, certificates } = formValues;
    return [
      getContactMarkdown(),
      summary && `## Professional Summary\n\n${summary}`,
      skills && `## Skills\n\n${skills}`,
      achievements && `## Achievements\n\n${achievements}`,
      languagesKnown && `## Languages\n\n${languagesKnown}`,
      entriesToMarkdown(experience, "Work Experience"),
      entriesToMarkdown(education, "Education"),
      entriesToMarkdown(projects, "Projects"),
      certificates && certificates.length > 0 && entriesToMarkdown(certificates, "Certifications"),
    ]
      .filter(Boolean)
      .join("\n\n");
  };

  const [isGenerating, setIsGenerating] = useState(false);

  const generatePDF = async () => {
    setIsGenerating(true);
    try {
      const element = document.getElementById("resume-pdf");
      const opt = {
        margin: [10, 10], // Smaller margins for A4
        filename: "resume.pdf",
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      };

      await html2pdf().set(opt).from(element).save();
    } catch (error) {
      console.error("PDF generation error:", error);
      toast.error("Failed to generate PDF");
    } finally {
      setIsGenerating(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      const formattedContent = previewContent
        .replace(/\n/g, "\n")
        .replace(/\n\s*\n/g, "\n\n")
        .trim();

      // Ensure data is not null and properly formatted
      const resumeData = {
        content: formattedContent,
        details: data || {}
      };

      // Save both structured data and markdown content
      await saveResumeFn(resumeData.content, resumeData.details);
    } catch (error) {
      console.error("Save error:", error);
      toast.error("Failed to save resume");
    }
  };

  const handleFileChange = (e) => {
    setAnalysisFile(e.target.files[0]);
    setAnalysisResult(null);
  };

  const handleAnalyze = async () => {
    if (!analysisFile) {
      toast.error("Please upload a resume file (PDF or DOCX)");
      return;
    }
    setIsAnalyzing(true);
    setAnalysisResult(null);
    try {
      const formData = new FormData();
      formData.append("file", analysisFile);
      const res = await fetch("/api/analyze-resume", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Failed to analyze resume");
      const data = await res.json();
      setAnalysisResult(data);
    } catch (error) {
      toast.error(error.message || "Failed to analyze resume");
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading resume...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-center gap-4 bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Resume Builder
            </h1>
            <p className="text-slate-600 dark:text-slate-400 mt-1">
              Create a professional resume that fits on one A4 page
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={handleSubmit(onSubmit)}
              disabled={isSaving}
              className="bg-green-600 hover:bg-green-700 text-white shadow-lg"
            >
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Resume
                </>
              )}
            </Button>
            <Button 
              onClick={generatePDF} 
              disabled={isGenerating} 
              className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating PDF...
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Download PDF
                </>
              )}
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="bg-white dark:bg-slate-800 rounded-xl shadow-lg overflow-hidden">
          <TabsList className="bg-slate-100 dark:bg-slate-700 border-b">
            <TabsTrigger value="edit" className="flex items-center gap-2">
              <Edit className="h-4 w-4" />
              Build Resume
            </TabsTrigger>
            <TabsTrigger value="preview" className="flex items-center gap-2">
              <Monitor className="h-4 w-4" />
              Preview
            </TabsTrigger>
            <TabsTrigger value="analysis" className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Analysis
            </TabsTrigger>
          </TabsList>

          <TabsContent value="edit" className="p-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              {/* Personal Information */}
              <Card className="border-2 border-blue-100 dark:border-blue-900">
                <CardHeader className="bg-blue-50 dark:bg-blue-900/20">
                  <CardTitle className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                    <User className="h-5 w-5" />
                    Personal Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                  {/* Name */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Full Name *</label>
                    <Input
                      {...register("name")}
                      type="text"
                      placeholder="Your full name"
                      className="bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600"
                    />
                    {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
                  </div>

                  {/* Contact Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Email *</label>
                      <Input
                        {...register("contactInfo.email")}
                        type="email"
                        placeholder="your@email.com"
                        className="bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600"
                      />
                      {errors.contactInfo?.email && (
                        <p className="text-sm text-red-500">{errors.contactInfo.email.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Mobile Number</label>
                      <Input
                        {...register("contactInfo.mobile")}
                        type="tel"
                        placeholder="+1 234 567 8900"
                        className="bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">LinkedIn URL</label>
                      <Input
                        {...register("contactInfo.linkedin")}
                        type="url"
                        placeholder="https://linkedin.com/in/your-profile"
                        className="bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">GitHub Profile</label>
                      <Input
                        {...register("github")}
                        type="url"
                        placeholder="https://github.com/your-profile"
                        className="bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Professional Summary */}
              <Card className="border-2 border-green-100 dark:border-green-900">
                <CardHeader className="bg-green-50 dark:bg-green-900/20">
                  <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-300">
                    <Briefcase className="h-5 w-5" />
                    Professional Summary *
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <Controller
                    name="summary"
                    control={control}
                    render={({ field }) => (
                      <Textarea
                        {...field}
                        className="min-h-[120px] bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600"
                        placeholder="Write a compelling professional summary that highlights your key strengths and career objectives..."
                      />
                    )}
                  />
                  {errors.summary && <p className="text-sm text-red-500 mt-2">{errors.summary.message}</p>}
                </CardContent>
              </Card>

              {/* Skills */}
              <Card className="border-2 border-purple-100 dark:border-purple-900">
                <CardHeader className="bg-purple-50 dark:bg-purple-900/20">
                  <CardTitle className="flex items-center gap-2 text-purple-700 dark:text-purple-300">
                    <Award className="h-5 w-5" />
                    Skills *
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <Controller
                    name="skills"
                    control={control}
                    render={({ field }) => (
                      <Textarea
                        {...field}
                        className="min-h-[100px] bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600"
                        placeholder="List your key technical and soft skills (e.g., JavaScript, React, Project Management, Leadership)..."
                      />
                    )}
                  />
                  {errors.skills && <p className="text-sm text-red-500 mt-2">{errors.skills.message}</p>}
                </CardContent>
              </Card>

              {/* Achievements */}
              <Card className="border-2 border-orange-100 dark:border-orange-900">
                <CardHeader className="bg-orange-50 dark:bg-orange-900/20">
                  <CardTitle className="flex items-center gap-2 text-orange-700 dark:text-orange-300">
                    <Award className="h-5 w-5" />
                    Achievements & Awards
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <Controller
                    name="achievements"
                    control={control}
                    render={({ field }) => (
                      <Textarea
                        {...field}
                        className="min-h-[100px] bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600"
                        placeholder="List your key achievements, awards, certifications, or notable accomplishments..."
                      />
                    )}
                  />
                </CardContent>
              </Card>

              {/* Languages */}
              <Card className="border-2 border-indigo-100 dark:border-indigo-900">
                <CardHeader className="bg-indigo-50 dark:bg-indigo-900/20">
                  <CardTitle className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300">
                    <Languages className="h-5 w-5" />
                    Languages Known
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <Controller
                    name="languagesKnown"
                    control={control}
                    render={({ field }) => (
                      <Textarea
                        {...field}
                        className="min-h-[80px] bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600"
                        placeholder="List languages you know (e.g., English (Native), Spanish (Fluent), French (Intermediate))..."
                      />
                    )}
                  />
                </CardContent>
              </Card>

              {/* Work Experience */}
              <Card className="border-2 border-red-100 dark:border-red-900">
                <CardHeader className="bg-red-50 dark:bg-red-900/20">
                  <CardTitle className="flex items-center gap-2 text-red-700 dark:text-red-300">
                    <Briefcase className="h-5 w-5" />
                    Work Experience
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <Controller
                    name="experience"
                    control={control}
                    render={({ field }) => (
                      <EntryForm
                        type="Experience"
                        entries={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />
                </CardContent>
              </Card>

              {/* Education */}
              <Card className="border-2 border-teal-100 dark:border-teal-900">
                <CardHeader className="bg-teal-50 dark:bg-teal-900/20">
                  <CardTitle className="flex items-center gap-2 text-teal-700 dark:text-teal-300">
                    <GraduationCap className="h-5 w-5" />
                    Education
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <Controller
                    name="education"
                    control={control}
                    render={({ field }) => (
                      <EntryForm
                        type="Education"
                        entries={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />
                </CardContent>
              </Card>

              {/* Projects */}
              <Card className="border-2 border-cyan-100 dark:border-cyan-900">
                <CardHeader className="bg-cyan-50 dark:bg-cyan-900/20">
                  <CardTitle className="flex items-center gap-2 text-cyan-700 dark:text-cyan-300">
                    <FolderOpen className="h-5 w-5" />
                    Projects
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <Controller
                    name="projects"
                    control={control}
                    render={({ field }) => (
                      <EntryForm
                        type="Project"
                        entries={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />
                </CardContent>
              </Card>

              {/* Certificates */}
              <Card className="border-2 border-yellow-100 dark:border-yellow-900">
                <CardHeader className="bg-yellow-50 dark:bg-yellow-900/20">
                  <CardTitle className="flex items-center gap-2 text-yellow-700 dark:text-yellow-300">
                    <FileText className="h-5 w-5" />
                    Certifications
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <Controller
                    name="certificates"
                    control={control}
                    render={({ field }) => (
                      <EntryForm
                        type="Certificate"
                        entries={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />
                </CardContent>
              </Card>
            </form>
          </TabsContent>

          <TabsContent value="preview" className="p-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Resume Preview</h3>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setResumeMode(resumeMode === "preview" ? "edit" : "preview")}
                    className="text-sm"
                  >
                    {resumeMode === "preview" ? (
                      <>
                        <Edit className="mr-2 h-4 w-4" />
                        Edit Markdown
                      </>
                    ) : (
                      <>
                        <Monitor className="mr-2 h-4 w-4" />
                        Show Preview
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {resumeMode !== "preview" && (
                <div className="flex p-3 gap-2 items-center border-2 border-yellow-600 text-yellow-600 rounded-lg bg-yellow-50 dark:bg-yellow-900/20">
                  <AlertTriangle className="h-5 w-5" />
                  <span className="text-sm">
                    You will lose edited markdown if you update the form data.
                  </span>
                </div>
              )}

              <div className="border rounded-lg overflow-hidden">
                <MDEditor
                  value={previewContent}
                  onChange={setPreviewContent}
                  height={800}
                  preview={resumeMode}
                />
              </div>

              {/* Hidden PDF element */}
              <div className="hidden">
                <div id="resume-pdf" className="bg-white p-8 max-w-[210mm] mx-auto">
                  <MDEditor.Markdown
                    source={previewContent}
                    style={{
                      background: "white",
                      color: "black",
                      fontSize: "12px",
                      lineHeight: "1.4",
                    }}
                  />
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="analysis" className="p-6">
            <Card className="border-2 border-yellow-100 dark:border-yellow-900">
              <CardHeader className="bg-yellow-50 dark:bg-yellow-900/20">
                <CardTitle className="flex items-center gap-2 text-yellow-700 dark:text-yellow-300">
                  <AlertTriangle className="h-5 w-5" />
                  Resume Analysis
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Upload Resume (PDF or DOCX)</label>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-yellow-50 file:text-yellow-700 hover:file:bg-yellow-100"
                  />
                </div>
                <Button onClick={handleAnalyze} disabled={isAnalyzing || !analysisFile} className="bg-yellow-600 hover:bg-yellow-700 text-white">
                  {isAnalyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <AlertTriangle className="mr-2 h-4 w-4" />}
                  {isAnalyzing ? "Analyzing..." : "Analyze Resume"}
                </Button>
                {analysisResult && (
                  <div className="mt-6 space-y-4">
                    <Card className="border-2 border-green-200 bg-green-50 dark:bg-green-900/20">
                      <CardHeader>
                        <CardTitle className="text-green-700 dark:text-green-300">AI Feedback</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        {analysisResult.tips && <div><b>Tips to Improve:</b><br /><span>{analysisResult.tips}</span></div>}
                        {analysisResult.errors && <div><b>Errors Found:</b><br /><span>{analysisResult.errors}</span></div>}
                        {analysisResult.missingSections && <div><b>Missing Sections:</b><br /><span>{analysisResult.missingSections}</span></div>}
                        {analysisResult.grammar && <div><b>Grammar Mistakes:</b><br /><span>{analysisResult.grammar}</span></div>}
                        {analysisResult.feedback && <div><b>General Feedback:</b><br /><span>{analysisResult.feedback}</span></div>}
                      </CardContent>
                    </Card>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
