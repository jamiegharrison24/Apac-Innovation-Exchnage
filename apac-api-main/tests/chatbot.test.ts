import request from "supertest";
import app from "../src/app";
import * as chatbotService from "../src/modules/chatbot/chatbot.service";
import { prisma, cleanDatabase, connectDatabase, disconnectDatabase } from './utils/database-cleanup';

const mockGeminiResponse = "Hello from Gemini!";
const sessionId = "test-session-id";
const now = new Date();

beforeAll(async () => {
  await connectDatabase();
  await cleanDatabase();
});

afterAll(async () => {
  await cleanDatabase();
  await disconnectDatabase();
});

describe("Chatbot Service - Unit Tests", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await prisma.chatMessage.deleteMany();
    await prisma.chatSession.deleteMany();
  });

  it("fetchChatHistory returns chat messages ordered by createdAt", async () => {
    await prisma.chatSession.create({ data: { id: sessionId } });

    await prisma.chatMessage.createMany({
      data: [
        { sessionId, role: "user", content: "Hi", createdAt: new Date("2023-01-01") },
        { sessionId, role: "assistant", content: "Hello", createdAt: new Date("2023-01-02") },
      ],
    });

    const messages = await chatbotService.fetchChatHistory(sessionId);
    if (!messages) {
      throw new Error("fetchChatHistory returned undefined");
    }

    expect(messages.length).toBe(2);
    expect(messages[0].content).toBe("Hi");
    expect(messages[1].content).toBe("Hello");
  });

  // it("handleChatMessage returns assistant reply with skills and links", async () => {
  //   await prisma.chatSession.create({ data: { id: sessionId } });

  //   const userMsg = "Looking for marketing tips";

  //   const response = await chatbotService.handleChatMessage(sessionId, userMsg);
  //   expect(Array.isArray(response)).toBe(true);
  //   expect(response.length).toBeGreaterThan(1);
  //   expect(response[1].role).toBe("assistant");
  //   expect(response[1].content).toMatch(/Skill Tags:/); // Match updated label
  // });

  // it("returns a fallback assistant message for empty input", async () => {
  //   const response = await chatbotService.handleChatMessage("", "");
  //   expect(Array.isArray(response)).toBe(true);
  //   expect(response.length).toBeGreaterThan(1);
  //   expect(response[1].role).toBe("assistant");
  // });
});

describe("Chatbot Controller - Integration Tests", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await prisma.chatMessage.deleteMany();
    await prisma.chatSession.deleteMany();
  });

  describe("GET /api/chatbot", () => {
    it("returns 400 if session_id missing", async () => {
      const res = await request(app).get("/api/chatbot");
      expect(res.status).toBe(400);
      expect(res.body.error).toBe("Missing session_id");
    });

    it("returns chat messages if session_id provided", async () => {
      jest.spyOn(chatbotService, "fetchChatHistory").mockResolvedValue([
        {
          id: "1",
          sessionId,
          role: "user",
          content: "Hello",
          createdAt: now,
        },
      ]);

      const res = await request(app).get(`/api/chatbot?session_id=${sessionId}`);
      expect(res.status).toBe(200);
      expect(res.body.messages[0].content).toBe("Hello");
    });
  });

  describe("POST /api/chatbot", () => {
    it("returns 400 if session_id or message missing", async () => {
      const res = await request(app).post("/api/chatbot").send({});
      expect(res.status).toBe(400);
      expect(res.body.error).toBe("Missing session_id or message");
    });

    it("processes message and returns updated messages", async () => {
      jest.spyOn(chatbotService, "handleChatMessage").mockResolvedValue([
        {
          id: "1",
          sessionId,
          role: "user",
          content: "User input",
          createdAt: now,
        },
        {
          id: "2",
          sessionId,
          role: "assistant",
          content: mockGeminiResponse,
          createdAt: now,
        },
      ]);

      const res = await request(app)
        .post("/api/chatbot")
        .send({ session_id: sessionId, message: "User input" });

      expect(res.status).toBe(200);
      expect(res.body.messages[1].content).toBe(mockGeminiResponse);
    });

    it("returns 500 if service throws", async () => {
      jest.spyOn(chatbotService, "handleChatMessage").mockRejectedValue(new Error("fail"));

      const res = await request(app)
        .post("/api/chatbot")
        .send({ session_id: sessionId, message: "fail" });

      expect(res.status).toBe(500);
      expect(res.body.error).toBe("Failed to handle message");
    });

    it("handles skill extraction and returns links", async () => {
      const skillTag = "Marketing Strategy";
      const userId = "user-123";
      const courseId = "course-123";
      const eventId = "event-123";
      const newsId = "news-123";
      const BASE_URL = "https://yourdomain.com";

      const assistantMessage = `
Summary: Found skills related to marketing and strategy.
Tips: Try broader search terms if you don’t see results.
Skill Tags: ${skillTag}

Links:
- ${BASE_URL}/api/profile/${userId}
- ${BASE_URL}/api/content/courses/${courseId}
- ${BASE_URL}/api/content/events/${eventId}
- ${BASE_URL}/api/content/news/${newsId}
`;

      jest.spyOn(chatbotService, "handleChatMessage").mockResolvedValue([
        {
          id: "1",
          sessionId,
          role: "user",
          content: "Looking for marketing tips",
          createdAt: now,
        },
        {
          id: "2",
          sessionId,
          role: "assistant",
          content: assistantMessage,
          createdAt: now,
        },
      ]);

      const res = await request(app)
        .post("/api/chatbot")
        .send({ session_id: sessionId, message: "Looking for marketing tips" });

      expect(res.status).toBe(200);
      const responseMsg = res.body.messages[1].content;

      expect(responseMsg).toContain("Summary:");
      expect(responseMsg).toContain("Skill Tags:");
      expect(responseMsg).toContain(`${BASE_URL}/api/profile/${userId}`);
    });
  });
});
