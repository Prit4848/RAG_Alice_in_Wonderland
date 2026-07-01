import { NextRequest } from "next/server";

import { retrieve } from "@/lib/retrieve";
import { generateAnswerStream } from "@/lib/gemini";
import type { Source } from "@/types/rag";

export async function POST(request: NextRequest) {
  const { question } = await request.json();

  const chunks = await retrieve(question);

  const context = chunks
    .map((chunk) => chunk.text)
    .join("\n\n");

  const sources: Source[] = chunks.map((chunk) => ({
    chunk_id: chunk.chunk_id,
    chapter: chunk.chapter,
    title: chunk.title,
  }));

  const encoder = new TextEncoder();
  const stream = generateAnswerStream(question, context);

  const readable = new ReadableStream({
    async start(controller) {
      try {
        for await (const token of stream) {
          controller.enqueue(encoder.encode(token));
        }
        controller.enqueue(
          encoder.encode(`\n__SOURCES__:${JSON.stringify(sources)}`)
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
