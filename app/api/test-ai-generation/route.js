import { NextResponse } from "next/server";
import { generateComprehensiveAIInsights } from "@/actions/dashboard";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const industry = searchParams.get("industry") || "tech-software-development";

  try {
    console.log("Testing AI generation for industry:", industry);
    
    const insights = await generateComprehensiveAIInsights(industry);
    
    console.log("Generated insights:", {
      hasAiSummary: !!insights.aiSummary,
      aiSummaryLength: insights.aiSummary?.length,
      certificatesCount: insights.certificates?.length,
      domainsCount: insights.domains?.length,
      companiesCount: insights.topCompanies?.length,
      resourcesCount: insights.learningResources?.length,
      jobsCount: insights.jobOpportunities?.length
    });

    return NextResponse.json({ 
      success: true, 
      message: "AI generation test successful",
      insights: {
        aiSummary: insights.aiSummary?.substring(0, 200) + "...",
        certificates: insights.certificates,
        domains: insights.domains,
        topCompanies: insights.topCompanies,
        learningResources: insights.learningResources,
        jobOpportunities: insights.jobOpportunities,
        basicInsights: {
          salaryRanges: insights.salaryRanges,
          growthRate: insights.growthRate,
          demandLevel: insights.demandLevel,
          topSkills: insights.topSkills,
          marketOutlook: insights.marketOutlook,
          keyTrends: insights.keyTrends,
          recommendedSkills: insights.recommendedSkills
        }
      }
    });
  } catch (error) {
    console.error("AI generation test error:", error);
    return NextResponse.json({ 
      success: false, 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 });
  }
} 