import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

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