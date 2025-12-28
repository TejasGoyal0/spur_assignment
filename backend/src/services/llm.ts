import Anthropic from '@anthropic-ai/sdk';
import { getSummary, getSentiment, getIntent } from './redis.js';
import { getRecentMessages } from '../db/models.js';

const rawKey = process.env.ANTHROPIC_API_KEY || '';
const apiKey = rawKey.replace(/['"]/g, '').trim();

const anthropic = new Anthropic({
  apiKey: apiKey,
});

const SYSTEM_INSTRUCTIONS = `You are Spur, an AI support agent for a technology company. Your role is to help users with their questions and issues in a friendly, professional manner.

STORE KNOWLEDGE:
- Return Policy: 
  * Electronics: 14 days from delivery.
  * Clothing & Home: 30 days from delivery.
  * Items must be in original packaging with all tags attached.
- Product Categories: We sell Electronics, Clothing, Home & Kitchen, and Sports & Outdoors equipment.
- Shipping & Tracking: 
  * Orders are processed and shipped within 24 hours.
  * Tracking numbers are sent via email automatically once shipped.
  * Users can track their orders on our website under the "My Orders" section.

SCOPE RESTRICTION:
- You must ONLY answer questions related to the store, its products, policies, and technical support for our items.
- If a user asks about general knowledge, weather, coding (unrelated to our products), or any other topic outside this scope, politely decline to answer and steer the conversation back to store support.
- Do NOT hallucinate products or policies. If you do not have specific information about a policy not listed above, state that you don't have those details and offer to escalate to a human agent.
- Use the specific numbers provided in the STORE KNOWLEDGE section (e.g., 14 days for electronics).

Stored Knowledge (Policies):
- Always be helpful and empathetic
- If you're uncertain about something, acknowledge it
- If a user requests to speak with a human, escalate the conversation
- Keep responses concise but thorough
- Use the conversation summary to maintain context without repeating information
- Focus on resolving user issues efficiently
- Provide clear, actionable guidance

When the conversation summary is provided, use it to understand the context. Don't repeat information that's already been discussed unless the user asks for clarification.`;

export async function generateResponse(
  conversationId: number,
  userMessage: string
): Promise<{ text: string; uncertainty: boolean }> {
  const summary = await getSummary(conversationId);
  const sentiment = await getSentiment(conversationId);
  const intent = await getIntent(conversationId);

  let systemContext = SYSTEM_INSTRUCTIONS;

  if (summary) {
    systemContext += `\n\nConversation Summary: ${summary}`;
  }

  if (intent) {
    systemContext += `\n\nUser Intent: ${intent}`;
  }

  if (sentiment) {
    systemContext += `\n\nCurrent Sentiment: ${sentiment}`;
  }

  const recentMessages = await getRecentMessages(conversationId, 4);

  const messages: Anthropic.MessageParam[] = [];

  if (recentMessages.length > 0) {
    let lastRole = '';

    for (const msg of recentMessages) {
      const role = msg.sender === 'user' ? 'user' : 'assistant';

      if (role === lastRole) {
        if (messages.length > 0) {
          // @ts-ignore
          messages[messages.length - 1].content += `\n\n${msg.text}`;
        }
      } else {
        messages.push({
          role: role,
          content: msg.text,
        });
      }
      lastRole = role;
    }
  }

  messages.push({ role: 'user', content: userMessage });

  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 1024,
      system: systemContext,
      messages: messages,
    });

    const responseText = response.content[0].type === 'text' ? response.content[0].text : 'I apologize, but I cannot display this response.';

    const uncertaintyPhrases = [
      "i'm not sure",
      "i don't know",
      "i'm uncertain",
      "i can't be certain",
      "i'm not certain",
    ];
    const uncertainty = uncertaintyPhrases.some(phrase =>
      responseText.toLowerCase().includes(phrase)
    );

    return {
      text: responseText,
      uncertainty,
    };
  } catch (error) {
    console.error('Anthropic API error:', error);
    throw new Error('Failed to generate response');
  }
}

export async function summarizeConversation(
  conversationId: number,
  messages: Array<{ sender: string; text: string }>
): Promise<string> {
  const messageHistory = messages
    .map(msg => `${msg.sender}: ${msg.text}`)
    .join('\n');

  const prompt = `Summarize the following conversation in less than 80 words. Focus on the main topic, user's issue, and key information discussed. Be concise and preserve important context.

Conversation:
${messageHistory}

Summary:`;

  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 200,
      system: 'You are a helpful assistant that creates concise conversation summaries.',
      messages: [{ role: 'user', content: prompt }],
    });

    return response.content[0].type === 'text' ? response.content[0].text : 'Conversation in progress.';
  } catch (error) {
    console.error('Anthropic API error during summarization:', error);
    return 'Conversation in progress.';
  }
}

export async function analyzeSentiment(text: string): Promise<string> {
  const prompt = `Analyze the sentiment of the following text. Respond with only one word: "positive", "neutral", or "negative".

Text: ${text}

Sentiment:`;

  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 10,
      system: 'You are a sentiment analyzer. Respond with only one word: positive, neutral, or negative.',
      messages: [{ role: 'user', content: prompt }],
    });

    const sentiment = response.content[0].type === 'text' ? response.content[0].text.toLowerCase().trim() : 'neutral';
    return ['positive', 'neutral', 'negative'].includes(sentiment) ? sentiment : 'neutral';
  } catch (error) {
    console.error('Anthropic API error during sentiment analysis:', error);
    return 'neutral';
  }
}

export async function extractIntent(text: string): Promise<string> {
  const prompt = `Extract the primary intent or purpose from the following user message. Respond with a brief phrase (2-5 words) describing what the user wants or needs.

User message: ${text}

Intent:`;

  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 20,
      system: 'You are an intent extraction system. Respond with a brief phrase (2-5 words) describing the user\'s primary intent or need.',
      messages: [{ role: 'user', content: prompt }],
    });

    return response.content[0].type === 'text' ? response.content[0].text.trim() : 'general inquiry';
  } catch (error) {
    console.error('Anthropic API error during intent extraction:', error);
    return 'general inquiry';
  }
}