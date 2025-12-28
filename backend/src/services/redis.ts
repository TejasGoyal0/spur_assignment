import { createClient } from 'redis';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

export const redisClient = createClient({
  url: redisUrl,
});

redisClient.on('error', (err) => console.error('Redis Client Error', err));

export async function connectRedis() {
  if (!redisClient.isOpen) {
    await redisClient.connect();
  }
}

export async function disconnectRedis() {
  if (redisClient.isOpen) {
    await redisClient.disconnect();
  }
}

export const RedisKeys = {
  summary: (conversationId: number) => `conversation:${conversationId}:summary`,
  intent: (conversationId: number) => `conversation:${conversationId}:intent`,
  sentiment: (conversationId: number) => `conversation:${conversationId}:sentiment`,
  escalationScore: (conversationId: number) => `conversation:${conversationId}:escalation_score`,
  messageCount: (conversationId: number) => `conversation:${conversationId}:message_count`,
};

export async function getSummary(conversationId: number): Promise<string | null> {
  return await redisClient.get(RedisKeys.summary(conversationId));
}

export async function setSummary(conversationId: number, summary: string): Promise<void> {
  await redisClient.set(RedisKeys.summary(conversationId), summary);
}

export async function getSentiment(conversationId: number): Promise<string | null> {
  return await redisClient.get(RedisKeys.sentiment(conversationId));
}

export async function setSentiment(conversationId: number, sentiment: string): Promise<void> {
  await redisClient.set(RedisKeys.sentiment(conversationId), sentiment);
}

export async function getEscalationScore(conversationId: number): Promise<number> {
  const score = await redisClient.get(RedisKeys.escalationScore(conversationId));
  return score ? parseInt(score, 10) : 0;
}

export async function setEscalationScore(conversationId: number, score: number): Promise<void> {
  await redisClient.set(RedisKeys.escalationScore(conversationId), score.toString());
}

export async function incrementEscalationScore(conversationId: number, increment: number): Promise<number> {
  const newScore = await getEscalationScore(conversationId) + increment;
  await setEscalationScore(conversationId, newScore);
  return newScore;
}

export async function getMessageCount(conversationId: number): Promise<number> {
  const count = await redisClient.get(RedisKeys.messageCount(conversationId));
  return count ? parseInt(count, 10) : 0;
}

export async function incrementMessageCount(conversationId: number): Promise<number> {
  const newCount = await getMessageCount(conversationId) + 1;
  await redisClient.set(RedisKeys.messageCount(conversationId), newCount.toString());
  return newCount;
}

export async function resetMessageCount(conversationId: number): Promise<void> {
  await redisClient.set(RedisKeys.messageCount(conversationId), '0');
}

export async function getIntent(conversationId: number): Promise<string | null> {
  return await redisClient.get(RedisKeys.intent(conversationId));
}

export async function setIntent(conversationId: number, intent: string): Promise<void> {
  await redisClient.set(RedisKeys.intent(conversationId), intent);
}
