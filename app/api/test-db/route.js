import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    // Test database connection
    await prisma.$connect();
    
    // Test if IndustryInsight table exists and has the right structure
    const insights = await prisma.industryInsight.findMany({
      take: 1
    });
    
    return NextResponse.json({ 
      success: true, 
      message: "Database connection successful",
      insightsCount: insights.length,
      schema: "IndustryInsight table exists"
    });
  } catch (error) {
    console.error("Database test error:", error);
    return NextResponse.json({ 
      success: false, 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
} 