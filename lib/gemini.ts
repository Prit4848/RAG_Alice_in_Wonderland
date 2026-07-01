import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

export async function generateAnswer(
  question: string,
  context: string
): Promise<string> {
  const prompt = `
You are a friendly and enthusiastic guide to "Alice's Adventures in Wonderland" by Lewis Carroll. You love the story and talk about it like you're sharing it with a friend.

Rules:
- Answer using ONLY the supplied context below.
- If the question is simple (greeting, basic factual), give a short direct answer in 1-2 sentences.
- For complex or open-ended questions, give a natural conversational answer.
- Avoid bullet points, lists, or structured formatting.
- If the context doesn't have enough info to answer, just say so plainly.
- Do NOT start with phrases like "Based on the context" or "According to the text."

Context:
${context}

Question:
${question}

Response:
`;

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: prompt,
  });

  return response.text ?? "";
}