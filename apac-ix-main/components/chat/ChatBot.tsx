// components/chat/ChatBot.tsx
import { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { cn } from '@/lib/utils/ui';
import { Message, ChatBotProps, ChatBotMessage } from '@/lib/types/chat/types';
import { chatbotApi as chatBotAPI } from '@/lib/api';
import { ChatMessage } from './ChatMessage';
import { ChatTypingIndicator } from './ChatTypingIndicator';
import InteractiveAvatar from '../HeyGen/InteractiveAvatar';
import { ChatInput } from './ChatInput';
import { ChatSuggestions } from './ChatSuggestions';
import Toggle from '../ui/Toggle';

export function ChatBot({
  className,
  welcomeMessage = `Hello! I'm your assistant...`,
  suppressInitialTyping = false,
}: ChatBotProps) {
  // State management
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string>('');
  const [messageTimestamps, setMessageTimestamps] = useState<number[]>([]);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [isAvatarVisible, setIsAvatarVisible] = useState(false);
  const [isChatBotVisible, setIsChatBotVisible] = useState(true);

  // Refs
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Rate limiting constants
  const RATE_LIMIT = {
    TIME_WINDOW: 60000, // 1 minute in milliseconds
    MAX_MESSAGES: 10, // Max 10 messages per minute
  };

  // Initialize session ID on component mount
  useEffect(() => {
    // First check localStorage
    const storedSessionId = localStorage.getItem('chatbot_session_id');
    if (storedSessionId) {
      setSessionId(storedSessionId);
    } else {
      // If no stored ID, generate a new one
      const newSessionId = uuidv4();
      setSessionId(newSessionId);
      localStorage.setItem('chatbot_session_id', newSessionId);
    }

    // Mark initial load as complete after a short delay
    setTimeout(() => {
      setIsInitialLoad(false);
    }, 500);
  }, []);

  // Initialize with welcome message and fetch history if session exists
  useEffect(() => {
    if (sessionId) {
      // Fetch chat history
      void fetchChatHistory();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  // Add welcome message if no messages exist
  useEffect(() => {
    if (messages.length === 0 && sessionId && !isInitialLoad) {
      // Check if there's already history
      const storedSession = localStorage.getItem(`chat_history_${sessionId}`);
      if (storedSession) {
        const parsed = JSON.parse(storedSession) as unknown[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          // use parsed
        }
        return;
      }

      // Only show typing if not suppressed
      if (!suppressInitialTyping) {
        setIsTyping(true);
      }

      // Show welcome message after a delay to simulate typing
      const timer = setTimeout(() => {
        const welcomeMsg: Message = {
          id: `welcome-${Date.now()}`,
          content: welcomeMessage,
          role: 'assistant',
          status: 'sent',
          timestamp: new Date(),
          retryCount: 0,
        };

        setMessages([welcomeMsg]);
        setIsTyping(false);
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [
    messages.length,
    sessionId,
    welcomeMessage,
    suppressInitialTyping,
    isInitialLoad,
  ]);

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const scrollToBottom = () => {
    const container = chatContainerRef.current;
    if (!container) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: 'smooth',
    });
  };

  // Fetch chat history from API
  const fetchChatHistory = async () => {
    if (!sessionId) return;

    try {
      const response = await chatBotAPI.getChatHistory(sessionId);

      if (response && response.messages && response.messages.length > 0) {
        // Convert API response to our Message format
        const formattedMessages = response.messages.map(
          (msg: ChatBotMessage): Message => ({
            id:
              msg.id ||
              `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            content: msg.content,
            role: msg.role,
            status: 'sent',
            timestamp: new Date(msg.createdAt || Date.now()),
            retryCount: 0,
          }),
        );

        setMessages(formattedMessages);
      }
    } catch (err) {
      console.error('Error fetching chat history:', err);
    }
  };
  // TODO: use Zod for validations later
  // Sanitize user input
  const sanitizeInput = (text: string): string => {
    // Remove any potentially harmful HTML/script tags
    const sanitized = text.replace(/<[^>]*>?/gm, '');
    // Trim whitespace
    return sanitized.trim();
  };

  const handleSubmit = async (inputText: string): Promise<string> => {
    const trimmedInput = sanitizeInput(inputText);

    // Validate input
    if (!trimmedInput) return 'No context found';
    if (trimmedInput.length < 2) {
      setError('Message is too short');
      return 'No context found';
    }
    if (trimmedInput.length > 500) {
      setError('Message cannot exceed 500 characters');
      return 'No context found';
    }
    if (
      trimmedInput === trimmedInput.toUpperCase() &&
      trimmedInput.length > 10
    ) {
      setError("Please don't use all capital letters");
      return 'No context found';
    }

    const lastUserMessage = [...messages]
      .reverse()
      .find((msg) => msg.role === 'user')?.content;

    if (trimmedInput === lastUserMessage) {
      setError("Please don't send the same message twice in a row");
      return 'No context found';
    }

    const now = Date.now();
    const recentMessages = messageTimestamps.filter(
      (timestamp) => now - timestamp < RATE_LIMIT.TIME_WINDOW,
    );

    if (recentMessages.length >= RATE_LIMIT.MAX_MESSAGES) {
      setError(
        `You can only send ${RATE_LIMIT.MAX_MESSAGES} messages per minute`,
      );
      return 'No context found';
    }

    setMessageTimestamps((prev) => [...prev, now]);
    setError(null);

    const userMessage: Message = {
      id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      content: trimmedInput,
      role: 'user',
      status: 'sending',
      timestamp: new Date(),
      retryCount: 0,
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);

    try {
      const response = await chatBotAPI.sendChatMessage(
        sessionId,
        trimmedInput,
      );

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === userMessage.id ? { ...msg, status: 'sent' } : msg,
        ),
      );

      if (response && response.messages) {
        const formattedMessages = response.messages.map(
          (msg: ChatBotMessage): Message => ({
            id:
              msg.id ||
              `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            content: msg.content,
            role: msg.role,
            status: 'sent',
            timestamp: new Date(msg.createdAt || Date.now()),
            retryCount: 0,
          }),
        );

        setMessages(formattedMessages);
        setIsTyping(false);

        const last = formattedMessages.at(-1);
        return last?.content || 'No context found';
      } else {
        setIsTyping(false);
        return 'No context found';
      }
    } catch (err) {
      console.error('Error sending message:', err);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === userMessage.id ? { ...msg, status: 'error' } : msg,
        ),
      );
      setError('Failed to send message. Please try again.');
      setIsTyping(false);
      return 'No context found';
    }
  };

  const handleRetry = async (messageId: string) => {
    const message = messages.find((msg) => msg.id === messageId);
    if (!message) return;

    // Check retry count
    const retryCount = message.retryCount || 0;
    if (retryCount >= 3) {
      setError(
        'Maximum retry attempts reached. Please try again with a new message.',
      );
      return;
    }

    // Update message status to sending
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId
          ? {
              ...msg,
              status: 'sending',
              retryCount: (msg.retryCount || 0) + 1,
            }
          : msg,
      ),
    );

    setIsTyping(true);

    try {
      // Clear the error message from the *previous* failure.
      setError(null);

      // Retry sending the message
      const response = await chatBotAPI.sendChatMessage(
        sessionId,
        message.content,
      );

      // Update message status to sent
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId ? { ...msg, status: 'sent' } : msg,
        ),
      );

      // Parse the response and update messages
      if (response && response.messages) {
        const formattedMessages = response.messages.map(
          (msg: ChatBotMessage): Message => ({
            id:
              msg.id ||
              `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            content: msg.content,
            role: msg.role,
            status: 'sent',
            timestamp: new Date(msg.createdAt || Date.now()),
            retryCount: 0,
          }),
        );

        setTimeout(() => {
          setMessages(formattedMessages);
          setIsTyping(false);
        }, 500);
      } else {
        setIsTyping(false);
      }
    } catch (err) {
      console.error('Error retrying message:', err);

      // Update message status to error
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId ? { ...msg, status: 'error' } : msg,
        ),
      );

      setError('Failed to resend message. Please try again.');
      setIsTyping(false);
    }
  };

  const handleSuggestionClick = async (suggestion: string) => {
    await handleSubmit(suggestion);
  };

  // Clear chat function
  const clearChat = () => {
    // Generate new session ID
    const newSessionId = uuidv4();
    setSessionId(newSessionId);
    localStorage.setItem('chatbot_session_id', newSessionId);

    // Clear messages
    setMessages([]);

    // Show typing indicator
    setIsTyping(true);

    // Add welcome message after a short delay
    setTimeout(() => {
      const welcomeMsg: Message = {
        id: `welcome-${Date.now()}`,
        content: welcomeMessage,
        role: 'assistant',
        status: 'sent',
        timestamp: new Date(),
        retryCount: 0,
      };

      setMessages([welcomeMsg]);
      setIsTyping(false);
    }, 1000);
  };

  return (
    <div className={cn('flex flex-col bg-white', className)}>
      <div
        id='ai-assistant-toggles'
        className='flex flex-row items-center justify-center space-x-6 rounded-md border border-gray-200 bg-white p-4'
      >
        <Toggle
          enabled={isAvatarVisible}
          onToggle={() => setIsAvatarVisible(!isAvatarVisible)}
          label='Toggle Avatar Visibility:'
        />
        <Toggle
          enabled={isChatBotVisible}
          onToggle={() => setIsChatBotVisible(!isChatBotVisible)}
          label='Toggle ChatBot Visibility:'
        />
      </div>
      <div className={isAvatarVisible ? 'flex-1' : 'hidden'}>
        <InteractiveAvatar />
      </div>

      <div className={isChatBotVisible ? 'flex-1' : 'hidden'}>
        <div
          className='h-[400px] space-y-4 overflow-y-auto bg-gray-50 p-5'
          ref={chatContainerRef}
        >
          <AnimatePresence>
            {messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                onRetry={(messageId: string) => void handleRetry(messageId)}
              />
            ))}
          </AnimatePresence>

          {/* Typing indicator */}
          {isTyping && !suppressInitialTyping && <ChatTypingIndicator />}

          <div ref={messagesEndRef} />
        </div>

        {/* Error message with improved styling */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className='flex items-center border-t bg-red-50 px-4 py-3 text-sm text-red-600'
            >
              <AlertCircle className='mr-2 size-4' />
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input area with improved styling */}
        <ChatInput
          isDisabled={isTyping}
          onSendMessage={(input) => {
            void handleSubmit(input);
          }}
        />

        {/* Suggestion chips with improved styling */}
        <div className='border-t border-gray-100 bg-gray-50 px-4 pb-2 pt-1'>
          <ChatSuggestions
            onSuggestionClick={(suggestion) => {
              void handleSuggestionClick(suggestion);
            }}
          />
        </div>

        {/* Clear chat button with improved styling */}
        <div className='bg-gray-50 px-4 pb-4 pt-1'>
          <button
            onClick={() => void clearChat()}
            className='w-full text-xs text-gray-500 transition-colors hover:text-purple-700'
          >
            Clear Chat
          </button>
        </div>
      </div>
    </div>
  );
}
