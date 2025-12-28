import {
  getEscalationScore,
  setEscalationScore,
  setSentiment,
} from './redis.js';
import { updateConversationStatus } from '../db/models.js';
import { analyzeSentiment } from './llm.js';
import { getRecentMessages } from '../db/models.js';

const ESCALATION_THRESHOLD = 8;

export interface EscalationFactors {
  negativeSentiment: boolean;
  repeatedIssue: boolean;
  humanRequest: boolean;
  llmUncertainty: boolean;
}

export async function calculateEscalationScore(
  conversationId: number,
  userMessage: string,
  factors: EscalationFactors
): Promise<number> {
  let score = await getEscalationScore(conversationId);

  if (factors.negativeSentiment) {
    score += 2;
  }

  if (factors.repeatedIssue) {
    score += 1;
  }

  if (factors.humanRequest) {
    score += 8;
  }

  if (factors.llmUncertainty) {
    score += 1;
  }

  await setEscalationScore(conversationId, score);
  return score;
}

export async function checkAndEscalate(conversationId: number): Promise<boolean> {
  const score = await getEscalationScore(conversationId);

  if (score >= ESCALATION_THRESHOLD) {
    await updateConversationStatus(conversationId, 'escalated');
    return true;
  }

  return false;
}

export async function analyzeMessageForEscalation(
  conversationId: number,
  userMessage: string,
  llmUncertainty: boolean
): Promise<EscalationFactors> {
  const sentiment = await analyzeSentiment(userMessage);
  await setSentiment(conversationId, sentiment);
  const negativeSentiment = sentiment === 'negative';

  const humanRequestPhrases = [
    'speak to a human',
    'talk to a person',
    'human agent',
    'real person',
    'customer service',
    'support agent',
    'escalate',
  ];
  const humanRequest = humanRequestPhrases.some(phrase =>
    userMessage.toLowerCase().includes(phrase)
  );

  const recentMessages = await getRecentMessages(conversationId, 10);
  const userMessages = recentMessages.filter(m => m.sender === 'user');
  const repeatedIssue = userMessages.length >= 3 &&
    userMessages.slice(-3).some(msg =>
      msg.text.toLowerCase().includes(userMessage.toLowerCase().substring(0, 20))
    );

  return {
    negativeSentiment,
    repeatedIssue,
    humanRequest,
    llmUncertainty,
  };
}
