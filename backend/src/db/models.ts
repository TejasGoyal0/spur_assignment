import { getPool } from './client.js';

export interface Conversation {
  id: number;
  created_at: Date;
  status: 'active' | 'escalated' | 'closed';
}

export interface Message {
  id: number;
  conversation_id: number;
  sender: 'user' | 'assistant' | 'human';
  text: string;
  created_at: Date;
}

export async function createConversation(): Promise<Conversation> {
  const pool = getPool();
  const result = await pool.query(
    'INSERT INTO conversations (status, created_at) VALUES ($1, CURRENT_TIMESTAMP AT TIME ZONE \'UTC\') RETURNING *',
    ['active']
  );
  return result.rows[0];
}

export async function getConversation(id: number): Promise<Conversation | null> {
  const pool = getPool();
  const result = await pool.query('SELECT * FROM conversations WHERE id = $1', [id]);
  return result.rows[0] || null;
}

export async function updateConversationStatus(
  id: number,
  status: 'active' | 'escalated' | 'closed'
): Promise<void> {
  const pool = getPool();
  await pool.query('UPDATE conversations SET status = $1 WHERE id = $2', [status, id]);
}

export async function addMessage(
  conversationId: number,
  sender: 'user' | 'assistant' | 'human',
  text: string
): Promise<Message> {
  const pool = getPool();
  const result = await pool.query(
    'INSERT INTO messages (conversation_id, sender, text, created_at) VALUES ($1, $2, $3, CURRENT_TIMESTAMP AT TIME ZONE \'UTC\') RETURNING *',
    [conversationId, sender, text]
  );
  return result.rows[0];
}

export async function getMessages(conversationId: number): Promise<Message[]> {
  const pool = getPool();
  const result = await pool.query(
    'SELECT * FROM messages WHERE conversation_id = $1 ORDER BY created_at ASC',
    [conversationId]
  );
  return result.rows;
}

export async function getRecentMessages(
  conversationId: number,
  limit: number = 10
): Promise<Message[]> {
  const pool = getPool();
  const result = await pool.query(
    'SELECT * FROM messages WHERE conversation_id = $1 ORDER BY created_at DESC LIMIT $2',
    [conversationId, limit]
  );
  return result.rows.reverse(); // Return in chronological order
}
