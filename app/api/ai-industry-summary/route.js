import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const industry = searchParams.get("industry");

  if (!industry) {
    return NextResponse.json({ error: "Missing industry parameter" }, { status: 400 });
  }

  try {
    // Check if we have a GEMINI_API_KEY
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not configured");
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `Provide a brief overview of the ${industry} industry. Include current trends, key companies, and opportunities. Keep it concise and informative.`;

    const result = await model.generateContent(prompt);
    const summary = result.response.text().trim();
    
    // Create sample structured data
    const structuredData = {
      certificates: [
        {
          name: "Industry Certification 1",
          provider: "Provider Name",
          description: "Essential certification for the industry",
          level: "Intermediate",
          duration: "3-6 months"
        }
      ],
      domains: [
        {
          name: "Main Domain",
          description: "Primary domain within the industry",
          growthPotential: "High",
          keyTechnologies: ["Technology A", "Technology B"]
        }
      ],
      topCompanies: [
        {
          name: "Leading Company A",
          description: "Market leader in the industry",
          marketPosition: "Market Leader",
          specialties: ["Specialty 1", "Specialty 2"],
          achievements: ["Major Achievement 1", "Innovation Award"]
        }
      ],
      learningResources: [
        {
          title: "Complete Industry Course",
          type: "Online Course",
          url: "#",
          description: "Comprehensive course covering all aspects",
          difficulty: "Intermediate"
        }
      ],
      jobOpportunities: [
        {
          title: "Senior Industry Specialist",
          company: "Top Company",
          location: "Remote/On-site",
          salary: "$80,000 - $120,000",
          requirements: ["5+ years experience", "Advanced skills"]
        }
      ]
    };

    // Try to update or create the industry insight
    try {
      const existingInsight = await prisma.industryInsight.findUnique({
        where: { industry }
      });

      if (existingInsight) {
        await prisma.industryInsight.update({
          where: { industry },
          data: {
            aiSummary: summary,
            certificates: structuredData.certificates,
            domains: structuredData.domains,
            jobOpportunities: structuredData.jobOpportunities,
            learningResources: structuredData.learningResources,
            topCompanies: structuredData.topCompanies,
            lastUpdated: new Date(),
            nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
          }
        });
      } else {
        await prisma.industryInsight.create({
          data: {
            industry,
            aiSummary: summary,
            certificates: structuredData.certificates,
            domains: structuredData.domains,
            jobOpportunities: structuredData.jobOpportunities,
            learningResources: structuredData.learningResources,
            topCompanies: structuredData.topCompanies,
            salaryRanges: [],
            growthRate: 0,
            demandLevel: "Medium",
            topSkills: [],
            marketOutlook: "Neutral",
            keyTrends: [],
            recommendedSkills: [],
            lastUpdated: new Date(),
            nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
          }
        });
      }
    } catch (dbError) {
      console.error("Database error:", dbError);
      // Continue without database update if it fails
    }
    
    return NextResponse.json({ 
      summary,
      structuredData,
      industry,
      generatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error("AI Summary generation error:", error);
    
    return NextResponse.json({ 
      error: "Failed to generate AI summary",
      details: error.message
    }, { status: 500 });
  }
} 