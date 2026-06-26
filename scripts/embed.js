import fs from "fs";
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "../.env" });

async function getEmbedding(text) {
  const axios = (await import("axios")).default;
  const response = await axios.post(
    "https://api.jina.ai/v1/embeddings",
    {
      model: "jina-embeddings-v3",
      input: [text],
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.JINA_API_KEY}`,
        "Content-Type": "application/json",
      },
    }
  );
  return response.data.data[0].embedding;
}

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("MONGODB_URI not found in .env");
  process.exit(1);
}

const EmbeddedChunkSchema = new mongoose.Schema({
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

const EmbeddedChunk =
  mongoose.models.EmbeddedChunk ||
  mongoose.model("EmbeddedChunk", EmbeddedChunkSchema);

const book = JSON.parse(
  fs.readFileSync("./data/alice_in_wonderland_rag.json", "utf8")
);

await mongoose.connect(MONGODB_URI);
console.log("Connected to MongoDB");

await EmbeddedChunk.deleteMany({});
console.log("Cleared existing documents");

for (const chunk of book.chunks) {
  console.log("Embedding:", chunk.chunk_id);
  const embedding = await getEmbedding(chunk.text);

  await EmbeddedChunk.updateOne(
    { chunk_id: chunk.chunk_id },
    { $set: { ...chunk, embedding } },
    { upsert: true }
  );
}

const count = await EmbeddedChunk.countDocuments();
console.log(`Done. ${count} chunks stored in MongoDB.`);

await mongoose.disconnect();
