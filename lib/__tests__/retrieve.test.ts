import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/mongodb", () => ({
  connectToDatabase: vi.fn().mockResolvedValue(undefined),
}));

const mockFind = vi.fn();
vi.mock("@/lib/models/EmbeddedChunk", () => ({
  default: { find: () => ({ lean: mockFind }) },
}));

vi.mock("@/lib/jina", () => ({
  getEmbedding: vi.fn(),
}));

import { retrieve } from "@/lib/retrieve";
import { getEmbedding } from "@/lib/jina";

describe("retrieve", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns top K chunks sorted by similarity", async () => {
    vi.mocked(getEmbedding).mockResolvedValue([1, 0, 0]);

    const chunks = [
      {
        chunk_id: "1",
        chapter: "Ch 1",
        chapter_number: 1,
        title: "Down the Rabbit-Hole",
        text: "Alice was beginning to get very tired...",
        keywords: ["alice"],
        characters: ["Alice"],
        setting: "rabbit hole",
        embedding: [0.99, 0.01, 0],
      },
      {
        chunk_id: "2",
        chapter: "Ch 1",
        chapter_number: 1,
        title: "Down the Rabbit-Hole",
        text: "There was nothing so VERY remarkable...",
        keywords: ["rabbit"],
        characters: ["Alice"],
        setting: "rabbit hole",
        embedding: [0.5, 0.5, 0],
      },
      {
        chunk_id: "3",
        chapter: "Ch 2",
        chapter_number: 2,
        title: "The Pool of Tears",
        text: "Curiouser and curiouser!",
        keywords: ["curious"],
        characters: ["Alice"],
        setting: "pool of tears",
        embedding: [0, 0, 1],
      },
    ];

    mockFind.mockResolvedValue(chunks);

    const result = await retrieve("Alice", 2);

    expect(result).toHaveLength(2);
    expect(result[0].chunk_id).toBe("1");
    expect(result[1].chunk_id).toBe("2");
  });

  it("defaults to topK = 5", async () => {
    vi.mocked(getEmbedding).mockResolvedValue([1, 0, 0]);

    const chunks = Array.from({ length: 10 }, (_, i) => ({
      chunk_id: String(i),
      chapter: "Ch 1",
      chapter_number: 1,
      title: "Test",
      text: "test",
      keywords: [],
      characters: [],
      setting: "",
      embedding: [1 - i * 0.05, 0, 0],
    }));

    mockFind.mockResolvedValue(chunks);

    const result = await retrieve("test");
    expect(result).toHaveLength(5);
  });

  it("includes score in each result", async () => {
    vi.mocked(getEmbedding).mockResolvedValue([1, 0, 0]);

    mockFind.mockResolvedValue([
      {
        chunk_id: "1",
        chapter: "Ch 1",
        chapter_number: 1,
        title: "Test",
        text: "test",
        keywords: [],
        characters: [],
        setting: "",
        embedding: [1, 0, 0],
      },
    ]);

    const result = await retrieve("test");
    expect(result[0]).toHaveProperty("score");
    expect(typeof result[0].score).toBe("number");
  });
});
