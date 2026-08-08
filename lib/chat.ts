import { Redis } from "@upstash/redis";

export type ChatSession = {
  id: string;
  userId: string;
  title: string;
  createdAt: number;
  updatedAt: number;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  hasImage?: boolean;
  createdAt: number;
};

function redis() {
  return new Redis({
    url: process.env.KV_REST_API_URL!,
    token: process.env.KV_REST_API_TOKEN!,
  });
}

const sessionsKey = (userId: string) => `chat:sessions:${userId}`;
const messagesKey = (sessionId: string) => `chat:messages:${sessionId}`;

export async function getUserSessions(userId: string): Promise<ChatSession[]> {
  const data = await redis().get<ChatSession[]>(sessionsKey(userId));
  return (data ?? []).sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function createSession(userId: string): Promise<ChatSession> {
  const session: ChatSession = {
    id: crypto.randomUUID(),
    userId,
    title: "New Chat",
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  const all = await getUserSessions(userId);
  await redis().set(sessionsKey(userId), [session, ...all]);
  return session;
}

export async function updateSessionTitle(
  userId: string,
  sessionId: string,
  title: string,
): Promise<void> {
  const all = await getUserSessions(userId);
  const s = all.find((x) => x.id === sessionId);
  if (!s) return;
  s.title = title;
  s.updatedAt = Date.now();
  await redis().set(sessionsKey(userId), all);
}

export async function touchSession(
  userId: string,
  sessionId: string,
): Promise<void> {
  const all = await getUserSessions(userId);
  const s = all.find((x) => x.id === sessionId);
  if (!s) return;
  s.updatedAt = Date.now();
  all.sort((a, b) => b.updatedAt - a.updatedAt);
  await redis().set(sessionsKey(userId), all);
}

export async function deleteSession(
  userId: string,
  sessionId: string,
): Promise<void> {
  const all = await getUserSessions(userId);
  await Promise.all([
    redis().set(
      sessionsKey(userId),
      all.filter((s) => s.id !== sessionId),
    ),
    redis().del(messagesKey(sessionId)),
  ]);
}

export async function getMessages(sessionId: string): Promise<ChatMessage[]> {
  const data = await redis().get<ChatMessage[]>(messagesKey(sessionId));
  return data ?? [];
}

export async function appendMessage(
  sessionId: string,
  msg: Omit<ChatMessage, "id" | "createdAt">,
): Promise<ChatMessage> {
  const message: ChatMessage = {
    ...msg,
    id: crypto.randomUUID(),
    createdAt: Date.now(),
  };
  const all = await getMessages(sessionId);
  await redis().set(messagesKey(sessionId), [...all, message]);
  return message;
}
