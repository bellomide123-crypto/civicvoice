import { CircleCheck, CircleX, LoaderCircle } from "lucide-react";
import type { ApiStatus } from "../hooks/useApiHealth";

export function ApiStatusCard({ status }: { status: ApiStatus }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5" aria-live="polite">
      <p className="text-sm font-medium text-slate-500">API connection</p>
      {status.state === "loading" && (
        <div className="mt-3 flex items-center gap-2 text-sm text-slate-700">
          <LoaderCircle className="h-4 w-4 animate-spin" /> Checking backend…
        </div>
      )}
      {status.state === "connected" && (
        <div className="mt-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
            <CircleCheck className="h-4 w-4" /> Connected
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {status.health.application_name} · API v{status.health.api_version}
          </p>
        </div>
      )}
      {status.state === "offline" && (
        <div className="mt-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-red-700">
            <CircleX className="h-4 w-4" /> Offline
          </div>
          <p className="mt-1 text-xs text-slate-500">{status.message}</p>
        </div>
      )}
    </section>
  );
}
