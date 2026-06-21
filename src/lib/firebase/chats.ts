import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  increment,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { getAgentOrDefault, isAgentId } from "@/lib/agents";
import { getFirebaseDb, parseFirestoreDate } from "@/lib/firebase/config";
import type { AgentId } from "@/lib/agents";
import type { ChatMessage, ChatSession } from "@/lib/types/app";

function chatSessionsRef(uid: string) {
  return collection(getFirebaseDb(), "users", uid, "chatSessions");
}

function messagesRef(uid: string, sessionId: string) {
  return collection(
    getFirebaseDb(),
    "users",
    uid,
    "chatSessions",
    sessionId,
    "messages",
  );
}

function toChatSession(id: string, data: Record<string, unknown>): ChatSession | null {
  const agentId =
    typeof data.agentId === "string" && isAgentId(data.agentId)
      ? data.agentId
      : null;

  if (!agentId) {
    return null;
  }

  return {
    id,
    agentId,
    title: typeof data.title === "string" ? data.title : undefined,
    lastMessagePreview:
      typeof data.lastMessagePreview === "string"
        ? data.lastMessagePreview
        : undefined,
    messageCount:
      typeof data.messageCount === "number" ? data.messageCount : undefined,
    createdAt: parseFirestoreDate(data.createdAt),
    updatedAt: parseFirestoreDate(data.updatedAt),
  };
}

function toChatMessage(
  sessionId: string,
  id: string,
  data: Record<string, unknown>,
): ChatMessage | null {
  const role = data.role === "user" || data.role === "assistant" ? data.role : null;
  const agentId =
    typeof data.agentId === "string" && isAgentId(data.agentId)
      ? data.agentId
      : null;

  if (!role || typeof data.content !== "string" || !agentId) {
    return null;
  }

  return {
    id,
    sessionId,
    role,
    content: data.content,
    agentId,
    createdAt: parseFirestoreDate(data.createdAt),
  };
}

export async function listChatSessions(uid: string): Promise<ChatSession[]> {
  const snap = await getDocs(
    query(chatSessionsRef(uid), orderBy("updatedAt", "desc")),
  );

  return snap.docs
    .map((docSnap) => toChatSession(docSnap.id, docSnap.data()))
    .filter((session): session is ChatSession => session !== null);
}

export async function getChatSession(
  uid: string,
  sessionId: string,
): Promise<ChatSession | null> {
  const snap = await getDoc(doc(chatSessionsRef(uid), sessionId));
  if (!snap.exists()) {
    return null;
  }

  return toChatSession(snap.id, snap.data());
}

export async function createChatSession(
  uid: string,
  agentId: AgentId,
  title?: string,
): Promise<string> {
  const agent = getAgentOrDefault(agentId);
  const ref = await addDoc(chatSessionsRef(uid), {
    agentId: agent.id,
    title: title?.trim() || agent.name,
    lastMessagePreview: "",
    messageCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return ref.id;
}

export async function listChatMessages(
  uid: string,
  sessionId: string,
  max = 100,
): Promise<ChatMessage[]> {
  const snap = await getDocs(
    query(messagesRef(uid, sessionId), orderBy("createdAt", "asc"), limit(max)),
  );

  return snap.docs
    .map((docSnap) => toChatMessage(sessionId, docSnap.id, docSnap.data()))
    .filter((message): message is ChatMessage => message !== null);
}

export async function appendChatMessage(
  uid: string,
  sessionId: string,
  message: Pick<ChatMessage, "role" | "content" | "agentId">,
): Promise<string> {
  const batch = writeBatch(getFirebaseDb());
  const messageRef = doc(messagesRef(uid, sessionId));
  const sessionRef = doc(chatSessionsRef(uid), sessionId);

  batch.set(messageRef, {
    role: message.role,
    content: message.content.trim(),
    agentId: message.agentId,
    createdAt: serverTimestamp(),
  });

  batch.update(sessionRef, {
    lastMessagePreview: message.content.trim().slice(0, 120),
    messageCount: increment(1),
    updatedAt: serverTimestamp(),
  });

  await batch.commit();
  return messageRef.id;
}

export async function saveOrchestrationState(
  uid: string,
  sessionId: string,
  orchestrationState: Record<string, unknown>,
): Promise<void> {
  await updateDoc(doc(chatSessionsRef(uid), sessionId), {
    orchestrationState,
    updatedAt: serverTimestamp(),
  });
}

export async function loadOrchestrationState(
  uid: string,
  sessionId: string,
): Promise<Record<string, unknown> | null> {
  const snap = await getDoc(doc(chatSessionsRef(uid), sessionId));
  if (!snap.exists()) {
    return null;
  }

  const value = snap.data().orchestrationState;
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : null;
}

export async function updateChatSessionTitle(
  uid: string,
  sessionId: string,
  title: string,
): Promise<void> {
  await updateDoc(doc(chatSessionsRef(uid), sessionId), {
    title: title.trim(),
    updatedAt: serverTimestamp(),
  });
}
