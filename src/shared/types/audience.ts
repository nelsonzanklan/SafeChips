export type NicheLevelId = "broad" | "segment" | "niche" | "micro";

export type AudiencePhaseId = "define" | "profile" | "pain" | "reach";

export type AudienceLaneId =
  | "niche_statement"
  | "icp_core"
  | "market_size"
  | "persona"
  | "role_level"
  | "company_size"
  | "geography"
  | "core_pain"
  | "job_to_be_done"
  | "urgency"
  | "budget"
  | "channels"
  | "anti_persona"
  | "buying_triggers"
  | "messaging";

export type AudienceLaneValue = {
  content: string;
  notes?: string;
};

export type ItemAudiencePlan = {
  niche_level?: NicheLevelId;
  lanes: Partial<Record<AudienceLaneId, AudienceLaneValue>>;
  summary?: string;
  wedge?: string;
  updated_at?: string;
};
