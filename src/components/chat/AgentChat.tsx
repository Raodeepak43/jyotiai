"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/Avatar";
import { getAgentOrDefault } from "@/lib/agents";
import { buildChartContext } from "@/lib/ai/chart-context";
import { sendReading } from "@/lib/client/api";
import {
  appendChatMessage,
  createChatSession,
  loadOrchestrationState,
  saveOrchestrationState,
} from "@/lib/firebase/chats";
import { createInitialState } from "@/orchestrator";
import type { OrchestrationState } from "@/orchestrator";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useAuth } from "@/providers/AuthProvider";
import type { AgentId } from "@/lib/agents";
import type { ChatMessage } from "@/lib/types/app";

type AgentChatProps = {
  agentId: AgentId;
  initialMessage?: string;
};

function parseOrchestrationState(
  value: Record<string, unknown> | null,
  agentId: AgentId,
): OrchestrationState {
  if (!value || typeof value !== "object") {
    return createInitialState(agentId);
  }

  return value as unknown as OrchestrationState;
}

export function AgentChat({ agentId, initialMessage }: AgentChatProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { profile } = useUserProfile();
  const agent = getAgentOrDefault(agentId);
  const [sessionId, setSessionId] = useState<string>();
  const [orchestrationState, setOrchestrationState] = useState<OrchestrationState>(
    () => createInitialState(agentId),
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isBooting, setIsBooting] = useState(true);
  const [error, setError] = useState<string>();
  const bottomRef = useRef<HTMLDivElement>(null);
  const bootedRef = useRef(false);
  const initialSentRef = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = useCallback(
    async (text: string, existingSessionId?: string) => {
      if (!user || !text.trim()) return;

      const activeSession = existingSessionId ?? sessionId;
      if (!activeSession) return;

      setIsSending(true);
      setError(undefined);

      const trimmed = text.trim();
      const history = messages
        .filter((message) => message.id !== "greeting")
        .map((message) => ({
          role: message.role,
          content: message.content,
        }));

      const userMessage: ChatMessage = {
        id: `local-${Date.now()}`,
        sessionId: activeSession,
        role: "user",
        content: trimmed,
        agentId,
      };

      setMessages((current) => [...current, userMessage]);
      setInput("");

      try {
        await appendChatMessage(user.uid, activeSession, {
          role: "user",
          content: trimmed,
          agentId,
        });

        const response = await sendReading(user, {
          agentId,
          sessionId: activeSession,
          message: trimmed,
          chartContext: buildChartContext(profile ?? undefined),
          language: profile?.language ?? "en",
          userName: profile?.name,
          history,
          orchestrationState,
        });

        if (response.orchestrationState) {
          setOrchestrationState(response.orchestrationState);
          await saveOrchestrationState(
            user.uid,
            activeSession,
            response.orchestrationState as unknown as Record<string, unknown>,
          );
        }

        const assistantMessage: ChatMessage = {
          id: `local-${Date.now()}-a`,
          sessionId: activeSession,
          role: "assistant",
          content: response.reply,
          agentId,
        };

        setMessages((current) => [...current, assistantMessage]);
        await appendChatMessage(user.uid, activeSession, {
          role: "assistant",
          content: response.reply,
          agentId,
        });
      } catch (sendError) {
        const message =
          sendError instanceof Error ? sendError.message : "Send failed.";
        setError(message);
      } finally {
        setIsSending(false);
      }
    },
    [agentId, messages, orchestrationState, profile, router, sessionId, user],
  );

  useEffect(() => {
    if (!user || bootedRef.current) return;
    bootedRef.current = true;

    const greeting: ChatMessage = {
      id: "greeting",
      sessionId: "pending",
      role: "assistant",
      content: `Namaste, I'm ${agent.name}. What's brought you here today?`,
      agentId,
    };
    setMessages([greeting]);

    async function boot() {
      try {
        const id = await createChatSession(user!.uid, agentId);
        setSessionId(id);
        setMessages((current) =>
          current.map((message) =>
            message.id === "greeting" ? { ...message, sessionId: id } : message,
          ),
        );

        const saved = await loadOrchestrationState(user!.uid, id);
        setOrchestrationState(parseOrchestrationState(saved, agentId));

        await appendChatMessage(user!.uid, id, {
          role: "assistant",
          content: greeting.content,
          agentId,
        });

        if (initialMessage?.trim() && !initialSentRef.current) {
          initialSentRef.current = true;
          await handleSend(initialMessage.trim(), id);
        }
      } catch (bootError) {
        setError(
          bootError instanceof Error ? bootError.message : "Could not start chat.",
        );
      } finally {
        setIsBooting(false);
      }
    }

    void boot();
  }, [agent.name, agentId, handleSend, initialMessage, user]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    await handleSend(input);
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-ink px-4 pb-[18px] pt-[15px] text-cream">
      <div className="mb-4 flex items-center gap-2.5">
        <button type="button" onClick={() => router.back()} className="text-muted">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <Avatar label={agent.initials} className="h-7 w-7 text-[11px]" />
        <div>
          <p className="text-[13px] font-semibold">{agent.name}</p>
          <p className="text-[10px] text-muted">{agent.specialty}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col overflow-y-auto">
        {isBooting && messages.length === 0 && (
          <p className="text-center text-xs text-muted">Starting chat…</p>
        )}
        {messages.map((message) => (
          <div
            key={message.id}
            className={[
              "mb-1.5 max-w-[82%] rounded-[11px] border px-[11px] py-2 text-[11px] leading-relaxed",
              message.role === "user"
                ? "self-end border-accent-dim bg-accent-soft text-cream"
                : "self-start border-line bg-card text-cream",
            ].join(" ")}
          >
            {message.content}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {error && <p className="mt-2 text-xs text-danger">{error}</p>}

      <form
        onSubmit={onSubmit}
        className="mt-2 flex items-center gap-2 rounded-card border border-line bg-card px-2.5 py-2"
      >
        <Link
          href={`/consult/${agentId}/voice`}
          className="shrink-0 text-muted"
          aria-label="Voice mode"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden
          >
            <rect x="9" y="2" width="6" height="12" rx="3" />
            <path d="M5 10a7 7 0 0014 0M12 19v3" />
          </svg>
        </Link>
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Type your question…"
          className="flex-1 bg-transparent text-[11px] text-cream outline-none placeholder:text-muted"
          disabled={isSending || isBooting || !sessionId}
        />
        <button
          type="submit"
          disabled={isSending || isBooting || !input.trim() || !sessionId}
          className="text-gold disabled:opacity-40"
          aria-label="Send"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </form>
    </div>
  );
}
