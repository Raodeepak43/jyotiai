/** Strip markdown, tighten length, and cap sentence count for chat bubbles. */
export function formatChatReply(text: string, maxSentences = 4): string {
  let reply = text
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/_([^_]+)_/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^---+$/gm, "")
    .replace(/^\s*[-*•]\s+/gm, "")
    .replace(/^\s*\d+\.\s+/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  reply = reply.replace(/\n\n+/g, " ").replace(/\s+/g, " ").trim();

  const sentences =
    reply.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g)?.map((part) => part.trim()) ??
    [reply];

  return sentences.filter(Boolean).slice(0, maxSentences).join(" ").trim();
}
