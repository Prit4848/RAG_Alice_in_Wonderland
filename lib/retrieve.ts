import { connectToDatabase } from "./mongodb";
import EmbeddedChunkModel from "./models/EmbeddedChunk";
import { getEmbedding } from "./jina";
import { cosineSimilarity } from "./cosine";

interface ChunkResult {
  chunk_id: string;
  chapter: string;
  chapter_number: number;
  title: string;
  text: string;
  keywords: string[];
  characters: string[];
  setting: string;
  embedding: number[];
  score: number;
}

export async function retrieve(
  question: string,
  topK: number = 5
): Promise<ChunkResult[]> {
  await connectToDatabase();

  const queryEmbedding = await getEmbedding(question);

  const chunks = await EmbeddedChunkModel.find().lean();

  const scored: ChunkResult[] = chunks.map((chunk) => ({
    chunk_id: chunk.chunk_id,
    chapter: chunk.chapter,
    chapter_number: chunk.chapter_number,
    title: chunk.title,
    text: chunk.text,
    keywords: chunk.keywords,
    characters: chunk.characters,
    setting: chunk.setting,
    embedding: chunk.embedding,
    score: cosineSimilarity(queryEmbedding, chunk.embedding),
  }));

  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, topK);
}
