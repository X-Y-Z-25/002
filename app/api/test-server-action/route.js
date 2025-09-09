import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/prisma';

export async function POST(request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    console.log("Server action test received data:", body);
    
    // Test simple database operation
    const user = await db.user.findUnique({
      where: { clerkUserId: userId },
    });

    if (!user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    // Test simple update without AI generation
    const updatedUser = await db.user.update({
      where: { id: user.id },
      data: {
        industry: body.industry || user.industry,
        experience: body.experience ? parseInt(body.experience) : user.experience || 0,
        bio: body.bio || user.bio || "",
        skills: body.skills ? 
          (Array.isArray(body.skills) ? body.skills : body.skills.split(',').map(s => s.trim()).filter(s => s)) 
          : user.skills || []
      },
    });

    console.log("Server action test result:", { success: true, user: updatedUser });
    
    return NextResponse.json({ 
      success: true, 
      message: "Server action test successful",
      user: updatedUser
    });
  } catch (error) {
    console.error("Server action test error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
} 