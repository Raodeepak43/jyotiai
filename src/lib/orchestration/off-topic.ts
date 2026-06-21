import type { AgentId } from "@/lib/agents";
import {
  evaluateAgentBoundary,
  isConversationMeta,
} from "@/lib/intent/router";

const REFUSALS: Record<AgentId, string[]> = {
  meera: [
    "🙏 That one's not really about the heart. Tell me what's been on your mind in love lately.",
    "🙏 Come back to what you're feeling — what's weighing on you right now?",
    "🙏 Let's talk about your love life. What's on your mind?",
  ],
  raghav: [
    "🙏 Let's talk about home and parivar. What's the situation in your marriage or family?",
    "🙏 Tell me what's happening with shaadi or family — I'm listening.",
    "🙏 What's the concern at home that brought you today?",
  ],
  vikram: [
    "🙏 Let's talk about your career or dhan. What's happening at work or with money?",
    "🙏 Tell me what's weighing on you professionally — I'm listening.",
    "🙏 What would you like to understand about work, business, or finances?",
  ],
  kaal: [
    "🙏 Tell me what you're trying to plan — I'll look at the timing with you.",
    "🙏 What window are you asking about — marriage, travel, business, or something else?",
    "🙏 What event do you want to time? Tell me a little more.",
  ],
  jyoti: [
    "🙏 Let's come back to your life — love, work, family, or what you're feeling.",
    "🙏 What's really on your heart today?",
    "🙏 Tell me what you're going through — I'm here with you.",
  ],
};

export function isOffTopicMessage(message: string, agentId: AgentId): boolean {
  if (isConversationMeta(message)) {
    return false;
  }

  return !evaluateAgentBoundary(message, agentId).allowed;
}

export function getRotatingRefusal(agentId: AgentId, index: number): string {
  const pool = REFUSALS[agentId];
  return pool[index % pool.length] ?? pool[0];
}
