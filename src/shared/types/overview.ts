export type OverviewFeature = {
  title: string;
  detail?: string;
  priority?: "P0" | "P1" | "P2";
};

export type ItemOverview = {
  pitch?: string;
  description?: string;
  vision?: string;
  problem?: string;
  need?: string;
  solution?: string;
  product?: string;
  features?: (string | OverviewFeature)[];
  differentiation?: string;
  persona?: {
    name: string;
    role: string;
    pain: string;
    quote?: string;
  };
  personas?: {
    name: string;
    role: string;
    pain: string;
    quote?: string;
  }[];
  hypothesis?: string;
  pricing?: {
    model?: string;
    range?: string;
    notes?: string;
  };
  validation?: {
    plan?: string;
    metrics?: string[];
  };
  roadmap?: { phase: string; goal: string; weeks: string }[];
  risks?: string[];
  looking_for?: string;
  media_gallery?: string[];
};
