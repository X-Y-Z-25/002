import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/prisma";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export async function GET(req) {
  try {
    const { userId: clerkUserId } = await auth();
    if (!clerkUserId) return NextResponse.json({ messages: [] });
    const user = await db.user.findUnique({ where: { clerkUserId } });
    if (!user) return NextResponse.json({ messages: [] });
    const messages = await db.chatMessage.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json({ messages });
  } catch (error) {
    return NextResponse.json({ messages: [], error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const { userId: clerkUserId } = await auth();
    if (!clerkUserId) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    const user = await db.user.findUnique({ where: { clerkUserId } });
    if (!user) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    const { question, roadmapOnly } = await req.json();
    if (!question || !question.trim()) return NextResponse.json({ success: false, error: "No question provided" }, { status: 400 });

    // Call Gemini
    const prompt = `You are a helpful career coach assistant. Answer the following question in a clear, concise, and professional manner.\n\nQuestion: ${question}`;
    const result = await model.generateContent(prompt);
    const answer = result.response.text().trim();

    if (roadmapOnly) {
      // Do NOT save to chat history, just return the answer
      return NextResponse.json({ success: true, answer });
    }

    // Store in DB
    await db.chatMessage.create({
      data: {
        userId: user.id,
        question,
        answer,
      },
    });
    // Return updated history
    const messages = await db.chatMessage.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json({ success: true, messages });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
} 