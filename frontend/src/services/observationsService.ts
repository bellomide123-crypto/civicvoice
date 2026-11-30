import { API_BASE_URL } from "./api";
import type { Observation, ObservationCreate } from "../types/observations";

async function getErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { detail?: string };
    if (typeof body.detail === "string") return body.detail;
  } catch {
    // The server may return a non-JSON error page.
  }
  return "The report could not be saved. Please try again.";
}

export async function getObservations(): Promise<Observation[]> {
  const response = await fetch(API_BASE_URL + "/api/observations", {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error("Could not load observations (HTTP " + response.status + ")");
  return (await response.json()) as Observation[];
}

export async function submitObservation(payload: ObservationCreate): Promise<Observation> {
  const response = await fetch(API_BASE_URL + "/api/observations", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error(await getErrorMessage(response));
  return (await response.json()) as Observation;
}
