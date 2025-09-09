import { NextResponse } from "next/server";

export async function GET() {
  try {
    return NextResponse.json({ 
      success: true, 
      message: "Simple API test successful",
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Simple test error:", error);
    return NextResponse.json({ 
      success: false, 
      error: error.message
    }, { status: 500 });
  }
} 