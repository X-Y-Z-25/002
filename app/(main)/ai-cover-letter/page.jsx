import { getCoverLetters } from "@/actions/cover-letter";
import Link from "next/link";
import { Plus, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import CoverLetterList from "./_components/cover-letter-list";

export default async function CoverLetterPage() {
  const coverLetters = await getCoverLetters();

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <div className="container mx-auto py-8 px-4">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent mb-4">
            Cover Letter Builder
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-8">
            Create compelling, personalized cover letters that stand out and get you noticed by top employers
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/ai-cover-letter/new">
              <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                <Plus className="h-5 w-5 mr-2" />
                Create New Cover Letter
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-1 gap-6 mb-12">
          <Card className="bg-black border border-[#232323] shadow-lg hover:shadow-xl transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-900/30 rounded-xl">
                  <FileText className="h-6 w-6 text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">
                    {coverLetters?.length || 0}
                  </p>
                  <p className="text-sm text-gray-400">
                    Cover Letters Created
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Cover Letters List */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white">
                Your Cover Letters
              </h2>
              <p className="text-gray-400">
                Manage and edit your created cover letters
              </p>
            </div>
            <Badge variant="secondary" className="bg-blue-900/30 text-blue-300">
              {coverLetters?.length || 0} letters
            </Badge>
          </div>
          <CoverLetterList coverLetters={coverLetters} />
        </div>
      </div>
    </div>
  );
}
