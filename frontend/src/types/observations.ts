export const observationCategories = [
  { value: "ballot_materials", label: "Election materials" },
  { value: "voting_process", label: "Voting process" },
  { value: "accessibility", label: "Accessibility" },
  { value: "security", label: "Safety and security" },
  { value: "information", label: "Public information" },
  { value: "other", label: "Other" },
] as const;

export type ObservationCategory = (typeof observationCategories)[number]["value"];

export interface ObservationCreate {
  state: string;
  local_government_area: string;
  ward: string;
  polling_unit_reference?: string;
  category: ObservationCategory;
  observed_at: string;
  summary: string;
  details: string;
}

export interface Observation extends ObservationCreate {
  id: number;
  status: "unverified";
  created_at: string;
}
