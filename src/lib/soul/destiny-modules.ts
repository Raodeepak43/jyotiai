export type LifeEvent = {
  id: string;
  label: string;
  eventDate?: string;
  category: "interview" | "exam" | "wedding" | "travel" | "other";
  createdAt: string;
};

export function extractLifeEvents(message: string): Partial<LifeEvent>[] {
  const events: Partial<LifeEvent>[] = [];
  const lower = message.toLowerCase();

  if (/\b(interview|job interview)\b/i.test(lower)) {
    events.push({ label: "Interview", category: "interview" });
  }
  if (/\b(exam|test|board|neet|jee)\b/i.test(lower)) {
    events.push({ label: "Exam", category: "exam" });
  }
  if (/\b(wedding|shaadi|marriage ceremony)\b/i.test(lower)) {
    events.push({ label: "Wedding", category: "wedding" });
  }

  const dateMatch = message.match(
    /\b(\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*)\b/i,
  );
  if (dateMatch && events.length) {
    events[0].eventDate = dateMatch[0];
  }

  return events;
}

export type TimelineTrend = {
  year: number;
  theme: string;
  direction: "up" | "stable" | "transform";
};

export function buildDestinyTimeline(baseYear = new Date().getFullYear()): TimelineTrend[] {
  return [
    { year: baseYear, theme: "Career focus", direction: "up" },
    { year: baseYear + 1, theme: "Relationships", direction: "up" },
    { year: baseYear + 2, theme: "Inner transformation", direction: "transform" },
    { year: baseYear + 3, theme: "Expansion", direction: "up" },
  ];
}

export type FeedInsight = {
  period: "hourly" | "daily" | "weekly" | "monthly";
  title: string;
  body: string;
};

export function placeholderDestinyFeed(): FeedInsight[] {
  return [
    {
      period: "daily",
      title: "Today's tone",
      body: "A good day to listen before deciding.",
    },
  ];
}
