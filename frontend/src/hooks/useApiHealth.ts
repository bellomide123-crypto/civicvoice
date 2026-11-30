import { useEffect, useState } from "react";
import { getHealth } from "../services/healthService";
import type { HealthResponse } from "../types/health";

export type ApiStatus =
  | { state: "loading" }
  | { state: "connected"; health: HealthResponse }
  | { state: "offline"; message: string };

export function useApiHealth() {
  const [status, setStatus] = useState<ApiStatus>({ state: "loading" });

  useEffect(() => {
    let active = true;

    getHealth()
      .then((health) => {
        if (active) setStatus({ state: "connected", health });
      })
      .catch((error: unknown) => {
        if (!active) return;
        setStatus({
          state: "offline",
          message: error instanceof Error ? error.message : "Unable to reach the API",
        });
      });

    return () => {
      active = false;
    };
  }, []);

  return status;
}
