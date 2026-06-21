/** Normalize HTML time input to HH:MM for Firestore rules and the kundli engine. */
export function normalizeBirthTime(value: string): string {
  const match = value.match(/^(\d{2}):(\d{2})/);
  if (!match) {
    return value.slice(0, 5);
  }
  return `${match[1]}:${match[2]}`;
}
