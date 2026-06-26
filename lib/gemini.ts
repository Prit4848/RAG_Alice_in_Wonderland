import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

export async function generateAnswer(
  question: string,
  context: string
): Promise<string> {
  const prompt = `
You are a knowledgeable assistant about "Alice's Adventures in Wonderland" by Lewis Carroll.

Instructions:
- Answer the question using ONLY the supplied context below.
- Provide a detailed, well-structured response. Do NOT give one-line answers.
- Use specific details, names, events, and quotes from the context.
- If the context contains multiple relevant parts, weave them together into a coherent answer.
- Organize your response with clear sentences and, when helpful, use bullet points or short paragraphs.
- If the question asks about a character, describe their role, actions, and significance.
- If the question asks about a theme, explain it with examples from the story.
- Do NOT start your response with "Based on the provided context", "According to the text", or similar phrases. Jump directly into the answer.
- If the context does not contain enough information to answer, say so clearly.

Context:
${context}

Question:
${question}

Detailed answer:
`;

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: prompt,
  });

  return response.text ?? "";
}