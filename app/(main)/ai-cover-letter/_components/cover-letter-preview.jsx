"use client";

import React, { useState } from "react";
import MDEditor from "@uiw/react-md-editor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Copy,
  Download,
  Edit,
  Eye,
  FileText,
  Printer,
  Sparkles,
  CheckCircle,
  Clock,
  Building,
  Briefcase,
  Save as SaveIcon
} from "lucide-react";
import { toast } from "sonner";
import { updateCoverLetter } from "@/actions/cover-letter";
import { format } from "date-fns";
import html2pdf from "html2pdf.js/dist/html2pdf.min.js";

const CoverLetterPreview = ({ content, jobTitle, companyName, createdAt, id }) => {
  const [activeTab, setActiveTab] = useState("preview");
  const [copied, setCopied] = useState(false);
  const [editContent, setEditContent] = useState(content || "");
  const [isSaving, setIsSaving] = useState(false);
  const [savedContent, setSavedContent] = useState(content || "");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(savedContent);
      setCopied(true);
      toast.success("Cover letter copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error("Failed to copy to clipboard");
    }
  };

  const handleDownload = () => {
    // Format: one blank line between paragraphs
    const paragraphs = savedContent
      .split(/\n{2,}/) // split on double newlines or more
      .map(p => `<p style='margin: 0 0 10px 0;'>${p.replace(/\n/g, ' ').trim()}</p>`) // single newline to space
      .join('');

    const element = document.createElement("div");
    element.innerHTML = `
      <div style='font-family: Arial, sans-serif; color: #111; background: #fff; padding: 18px 22px; width: 100%; box-sizing: border-box; font-size: 13px; line-height: 1.5;'>
        <h2 style='text-align:center; color: #111; margin-bottom: 2px; font-size: 18px;'>${jobTitle}</h2>
        <h3 style='text-align:center; color: #222; margin-top: 2px; font-size: 15px;'>${companyName}</h3>
        <hr style='margin: 8px 0; border: none; border-top: 1px solid #ccc;' />
        <div style='color: #111;'>${paragraphs}</div>
      </div>
    `;
    html2pdf().from(element).set({
      margin: 0,
      filename: `${jobTitle}-${companyName}-cover-letter.pdf`,
      html2canvas: { scale: 2, backgroundColor: '#fff' },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
    }).toPdf().get('pdf').then(function(pdf) {
      // Scale to fit one page
      const totalPages = pdf.internal.getNumberOfPages();
      if (totalPages > 1) {
        for (let i = totalPages; i > 1; i--) {
          pdf.deletePage(i);
        }
      }
    }).save();
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>${jobTitle} - ${companyName} Cover Letter</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; background: #000; color: #fff; }
            .header { text-align: center; margin-bottom: 30px; }
            .content { white-space: pre-wrap; }
            @media print { body { margin: 20px; } }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${jobTitle}</h1>
            <h2>${companyName}</h2>
          </div>
          <div class="content">${savedContent}</div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const wordCount = savedContent?.split(/\s+/).length || 0;
  const charCount = savedContent?.length || 0;

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateCoverLetter({ id, content: editContent });
      setSavedContent(editContent);
      toast.success("Cover letter updated!");
      setActiveTab("preview");
    } catch (e) {
      toast.error("Failed to update cover letter");
    } finally {
      setIsSaving(false);
    }
  };

  // Use date-fns to format date in a fixed, SSR-safe way
  let formattedDate = "";
  if (createdAt) {
    try {
      formattedDate = format(new Date(createdAt), "yyyy-MM-dd");
    } catch {
      formattedDate = "";
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Info */}
      <Card className="bg-black border border-[#232323]">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-900/30 rounded-xl">
                <FileText className="h-6 w-6 text-blue-400" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">
                  {jobTitle}
                </h2>
                <p className="text-gray-400 flex items-center gap-2">
                  <Building className="h-4 w-4" />
                  {companyName}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="bg-green-900/30 text-green-300">
                <CheckCircle className="h-3 w-3 mr-1" />
                Generated
              </Badge>
              <div className="text-sm text-gray-500 flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formattedDate}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-black border border-[#232323]">
          <CardContent className="p-4 text-center">
            <div className="p-2 bg-blue-900/30 rounded-lg w-10 h-10 mx-auto mb-2">
              <FileText className="h-5 w-5 text-blue-400" />
            </div>
            <p className="text-2xl font-bold text-white">{wordCount}</p>
            <p className="text-sm text-gray-400">Words</p>
          </CardContent>
        </Card>
        <Card className="bg-black border border-[#232323]">
          <CardContent className="p-4 text-center">
            <div className="p-2 bg-green-900/30 rounded-lg w-10 h-10 mx-auto mb-2">
              <Briefcase className="h-5 w-5 text-green-400" />
            </div>
            <p className="text-2xl font-bold text-white">{charCount}</p>
            <p className="text-sm text-gray-400">Characters</p>
          </CardContent>
        </Card>
        <Card className="bg-black border border-[#232323]">
          <CardContent className="p-4 text-center">
            <div className="p-2 bg-purple-900/30 rounded-lg w-10 h-10 mx-auto mb-2">
              <Sparkles className="h-5 w-5 text-purple-400" />
            </div>
            <p className="text-2xl font-bold text-white">AI</p>
            <p className="text-sm text-gray-400">Generated</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Card className="bg-black border border-[#232323] shadow-xl">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-bold text-white">
              Cover Letter Preview
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                className="bg-blue-900/20 border-blue-800 text-blue-300 hover:bg-blue-900/30"
              >
                <Copy className="h-4 w-4 mr-2" />
                {copied ? "Copied!" : "Copy"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownload}
                className="bg-green-900/20 border-green-800 text-green-300 hover:bg-green-900/30"
              >
                <Download className="h-4 w-4 mr-2" />
                Download PDF
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="bg-purple-900/20 border-purple-800 text-purple-300 hover:bg-purple-900/30"
              >
                <Printer className="h-4 w-4 mr-2" />
                Print
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6 bg-gray-700">
              <TabsTrigger value="preview" className="flex items-center gap-2">
                <Eye className="h-4 w-4" />
                Preview
              </TabsTrigger>
              <TabsTrigger value="edit" className="flex items-center gap-2">
                <Edit className="h-4 w-4" />
                Edit
              </TabsTrigger>
            </TabsList>
            <TabsContent value="preview" className="space-y-4">
              <div className="bg-black border border-[#232323] rounded-lg p-6 min-h-[600px]">
                <MDEditor
                  value={savedContent}
                  preview="preview"
                  height={600}
                  className="border-0"
                  data-color-mode="dark"
                />
              </div>
            </TabsContent>
            <TabsContent value="edit" className="space-y-4">
              <div className="bg-black border border-[#232323] rounded-lg min-h-[600px]">
                <MDEditor
                  value={editContent}
                  onChange={setEditContent}
                  height={600}
                  className="border-0 bg-black text-white"
                  data-color-mode="dark"
                />
                <div className="flex justify-end mt-4">
                  <Button
                    onClick={handleSave}
                    disabled={isSaving || editContent === savedContent}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-2 rounded shadow"
                  >
                    {isSaving ? (
                      <>
                        <SaveIcon className="h-4 w-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <SaveIcon className="h-4 w-4 mr-2" />
                        Save
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      {/* Tips Section */}
      <Card className="bg-black border border-[#232323]">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="p-2 bg-green-900/30 rounded-lg">
              <Sparkles className="h-5 w-5 text-green-400" />
            </div>
            <div>
              <h3 className="font-semibold text-white mb-2">Next Steps</h3>
              <ul className="text-sm text-gray-300 space-y-1">
                <li>• Review and customize the content to match your voice</li>
                <li>• Add specific examples from your experience</li>
                <li>• Proofread for grammar and spelling</li>
                <li>• Save a copy and submit with your application</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CoverLetterPreview;
