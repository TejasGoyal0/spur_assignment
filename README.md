# Spur – AI Live Chat Agent

Production-Grade Mini Support System built with Node.js, TypeScript, PostgreSQL, Redis, and SvelteKit.

## Novel Features

- **Intelligent Human Escalation**: A deterministic scoring system that monitors conversation sentiment, repeated issues, and explicit human requests. Once a threshold is met, the conversation is instantly handed off to a human agent, providing a seamless transition from AI to human support.
- **Out-of-Scope Prevention**: Strict system grounding ensures the AI only answers questions related to store policies, products, and support. It politely declines general knowledge or unrelated queries, maintaining a professional and focused support experience.
- **Context Compaction via Redis**: To minimize API costs and maintain performance, the system automatically summarizes long conversations into Redis. This allows the AI to retain full context of complex issues without needing to process the entire message history in every request.
- **Timezone-Aware Messaging**: Full support for UTC-synchronized timestamps ensures that users and agents always see accurate message times regardless of their local timezone.

## Features

- **Context Management**: Redis-backed conversation context with automatic summarization every 5 messages.
- **Deterministic Escalation**: Scoring system based on sentiment, repeated issues, human requests, and LLM uncertainty.
- **Persistent Storage**: PostgreSQL for conversation and message history.
- **Modern UI**: SvelteKit frontend with auto-scroll, typing indicators, and real-time escalation status.
- **Production-Ready**: Clean architecture with separated services and robust error handling.

## Architecture

```
Frontend (SvelteKit) → Backend API (Express) → PostgreSQL + Redis → Anthropic Claude → Escalation Queue
```

### Key Concepts

- **PostgreSQL** = Source of truth for all conversations and messages.
- **Redis** = Derived runtime context (summaries, sentiment, escalation scores).
- **Context Compaction** = Summarize conversation every 5 messages to maintain context efficiently.
- **Escalation Rules**:
  - Human request: +8 (Instant escalation)
  - Negative sentiment: +2
  - Repeated issue: +1
  - LLM uncertainty: +1
  - **Threshold**: >=8 triggers escalation.

## Setup

### Prerequisites

- Node.js 18+
- PostgreSQL
- Redis
- Anthropic API key

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
Create a `.env` file in the `backend` directory (see `sample.env` for template).

3. Initialize the database:
```bash
cd backend
npm run migrate
```

4. Start the development servers:
```bash
npm run dev
```

This will start:
- Backend API on http://localhost:3001
- Frontend on http://localhost:5173

## API Endpoints

### POST `/api/conversations`
Create a new conversation.

### GET `/api/conversations/:id`
Get conversation details and messages.

### POST `/api/messages`
Send a message and receive an AI response with escalation analysis.

## License

MIT
