export type Intent =
  | "love"
  | "marriage"
  | "career"
  | "finance"
  | "family"
  | "timing"
  | "emotional_support"
  | "general_knowledge"
  | "math"
  | "technology"
  | "health"
  | "weather"
  | "other";

export type IntentClassification = {
  intent: Intent;
  confidence: number;
};
