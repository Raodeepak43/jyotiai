import type { UserContext } from "@/soul/soul-profile";

export function getRelationshipKnownFacts(context: UserContext): string[] {
  const facts: string[] = [];
  const { life } = { life: context.lifeProfile };

  if (life.relationship?.partnerName) facts.push("partnerName");
  if (life.relationship?.duration) facts.push("relationshipDuration");
  if (life.relationship?.status) facts.push("maritalStatus");
  if (life.children) facts.push("children");
  if (life.career) facts.push("career");
  if (life.business) facts.push("business");

  return facts;
}
