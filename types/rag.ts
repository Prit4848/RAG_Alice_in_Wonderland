export interface Chunk {
  chunk_id: string;
  chapter: string;
  chapter_number: number;
  title: string;
  text: string;
  keywords: string[];
  characters: string[];
  setting: string;
}

export interface EmbeddedChunk extends Chunk {
  embedding: number[];
}

export interface Source {
  chunk_id: string;
  chapter: string;
  title: string;
}