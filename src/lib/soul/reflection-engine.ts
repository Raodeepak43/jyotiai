/** @deprecated Import from `@/orchestrator/reflection-engine` */
export {
  runReflection,
  reflectionToLegacyPlan,
} from "@/orchestrator/reflection-engine";

import type {
  ConsultationStage,
  EmotionState,
  OrchestrationState,
} from "@/lib/orchestration/types";
import type { UserContext } from "@/soul";
import type { ReflectionPlan } from "@/lib/soul/types";
import {
  runReflection,
  reflectionToLegacyPlan,
} from "@/orchestrator/reflection-engine";

/** @deprecated Use runReflection from `@/orchestrator/reflection-engine` */
export function buildReflectionPlan(options: {
  message: string;
  emotion: EmotionState;
  stage: ConsultationStage;
  state: OrchestrationState;
  isCrisis: boolean;
  confidence: number;
  userContext?: UserContext;
}): ReflectionPlan {
  const result = runReflection({
    message: options.message,
    state: options.state,
    userContext: options.userContext,
    baseConfidence: options.confidence,
    isCrisis: options.isCrisis,
  });

  return reflectionToLegacyPlan(result);
}
