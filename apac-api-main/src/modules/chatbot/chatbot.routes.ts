import express from "express";
import { getChatHistory, postChatMessage } from "./chatbot.controller";

const router = express.Router();

router.get("/", getChatHistory);
router.post("/", postChatMessage);

export default router;