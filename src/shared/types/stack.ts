export type StackPhaseId = "build" | "ship" | "grow" | "ops";

export type StackLaneId =
  | "frontend"
  | "backend"
  | "database"
  | "design"
  | "infra"
  | "cicd"
  | "observability"
  | "auth"
  | "payments"
  | "marketing"
  | "analytics"
  | "strategy"
  | "support"
  | "legal";

export type StackLaneValue = {
  tools: string;
  notes?: string;
  budget?: string;
};

export type ItemStackPlan = {
  lanes: Partial<Record<StackLaneId, StackLaneValue>>;
  summary?: string;
  monthly_cost?: string;
  updated_at?: string;
};
