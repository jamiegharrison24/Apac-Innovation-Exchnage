import { Request, Response } from "express";
import { fetchChatHistory, handleChatMessage } from "./chatbot.service";

export const getChatHistory = async (req: Request, res: Response): Promise<void> => {
  const sessionId = req.query.session_id as string;
  if (!sessionId) res.status(400).json({ error: "Missing session_id" });

  try {
    const messages = await fetchChatHistory(sessionId);
    res.json({ messages });
  } catch (_error) {
    res.status(500).json({ error: "Failed to fetch history" });
  }
};

export const postChatMessage = async (req: Request, res: Response): Promise<void> => {
  const { session_id, message } = req.body;
  const authHeader = req.headers.authorization;

  if (!session_id || !message) {
    res.status(400).json({ error: "Missing session_id or message" });
  }

  try {
    const messages = await handleChatMessage(session_id, message, authHeader);
    res.json({ messages });
  } catch (_error) {
    res.status(500).json({ error: "Failed to handle message" });
  }
};
