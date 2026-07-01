import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/retrieve", () => ({
  retrieve: vi.fn(),
}));

vi.mock("@/lib/gemini", () => ({
  generateAnswer: vi.fn(),
}));

import { POST } from "@/app/api/chat/route";
import { retrieve } from "@/lib/retrieve";
import { generateAnswer } from "@/lib/gemini";
import { NextRequest } from "next/server";

function createRequest(body: unknown): NextRequest {
  return new NextRequest("http://localhost:3000/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/chat", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns answer and sources for a valid question", async () => {
    const mockChunks = [
      {
        chunk_id: "1",
        chapter: "Ch 1",
        chapter_number: 1,
        title: "Down the Rabbit-Hole",
        text: "Alice was beginning to get very tired...",
        keywords: ["alice"],
        characters: ["Alice"],
        setting: "rabbit hole",
        embedding: [1, 0, 0],
        score: 0.95,
      },
    ];

    vi.mocked(retrieve).mockResolvedValue(mockChunks);
    vi.mocked(generateAnswer).mockResolvedValue(
      "Alice was a curious girl who followed a white rabbit."
    );

    const request = createRequest({ question: "Who is Alice?" });
    const response = await POST(request);
    const data = await response.json();

    expect(data.answer).toBe(
      "Alice was a curious girl who followed a white rabbit."
    );
    expect(data.sources).toEqual([
      { chunk_id: "1", chapter: "Ch 1", title: "Down the Rabbit-Hole" },
    ]);
  });

  it("passes context from all chunks to generateAnswer", async () => {
    const mockChunks = [
      {
        chunk_id: "1",
        chapter: "Ch 1",
        chapter_number: 1,
        title: "T1",
        text: "First chunk text.",
        keywords: [],
        characters: [],
        setting: "",
        embedding: [],
        score: 0.9,
      },
      {
        chunk_id: "2",
        chapter: "Ch 2",
        chapter_number: 2,
        title: "T2",
        text: "Second chunk text.",
        keywords: [],
        characters: [],
        setting: "",
        embedding: [],
        score: 0.8,
      },
    ];

    vi.mocked(retrieve).mockResolvedValue(mockChunks);
    vi.mocked(generateAnswer).mockResolvedValue("Answer.");

    const request = createRequest({ question: "test" });
    await POST(request);

    expect(generateAnswer).toHaveBeenCalledWith(
      "test",
      "First chunk text.\n\nSecond chunk text."
    );
  });

  it("propagates errors from retrieve", async () => {
    vi.mocked(retrieve).mockRejectedValue(new Error("DB connection failed"));

    const request = createRequest({ question: "who?" });
    await expect(POST(request)).rejects.toThrow("DB connection failed");
  });

  it("propagates errors from generateAnswer", async () => {
    vi.mocked(retrieve).mockResolvedValue([
      {
        chunk_id: "1",
        chapter: "Ch 1",
        chapter_number: 1,
        title: "T",
        text: "text",
        keywords: [],
        characters: [],
        setting: "",
        embedding: [],
        score: 1,
      },
    ]);
    vi.mocked(generateAnswer).mockRejectedValue(new Error("API error"));

    const request = createRequest({ question: "who?" });
    await expect(POST(request)).rejects.toThrow("API error");
  });
});
