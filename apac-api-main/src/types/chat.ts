// types/chat.ts

export type ChatMessage = {
  id: string;
  sessionId: string;
  role: "user" | "assistant";
  content: string;
  createdAt: Date;
};

export type User = {
  id: string;
  firstName: string;
  lastName: string;
};

export type Course = {
  id: string;
  title: string;
};

export type Event = {
  id: string;
  title: string;
};

export type News = {
  id: string;
  title: string;
};

export type Skill = {
  id: string;
  name: string;
};