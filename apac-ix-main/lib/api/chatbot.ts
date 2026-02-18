import type { ChatBotResponse } from '@/lib/types/chat/types';
import { API_BASE_URL, apiRequest } from './client';

/**
 * Chatbot API
 */
export const chatbotApi = {
  getChatHistory: async (sessionId: string): Promise<ChatBotResponse> =>
    apiRequest<ChatBotResponse>(
      `${API_BASE_URL}/api/chatbot?session_id=${encodeURIComponent(sessionId)}`,
    ),

  sendChatMessage: async (
    sessionId: string,
    message: string,
  ): Promise<ChatBotResponse> =>
    apiRequest<ChatBotResponse>(`${API_BASE_URL}/api/chatbot`, {
      method: 'POST',
      body: JSON.stringify({ session_id: sessionId, message }),
    }),
};
