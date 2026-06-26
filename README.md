# Alice in Wonderland - RAG Chatbot

A Retrieval-Augmented Generation (RAG) chatbot that answers questions about "Alice's Adventures in Wonderland" by Lewis Carroll. Built with Next.js, MongoDB, Jina Embeddings, and Google Gemini AI.

## Architecture

```
User Question
     |
     v
[Next.js API Route] POST /api/chat
     |
     v
[Jina Embeddings] - Convert question to vector
     |
     v
[MongoDB] - Retrieve top 5 similar text chunks (cosine similarity)
     |
     v
[Gemini AI] - Generate detailed answer from context
     |
     v
[Markdown Response] - Rendered in chat UI
```

## Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Frontend    | Next.js 16, React 19, Tailwind CSS |
| Backend     | Next.js API Routes                  |
| Database    | MongoDB + Mongoose                  |
| Embeddings  | Jina AI (jina-embeddings-v3)        |
| LLM         | Google Gemini (2.5-flash / 2.0-flash fallback) |
| Markdown    | react-markdown + remark-gfm         |

## Project Structure

```
alice-rag-nextjs/
├── app/
│   ├── api/chat/route.ts      # Chat API endpoint
│   ├── globals.css             # Global styles + animations
│   ├── layout.tsx              # Root layout
│   └── page.tsx                # Chat UI (client component)
├── data/
│   └── alice_in_wonderland_rag.json   # Book chunks (47 chunks)
├── lib/
│   ├── cosine.ts               # Cosine similarity function
│   ├── gemini.ts               # Gemini AI with retry + fallback
│   ├── jina.ts                 # Jina embedding API
│   ├── mongodb.ts              # MongoDB connection (cached)
│   ├── retrieve.ts             # Vector retrieval logic
│   └── models/
│       └── EmbeddedChunk.ts    # Mongoose schema
├── scripts/
│   ├── embed.js                # Old embedding script
│   └── embed.mts               # Embedding generation script
├── types/
│   └── rag.ts                  # TypeScript interfaces
└── .env                        # Environment variables
```

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create `.env` in the project root (`alice-rag-nextjs/`):

```env
JINA_API_KEY=your_jina_api_key
GEMINI_API_KEY=your_gemini_api_key
MONGODB_URI=mongodb://localhost:27017/alice_rag
```

Get API keys from:
- Jina AI: https://jina.ai/
- Google Gemini: https://aistudio.google.com/apikey

### 3. Start MongoDB

```bash
mongod
```

### 4. Generate embeddings

```bash
npx tsx scripts/embed.mts
```

This reads `data/alice_in_wonderland_rag.json`, generates Jina embeddings for all 47 chunks, and stores them in MongoDB.

### 5. Start the dev server

```bash
npm run dev
```

Open http://localhost:3000

## How It Works

1. User types a question in the chat UI
2. `POST /api/chat` receives the question
3. `retrieve.ts` converts the question to an embedding via Jina, computes cosine similarity against all 47 stored chunks, and returns the top 5 most relevant chunks
4. `gemini.ts` sends the context + question to Gemini AI (with automatic retry and model fallback)
5. The markdown-formatted answer is returned and rendered in the chat UI

## Embedding Script

To re-generate embeddings (e.g., after updating the JSON data):

```bash
cd alice-rag-nextjs
npx tsx scripts/embed.mts
```

## Data Format

Each chunk in `alice_in_wonderland_rag.json` contains:

```json
{
  "chunk_id": "chunk_001",
  "chapter": "Chapter 1",
  "chapter_number": 1,
  "title": "Down the Rabbit-Hole",
  "text": "Alice was beginning to get very bored...",
  "keywords": ["bored", "sister", "trees"],
  "characters": ["Alice", "White Rabbit"],
  "setting": "Under the trees"
}
```

## API

### POST /api/chat

**Request:**
```json
{ "question": "Who is the Cheshire Cat?" }
```

**Response:**
```json
{
  "answer": "The Cheshire Cat is a mysterious character...",
  "sources": [
    { "chunk_id": "chunk_021", "chapter": "Chapter 4", "title": "The Cheshire Cat" }
  ]
}
```
