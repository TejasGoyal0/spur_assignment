import { getMessages } from '../db/models.js';
import {
  getMessageCount,
  incrementMessageCount,
  resetMessageCount,
  setSummary,
} from './redis.js';
import { summarizeConversation } from './llm.js';

const COMPACTION_INTERVAL = 5;

export async function shouldCompact(conversationId: number): Promise<boolean> {
  const messageCount = await getMessageCount(conversationId);
  return messageCount >= COMPACTION_INTERVAL;
}

export async function compactContext(conversationId: number): Promise<void> {
  const messages = await getMessages(conversationId);

  if (messages.length === 0) {
    return;
  }

  const summary = await summarizeConversation(
    conversationId,
    messages.map(m => ({ sender: m.sender, text: m.text }))
  );

  await setSummary(conversationId, summary);
  await resetMessageCount(conversationId);
}

export async function handleMessageAdded(conversationId: number): Promise<void> {
  const newCount = await incrementMessageCount(conversationId);

  if (newCount >= COMPACTION_INTERVAL) {
    await compactContext(conversationId);
  }
}
