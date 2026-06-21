import type { RelationshipMemory } from "@/lib/orchestration/types";
import type { OrchestrationState } from "@/lib/orchestration/types";

export type LifeProfile = {
  relationship?: {
    status?: string;
    partnerName?: string;
    duration?: string;
  };
  marriage?: string;
  children?: string;
  career?: string;
  business?: string;
  goals?: string[];
};

export function buildLifeProfile(
  relationship: RelationshipMemory,
  stored?: LifeProfile,
): LifeProfile {
  return {
    relationship: {
      status: relationship.maritalStatus ?? stored?.relationship?.status,
      partnerName: relationship.partnerName ?? stored?.relationship?.partnerName,
      duration:
        relationship.relationshipDuration ?? stored?.relationship?.duration,
    },
    marriage: stored?.marriage,
    children: relationship.children ?? stored?.children,
    career: relationship.careerGoal ?? stored?.career,
    business: relationship.business ?? stored?.business,
    goals: stored?.goals,
  };
}

export function mergeLifeProfileFromState(
  stored: LifeProfile | undefined,
  state: OrchestrationState,
): LifeProfile {
  return buildLifeProfile(state.relationship, stored);
}
