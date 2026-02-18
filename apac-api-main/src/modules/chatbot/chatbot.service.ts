import prisma from '../../prisma/client';
import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  ChatMessage,
  // User,
  // Course,
  Event,
  News,
  Skill,
} from "../../types/chat";
import { FRONTEND_BASE_URL } from '../../config/config';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-lite" });

export async function fetchChatHistory(sessionId: string): Promise<ChatMessage[]> {
  return prisma.chatMessage.findMany({
    where: { sessionId },
    orderBy: { createdAt: "asc" },
  });
}

async function getSkillMatches(userInput: string): Promise<{
  summary: string;
  skillTags: string[];
}> {
  const skills: Skill[] = await prisma.skill.findMany({
    select: { id: true, name: true },
  });
  const skillNames: string[] = skills.map((skill: Skill) => skill.name);

  const prompt = `Given the user's query, identify relevant skill tags strictly from this list:\
  "${skillNames.join(", ")}". End of skill tags.

Query: "${userInput}"

Return your answer in the following exact format:

Summary: <short summary of general tips, speaking to the user>
Skills: <comma-separated list of sought-out skill tags identified from Query. Return None if no skill tag matches>`;

  const chat = model.startChat({ history: [] });
  const geminiRes = await chat.sendMessage(prompt);
  const text = geminiRes.response.text();

  const summaryMatch = text.match(/Summary:(.*?)Skills:/s);
  const skillsMatch = text.match(/Skills:(.*)/s);

  return {
    summary: summaryMatch?.[1].trim() || "",
    skillTags: skillsMatch?.[1]
      .split(",")
      .map((s: string) => s.trim())
      .filter(Boolean) || [],
  };
}

async function findRelevantContent(skillTags: string[]): Promise<{
  users: { name: string; url: string }[];
  // courses: { title: string; url: string }[];
  events: { title: string; url: string }[];
  news: { title: string; url: string }[];
}> {
  const skills: Skill[] = await prisma.skill.findMany({
    where: { name: { in: skillTags } },
  });
  const skillIds = skills.map((s: Skill) => s.id);

  // const [users, courses, events, news] = await Promise.all([
  const [users, events, news] = await Promise.all([
    prisma.user.findMany({
      where: {
        skills: {
          some: {
            skillId: { in: skillIds },
            type: "known", 
          },
        },
      },
      take: 4,
    }),
    // prisma.course.findMany({
    //   where: { skills: { some: { skillId: { in: skillIds } } } },
    //   take: 4,
    // }),
    prisma.event.findMany({
      where: { skills: { some: { skillId: { in: skillIds } } } },
      take: 4,
    }),
    prisma.newsArticle.findMany({
      where: { skills: { some: { skillId: { in: skillIds } } } },
      take: 4,
    }),
  ]);

  return {
    users: users.map((u) => ({
      name: `${u.firstName ?? ''} ${u.lastName ?? ''}`,
      url: `${FRONTEND_BASE_URL}/profile/${u.id}`,
    })),
    events: events.map((e: Event) => ({
      title: e.title,
      url: `${FRONTEND_BASE_URL}/content-hub/events/${e.id}`,
    })),
    news: news.map((n: News) => ({
      title: n.title,
      url: `${FRONTEND_BASE_URL}/content-hub/news/${n.id}`,
    })),
  };
}

function formatLinks(items: { name?: string; title?: string; url: string }[]): string {
  return items.map(i => `- [${i.name || i.title}](${i.url})`).join("\n");
}

export async function handleChatMessage(
  sessionId: string,
  userInput: string,
  _authHeader?: string
): Promise<ChatMessage[]> {
  await prisma.chatSession.upsert({
    where: { id: sessionId },
    create: { id: sessionId },
    update: {},
  });

  await prisma.chatMessage.create({
    data: {
      sessionId,
      role: "user",
      content: userInput,
    },
  });

  const chatHistory = await fetchChatHistory(sessionId);

  // Format history for AI model (not changed)
  chatHistory.map((msg: ChatMessage) => ({
    role: msg.role === "user" ? "user" : "model",
    parts: [{ text: msg.content }],
  }));

  const skillInfo = await getSkillMatches(userInput);
  const links = await findRelevantContent(skillInfo.skillTags);

  const responseText = `Summary: ${skillInfo.summary}

Relevant Skill Tags: ${skillInfo.skillTags.join(", ")}

Related Profiles:
${formatLinks(links.users)}


Related Events:
${formatLinks(links.events)}

Related News:
${formatLinks(links.news)}`;

  await prisma.chatMessage.create({
    data: {
      sessionId,
      role: "assistant",
      content: responseText,
    },
  });

  return fetchChatHistory(sessionId);
}
