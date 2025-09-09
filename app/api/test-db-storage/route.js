import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { generateComprehensiveAIInsights } from "@/actions/dashboard";

const prisma = new PrismaClient();

export async function POST(request) {
  try {
    const body = await request.json();
    const { industry } = body;

    console.log("Testing database storage for industry:", industry);
    
    // Generate AI insights
    const insights = await generateComprehensiveAIInsights(industry);
    
    console.log("Generated insights for storage:", {
      hasAiSummary: !!insights.aiSummary,
      aiSummaryLength: insights.aiSummary?.length,
      certificatesCount: insights.certificates?.length,
      domainsCount: insights.domains?.length,
      companiesCount: insights.topCompanies?.length,
      resourcesCount: insights.learningResources?.length,
      jobsCount: insights.jobOpportunities?.length
    });

    // Store in database
    const industryInsight = await prisma.industryInsight.upsert({
      where: { industry },
      update: {
        aiSummary: insights.aiSummary,
        certificates: insights.certificates,
        domains: insights.domains,
        jobOpportunities: insights.jobOpportunities,
        learningResources: insights.learningResources,
        topCompanies: insights.topCompanies,
        salaryRanges: insights.salaryRanges,
        growthRate: insights.growthRate,
        demandLevel: insights.demandLevel,
        topSkills: insights.topSkills,
        marketOutlook: insights.marketOutlook,
        keyTrends: insights.keyTrends,
        recommendedSkills: insights.recommendedSkills,
        lastUpdated: new Date(),
        nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      },
      create: {
        industry,
        aiSummary: insights.aiSummary,
        certificates: insights.certificates,
        domains: insights.domains,
        jobOpportunities: insights.jobOpportunities,
        learningResources: insights.learningResources,
        topCompanies: insights.topCompanies,
        salaryRanges: insights.salaryRanges,
        growthRate: insights.growthRate,
        demandLevel: insights.demandLevel,
        topSkills: insights.topSkills,
        marketOutlook: insights.marketOutlook,
        keyTrends: insights.keyTrends,
        recommendedSkills: insights.recommendedSkills,
        lastUpdated: new Date(),
        nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    });

    console.log("Stored industry insight:", {
      id: industryInsight.id,
      industry: industryInsight.industry,
      hasAiSummary: !!industryInsight.aiSummary,
      aiSummaryLength: industryInsight.aiSummary?.length,
      certificatesCount: industryInsight.certificates?.length,
      domainsCount: industryInsight.domains?.length,
      companiesCount: industryInsight.topCompanies?.length,
      resourcesCount: industryInsight.learningResources?.length,
      jobsCount: industryInsight.jobOpportunities?.length
    });

    return NextResponse.json({ 
      success: true, 
      message: "Database storage test successful",
      storedData: {
        id: industryInsight.id,
        industry: industryInsight.industry,
        aiSummary: industryInsight.aiSummary?.substring(0, 200) + "...",
        certificates: industryInsight.certificates,
        domains: industryInsight.domains,
        topCompanies: industryInsight.topCompanies,
        learningResources: industryInsight.learningResources,
        jobOpportunities: industryInsight.jobOpportunities
      }
    });
  } catch (error) {
    console.error("Database storage test error:", error);
    return NextResponse.json({ 
      success: false, 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
} 