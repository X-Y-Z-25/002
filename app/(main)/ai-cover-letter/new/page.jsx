import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import CoverLetterGenerator from "../_components/cover-letter-generator";

export default function NewCoverLetterPage() {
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
        </div>
        {/* Cover Letter Generator */}
        <CoverLetterGenerator />
      </div>
    </div>
  );
}
