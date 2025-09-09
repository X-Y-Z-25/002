import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    // Test database connection
    await prisma.$connect();
    
    // Create a test industry insight
    const testIndustry = "tech-software-development";
    
    const testData = {
      industry: testIndustry,
      aiSummary: "This is a test AI summary for the software development industry.",
      certificates: [
        {
          name: "AWS Certified Developer",
          provider: "Amazon Web Services",
          description: "Cloud development certification",
          level: "Intermediate",
          duration: "3-6 months"
        }
      ],
      domains: [
        {
          name: "Web Development",
          description: "Frontend and backend development",
          growthPotential: "High",
          keyTechnologies: ["React", "Node.js"]
        }
      ],
      topCompanies: [
        {
          name: "Google",
          description: "Technology giant",
          marketPosition: "Market Leader",
          specialties: ["Search", "Cloud"],
          achievements: ["Innovation Leader", "Best Employer"]
        }
      ],
      learningResources: [
        {
          title: "Complete Web Development Bootcamp",
          type: "Online Course",
          url: "#",
          description: "Learn full-stack development",
          difficulty: "Beginner"
        }
      ],
      jobOpportunities: [
        {
          title: "Senior Software Engineer",
          company: "Tech Corp",
          location: "Remote",
          salary: "$100,000 - $150,000",
          requirements: ["5+ years experience", "JavaScript"]
        }
      ],
      salaryRanges: [],
      growthRate: 15.5,
      demandLevel: "High",
      topSkills: ["JavaScript", "Python", "React"],
      marketOutlook: "Positive",
      keyTrends: ["AI Integration", "Remote Work"],
      recommendedSkills: ["Machine Learning", "DevOps"],
      lastUpdated: new Date(),
      nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    };

    // Check if exists, if not create
    const existing = await prisma.industryInsight.findUnique({
      where: { industry: testIndustry }
    });

    let result;
    if (existing) {
      result = await prisma.industryInsight.update({
        where: { industry: testIndustry },
        data: testData
      });
    } else {
      result = await prisma.industryInsight.create({
        data: testData
      });
    }
    
    return NextResponse.json({ 
      success: true, 
      message: "Test industry insight created/updated successfully",
      data: result
    });
  } catch (error) {
    console.error("Test API error:", error);
    return NextResponse.json({ 
      success: false, 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
} 