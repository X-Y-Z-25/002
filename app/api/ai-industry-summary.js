import { GoogleGenerativeAI } from "@google/generative-ai";

export default async function handler(req, res) {
  const { industry } = req.query;
  if (!industry) {
    return res.status(400).json({ error: "Missing industry" });
  }

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `As an expert industry analyst, provide a detailed, up-to-date summary for the following industry: ${industry}.

Include:
- A brief overview
- Current trends
- Key challenges
- Major opportunities
- Future outlook

Format as clear, readable paragraphs.`;

  try {
    const result = await model.generateContent(prompt);
    const summary = result.response.text().trim();
    return res.status(200).json({ summary });
  } catch (e) {
    return res.status(500).json({ error: "Failed to generate summary." });
  }
} 