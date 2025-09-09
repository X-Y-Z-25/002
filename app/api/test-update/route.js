import { NextResponse } from 'next/server';
import { updateUser } from '@/actions/user';

export async function POST(request) {
  try {
    const body = await request.json();
    console.log("Test update received data:", body);
    
    const result = await updateUser(body);
    console.log("Test update result:", result);
    
    return NextResponse.json(result);
  } catch (error) {
    console.error("Test update error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
} 