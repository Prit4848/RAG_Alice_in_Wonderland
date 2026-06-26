import { NextRequest, NextResponse } from "next/server";

import { retrieve } from "@/lib/retrieve";
import { generateAnswer } from "@/lib/gemini";

export async function POST(
  request: NextRequest
) {
  const { question } = await request.json();

  const chunks = await retrieve(question);

  const context = chunks
    .map((chunk) => chunk.text)
    .join("\n\n");

  const answer = await generateAnswer(
    question,
    context
  );

  return NextResponse.json({
    answer,
    sources: chunks.map((chunk) => ({
      chunk_id: chunk.chunk_id,
      chapter: chunk.chapter,
      title: chunk.title,
    })),
  });
}
