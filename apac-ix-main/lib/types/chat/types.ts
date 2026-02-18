// lib/chat/types.ts
export interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  status: 'sending' | 'sent' | 'error';
  timestamp: Date;
  retryCount: number;
}

export interface ChatBotProps {
  className?: string;
  welcomeMessage?: string;
  suppressInitialTyping?: boolean;
}

export interface SuggestionChipProps {
  text: string;
  onClick: () => void;
}

export type MessageRole = 'user' | 'assistant';

export interface ChatBotSession {
  id: string;
}

export interface ChatBotMessage {
  id: string;
  sessionId: string;
  role: MessageRole;
  content: string;
  createdAt: Date;
  // Optional: include `session` if you're including relation data
  session?: ChatBotSession;
}

export interface ChatBotResponse {
  messages: ChatBotMessage[];
}
