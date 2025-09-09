"use client";

import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Edit2, Eye, Trash2, FileText, Building, Calendar, Clock, Sparkles, Copy, Download } from "lucide-react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteCoverLetter } from "@/actions/cover-letter";

export default function CoverLetterList({ coverLetters }) {
  const router = useRouter();

  const handleDelete = async (id) => {
    try {
      await deleteCoverLetter(id);
      toast.success("Cover letter deleted successfully!");
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Failed to delete cover letter");
    }
  };

  const handleCopy = async (content) => {
    try {
      await navigator.clipboard.writeText(content);
      toast.success("Cover letter copied to clipboard!");
    } catch (error) {
      toast.error("Failed to copy to clipboard");
    }
  };

  const handleDownload = (content, jobTitle, companyName) => {
    const element = document.createElement("a");
    const file = new Blob([content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${jobTitle}-${companyName}-cover-letter.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast.success("Cover letter downloaded!");
  };

  if (!coverLetters?.length) {
    return (
      <Card className="bg-black border border-[#232323] shadow-lg">
        <CardContent className="p-12 text-center">
          <div className="p-4 bg-gray-700 rounded-full w-16 h-16 mx-auto mb-4">
            <FileText className="h-8 w-8 text-gray-400 mx-auto" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">
            No Cover Letters Yet
          </h3>
          <p className="text-gray-400 mb-6 max-w-md mx-auto">
            Create your first AI-powered cover letter to get started. Our intelligent system will help you craft compelling applications.
          </p>
          <Button 
            onClick={() => router.push('/ai-cover-letter/new')}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
          >
            <Sparkles className="h-4 w-4 mr-2" />
            Create Your First Cover Letter
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {coverLetters.map((letter) => (
        <Card key={letter.id} className="group relative bg-black border border-[#232323] shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
          {/* Status Badge */}
          <div className="absolute top-4 right-4">
            <Badge 
              variant="secondary" 
              className={`${
                letter.status === 'completed' 
                  ? 'bg-green-900/30 text-green-300' 
                  : 'bg-yellow-900/30 text-yellow-300'
              }`}
            >
              {letter.status === 'completed' ? 'Completed' : 'Draft'}
            </Badge>
          </div>

          <CardHeader className="pb-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-blue-900/30 rounded-lg">
                    <Building className="h-4 w-4 text-blue-400" />
                  </div>
                  <div>
                    <CardTitle className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">
                      {letter.jobTitle}
                    </CardTitle>
                    <CardDescription className="text-gray-400">
                      at {letter.companyName}
                    </CardDescription>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    <span>Created {format(new Date(letter.createdAt), "MMM dd, yyyy")}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{format(new Date(letter.createdAt), "HH:mm")}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-0">
            {/* Job Description Preview */}
            <div className="mb-4">
              <p className="text-sm text-gray-300 line-clamp-3">
                {letter.jobDescription?.substring(0, 200)}...
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-4 border-t border-gray-700">
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push(`/ai-cover-letter/${letter.id}`)}
                className="flex-1 bg-blue-900/20 border-blue-800 text-blue-300 hover:bg-blue-900/30"
              >
                <Eye className="h-4 w-4 mr-2" />
                View & Edit
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopy(letter.content)}
                className="bg-green-900/20 border-green-800 text-green-300 hover:bg-green-900/30"
              >
                <Copy className="h-4 w-4" />
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDownload(letter.content, letter.jobTitle, letter.companyName)}
                className="bg-purple-900/20 border-purple-800 text-purple-300 hover:bg-purple-900/30"
              >
                <Download className="h-4 w-4" />
              </Button>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="bg-red-900/20 border-red-800 text-red-300 hover:bg-red-900/30"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-gray-800 border-gray-700">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="text-white">
                      Delete Cover Letter?
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-gray-400">
                      This action cannot be undone. This will permanently delete your cover letter for{" "}
                      <span className="font-semibold">{letter.jobTitle}</span> at{" "}
                      <span className="font-semibold">{letter.companyName}</span>.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="bg-gray-700 text-white hover:bg-gray-600">
                      Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => handleDelete(letter.id)}
                      className="bg-red-600 text-white hover:bg-red-700"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>

          {/* Hover Effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-purple-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
        </Card>
      ))}
    </div>
  );
}
