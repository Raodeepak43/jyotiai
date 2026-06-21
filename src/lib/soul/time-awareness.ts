const FESTIVALS_2026: Record<string, string> = {
  "01-14": "Makar Sankranti — hopeful, renewal tone",
  "03-14": "Holi — lighter, playful tone",
  "10-20": "Diwali season — reflective, auspicious tone",
  "11-01": "Diwali — warm, hopeful tone",
};

export function getTimeAwarenessContext(now = new Date()): string {
  const hour = now.getHours();
  const dateKey = `${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const festival = FESTIVALS_2026[dateKey];

  let timeOfDay = "Neutral daytime tone.";
  if (hour >= 5 && hour < 11) {
    timeOfDay = "Morning — slightly more hopeful and fresh.";
  } else if (hour >= 21 || hour < 5) {
    timeOfDay = "Late night — more emotional, gentle, unhurried.";
  }

  const festivalHint = festival ? `Today: ${festival}.` : "";

  return [timeOfDay, festivalHint].filter(Boolean).join(" ");
}
