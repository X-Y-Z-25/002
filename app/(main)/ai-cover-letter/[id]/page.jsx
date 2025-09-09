import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCoverLetter } from "@/actions/cover-letter";
import CoverLetterPreview from "../_components/cover-letter-preview";

export default async function EditCoverLetterPage({ params }) {
  const { id } = await params;
  const coverLetter = await getCoverLetter(id);

  if (!coverLetter) {
    return (
      <div className="min-h-screen bg-black">
        <div className="container mx-auto py-8 px-4">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-white mb-2">
              Cover Letter Not Found
            </h1>
            <p className="text-gray-400 mb-6">
              The cover letter you're looking for doesn't exist or has been deleted.
            </p>
            <Link href="/ai-cover-letter">
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Cover Letters
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="container mx-auto py-8 px-4">
        {/* Header */}
        <div className="mb-8">
          <Link href="/ai-cover-letter">
            <Button variant="outline" className="gap-2 mb-4 bg-gray-900 border-gray-800 text-white hover:bg-gray-800">
              <ArrowLeft className="h-4 w-4" />
              Back to Cover Letters
            </Button>
          </Link>
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
              {coverLetter?.jobTitle}
            </h1>
            <p className="text-xl text-gray-400">
              at {coverLetter?.companyName}
            </p>
          </div>
        </div>
        {/* Cover Letter Preview */}
        <CoverLetterPreview 
          content={coverLetter?.content} 
          jobTitle={coverLetter?.jobTitle}
          companyName={coverLetter?.companyName}
          createdAt={coverLetter?.createdAt}
          id={coverLetter?.id}
        />
      </div>
    </div>
  );
}
