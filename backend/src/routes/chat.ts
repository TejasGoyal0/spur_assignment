import { Router } from 'express';
import { z } from 'zod';
import { createConversation, getConversation, addMessage, getMessages } from '../db/models.js';
import { generateResponse, extractIntent } from '../services/llm.js';
import { handleMessageAdded } from '../services/context.js';
import { setIntent } from '../services/redis.js';
import {
  analyzeMessageForEscalation,
  calculateEscalationScore,
  checkAndEscalate
} from '../services/escalation.js';

const router = Router();

const sendMessageSchema = z.object({
  conversationId: z.number().optional(),
  message: z.string().min(1),
});

const getConversationSchema = z.object({
  conversationId: z.number(),
});

router.post('/conversations', async (req, res) => {
  try {
    const conversation = await createConversation();
    res.json({ conversationId: conversation.id });
  } catch (error) {
    console.error('Error creating conversation:', error);
    res.status(500).json({ error: 'Failed to create conversation' });
  }
});

router.get('/conversations/:conversationId', async (req, res) => {
  try {
    const { conversationId } = getConversationSchema.parse({
      conversationId: parseInt(req.params.conversationId, 10),
    });

    const conversation = await getConversation(conversationId);
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    const messages = await getMessages(conversationId);
    res.json({ conversation, messages });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid request', details: error.errors });
    }
    console.error('Error getting conversation:', error);
    res.status(500).json({ error: 'Failed to get conversation' });
  }
});

router.post('/messages', async (req, res) => {
  try {
    const { conversationId: providedId, message } = sendMessageSchema.parse(req.body);

    let conversationId = providedId;
    if (!conversationId) {
      const conversation = await createConversation();
      conversationId = conversation.id;
    }

    const conversation = await getConversation(conversationId);
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    if (conversation.status === 'escalated') {
      return res.status(400).json({
        error: 'Conversation has been escalated to a human agent',
        escalated: true
      });
    }

    await addMessage(conversationId, 'user', message);

    const intent = await extractIntent(message);
    await setIntent(conversationId, intent);

    await handleMessageAdded(conversationId);

    const { text: responseText, uncertainty } = await generateResponse(conversationId, message);

    const escalationFactors = await analyzeMessageForEscalation(
      conversationId,
      message,
      uncertainty
    );

    const escalationScore = await calculateEscalationScore(
      conversationId,
      message,
      escalationFactors
    );

    const escalated = await checkAndEscalate(conversationId);

    const assistantMessage = await addMessage(conversationId, 'assistant', responseText);

    await handleMessageAdded(conversationId);

    res.json({
      conversationId,
      message: assistantMessage,
      escalationScore,
      escalated,
      escalationFactors,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid request', details: error.errors });
    }
    console.error('Error sending message:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

export default router;
