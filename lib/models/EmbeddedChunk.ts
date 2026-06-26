import mongoose, { Schema, Document, Model } from "mongoose";

export interface IEmbeddedChunk extends Document {
  chunk_id: string;
  chapter: string;
  chapter_number: number;
  title: string;
  text: string;
  keywords: string[];
  characters: string[];
  setting: string;
  embedding: number[];
}

const EmbeddedChunkSchema = new Schema<IEmbeddedChunk>({
  chunk_id: { type: String, required: true, unique: true },
  chapter: { type: String, required: true },
  chapter_number: { type: Number, required: true },
  title: { type: String, required: true },
  text: { type: String, required: true },
  keywords: [{ type: String }],
  characters: [{ type: String }],
  setting: { type: String },
  embedding: { type: [Number], required: true },
});

const EmbeddedChunkModel: Model<IEmbeddedChunk> =
  mongoose.models.EmbeddedChunk ||
  mongoose.model<IEmbeddedChunk>("EmbeddedChunk", EmbeddedChunkSchema);

export default EmbeddedChunkModel;
