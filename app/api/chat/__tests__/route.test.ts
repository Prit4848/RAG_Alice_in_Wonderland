import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/retrieve", () => ({
  retrieve: vi.fn(),
}));

vi.mock("@/lib/gemini", () => ({
  generateAnswer: vi.fn(),
  generateAnswerStream: vi.fn(),
}));

import { POST } from "@/app/api/chat/route";
import { retrieve } from "@/lib/retrieve";
import { generateAnswerStream } from "@/lib/gemini";
import { NextRequest } from "next/server";

function createRequest(body: unknown): NextRequest {
  return new NextRequest("http://localhost:3000/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function readStream(response: Response): Promise<string> {
  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  let result = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    result += decoder.decode(value, { stream: true });
  }
  return result;
}

describe("POST /api/chat", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("streams answer and appends sources at the end", async () => {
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

    async function* mockStream() {
      yield "Alice ";
      yield "was a ";
      yield "curious girl.";
    }

    vi.mocked(retrieve).mockResolvedValue(mockChunks);
    vi.mocked(generateAnswerStream).mockReturnValue(mockStream());

    const request = createRequest({ question: "Who is Alice?" });
    const response = await POST(request);
    const body = await readStream(response);

    const [answer, sourcesJson] = body.split("\n__SOURCES__:");
    expect(answer).toBe("Alice was a curious girl.");
    expect(JSON.parse(sourcesJson)).toEqual([
      { chunk_id: "1", chapter: "Ch 1", title: "Down the Rabbit-Hole" },
    ]);
  });

  it("passes context from all chunks to generateAnswerStream", async () => {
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

    async function* mockStream() {}

    vi.mocked(retrieve).mockResolvedValue(mockChunks);
    vi.mocked(generateAnswerStream).mockReturnValue(mockStream());

    const request = createRequest({ question: "test" });
    await POST(request);

    expect(generateAnswerStream).toHaveBeenCalledWith(
      "test",
      "First chunk text.\n\nSecond chunk text."
    );
  });

  it("propagates errors from retrieve", async () => {
    vi.mocked(retrieve).mockRejectedValue(new Error("DB connection failed"));

    const request = createRequest({ question: "who?" });
    await expect(POST(request)).rejects.toThrow("DB connection failed");
  });
});
