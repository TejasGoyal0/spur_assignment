export interface Message {
  id: number;
  conversation_id: number;
  sender: 'user' | 'assistant' | 'human';
  text: string;
  created_at: string;
}

export interface Conversation {
  id: number;
  created_at: string;
  status: 'active' | 'escalated' | 'closed';
}

export interface SendMessageResponse {
  conversationId: number;
  message: Message;
  escalationScore: number;
  escalated: boolean;
  escalationFactors: {
    negativeSentiment: boolean;
    repeatedIssue: boolean;
    humanRequest: boolean;
    llmUncertainty: boolean;
  };
}
