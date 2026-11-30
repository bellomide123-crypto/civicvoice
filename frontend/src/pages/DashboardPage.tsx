import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  LoaderCircle,
  MapPin,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
} from "lucide-react";
import { ApiStatusCard } from "../components/ApiStatusCard";
import { useApiHealth } from "../hooks/useApiHealth";
import { getObservations, reviewObservation, submitObservation } from "../services/observationsService";
import { observationCategories, type Observation, type ObservationCategory, type ObservationCreate } from "../types/observations";

function parseApiDate(value: string) {
  const includesTimezone = /[zZ]|[+-][0-9]{2}:[0-9]{2}$/.test(value);
  return new Date(includesTimezone ? value : value + "Z");
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(parseApiDate(value));
}

function locationLabel(observation: Observation) {
  return [
    observation.ward,
    observation.local_government_area,
    observation.state,
  ].filter(Boolean).join(" · ");
}

export function DashboardPage({ token, userRole }: { token: string; userRole: "observer" | "reviewer" }) {
  const apiStatus = useApiHealth();
  const [observations, setObservations] = useState<Observation[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<ObservationCategory | "all">("all");

  async function refreshObservations() {
    setLoading(true);
    setLoadError("");
    try {
      setObservations(await getObservations(token));
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not load observations");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refreshObservations();
  }, [token]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const value = (name: string) => String(values.get(name) ?? "").trim();

    const payload: ObservationCreate = {
      state: value("state"),
      local_government_area: value("local_government_area"),
      ward: value("ward"),
      polling_unit_reference: value("polling_unit_reference") || undefined,
      category: value("category") as ObservationCategory,
      observed_at: new Date(value("observed_at")).toISOString(),
      summary: value("summary"),
      details: value("details"),
    };

    setSubmitting(true);
    setFormError("");
    setSuccessMessage("");
    try {
      const created = await submitObservation(payload, token);
      setObservations((current) => [created, ...current]);
      form.reset();
      setSuccessMessage("Report received. It is marked unverified until a reviewer checks it.");
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not submit this report");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReview(id: number, decision: "verified" | "rejected") {
    const note = window.prompt("Add a short review note (at least 5 characters):");
    if (note === null || note.trim().length < 5) return;
    try {
      const updated = await reviewObservation(id, decision, note.trim(), token);
      setObservations((items) => items.map((item) => item.id === id ? updated : item));
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not save the review");
    }
  }

  const todayKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const normalizedSearch = search.trim().toLowerCase();
  const visibleObservations = observations.filter((item) => {
    const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
    const searchableText = [
      item.summary,
      item.details,
      item.state,
      item.local_government_area,
      item.ward,
      item.polling_unit_reference ?? "",
    ].join(" ").toLowerCase();
    return matchesCategory && (!normalizedSearch || searchableText.includes(normalizedSearch));
  });

  const todayCount = observations.filter((item) => {
    const createdKey = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Lagos",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(parseApiDate(item.created_at));
    return createdKey === todayKey;
  }).length;

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 md:py-10 lg:px-8">
      <section className="mb-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">
            Field operations · Nigeria
          </p>
          <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Observation workspace
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Record what was observed, where and when. Keep reports factual and leave verification to human reviewers.
          </p>
        </div>
        <ApiStatusCard status={apiStatus} />
      </section>

      <section className="mb-8 grid gap-4 sm:grid-cols-2">
        <article className="flex items-start justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-sm font-medium text-slate-500">Awaiting human review</p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
              {loading ? "—" : observations.length}
            </p>
            <p className="mt-1 text-xs text-slate-500">Every report starts unverified</p>
          </div>
          <span className="rounded-xl bg-amber-50 p-3 text-amber-700">
            <ClipboardList className="h-5 w-5" aria-hidden="true" />
          </span>
        </article>
        <article className="flex items-start justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-sm font-medium text-slate-500">Submitted today</p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
              {loading ? "—" : todayCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">Based on reports available to this workspace</p>
          </div>
          <span className="rounded-xl bg-emerald-50 p-3 text-emerald-800">
            <CalendarClock className="h-5 w-5" aria-hidden="true" />
          </span>
        </article>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5">
            <div className="flex items-center gap-2 text-emerald-900">
              <MapPin className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-lg font-semibold">Submit an observation</h2>
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Share a concise, first-hand account. Do not include names, phone numbers, voter IDs, or other personal details.
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                State
                <input name="state" required minLength={2} maxLength={80} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100" placeholder="e.g. Lagos" />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Local government area
                <input name="local_government_area" required minLength={2} maxLength={120} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100" placeholder="e.g. Ikeja" />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Ward
                <input name="ward" required maxLength={120} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100" placeholder="Ward name or number" />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Polling unit reference <span className="font-normal text-slate-400">optional</span>
                <input name="polling_unit_reference" maxLength={160} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100" placeholder="Use the public unit code if known" />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Observation category
                <select name="category" required className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100">
                  {observationCategories.map((category) => (
                    <option key={category.value} value={category.value}>{category.label}</option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Time observed
                <input name="observed_at" type="datetime-local" required className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100" />
              </label>
            </div>

            <label className="block text-sm font-medium text-slate-700">
              Short summary
              <input name="summary" required minLength={10} maxLength={160} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100" placeholder="Describe the observation in one sentence" />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              What did you observe?
              <textarea name="details" required minLength={20} maxLength={2000} rows={4} className="mt-1.5 w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm leading-6 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100" placeholder="Describe only what you directly saw or heard. Separate facts from assumptions." />
            </label>

            {formError && (
              <p role="alert" className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {formError}
              </p>
            )}
            {successMessage && (
              <p role="status" className="flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {successMessage}
              </p>
            )}
            <button type="submit" disabled={submitting} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60">
              {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
              {submitting ? "Submitting report…" : "Submit for review"}
            </button>
            <p className="text-center text-xs leading-5 text-slate-500">
              Reports are stored as unverified until a reviewer records a decision.
            </p>
          </form>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm" aria-labelledby="reports-heading">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-6">
            <div>
              <h2 id="reports-heading" className="text-lg font-semibold text-slate-950">Observation queue</h2>
              <p className="mt-1 text-sm text-slate-500">Latest submissions · reviewer decisions require a note</p>
            </div>
            <button type="button" onClick={() => void refreshObservations()} disabled={loading} aria-label="Refresh observations" className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50">
              <RefreshCw className={loading ? "h-4 w-4 animate-spin" : "h-4 w-4"} aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-3 border-b border-slate-100 p-5 sm:grid-cols-[minmax(0,1fr)_210px] sm:px-6">
            <label className="relative block">
              <span className="sr-only">Search observations</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search summary or location"
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
              />
            </label>
            <label className="block">
              <span className="sr-only">Filter by category</span>
              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value as ObservationCategory | "all")}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
              >
                <option value="all">All categories</option>
                {observationCategories.map((category) => (
                  <option key={category.value} value={category.value}>{category.label}</option>
                ))}
              </select>
            </label>
          </div>
          <p className="border-b border-slate-100 px-5 py-2 text-xs text-slate-500 sm:px-6">
            {visibleObservations.length} shown · {observations.length} loaded
          </p>

          {loadError && (
            <div role="alert" className="m-5 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{loadError}. The backend may be offline.</span>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center gap-2 px-6 py-16 text-sm text-slate-500">
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading observations…
            </div>
          ) : visibleObservations.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                <ClipboardList className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-semibold text-slate-900">
                {observations.length === 0 ? "No reports yet" : "No matching reports"}
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                {observations.length === 0
                  ? "Submitted observations will appear here. The workspace uses live reports and does not add sample election data."
                  : "Try another search or category to find a report in the latest batch."}
              </p>
              {observations.length > 0 && (
                <button
                  type="button"
                  onClick={() => { setSearch(""); setCategoryFilter("all"); }}
                  className="mt-4 text-sm font-semibold text-emerald-800 underline underline-offset-4"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {visibleObservations.map((observation) => {
                const category = observationCategories.find((item) => item.value === observation.category);
                return (
                  <li key={observation.id} className="px-5 py-5 sm:px-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        {category?.label ?? "Other"}
                      </span>
                      <span className={"inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold " + (observation.status === "verified" ? "bg-emerald-50 text-emerald-800" : observation.status === "rejected" ? "bg-red-50 text-red-800" : "bg-amber-50 text-amber-800")}>
                        <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" /> {observation.status === "verified" ? "Verified" : observation.status === "rejected" ? "Rejected" : "Unverified"}
                      </span>
                    </div>
                    <h3 className="mt-3 font-semibold leading-6 text-slate-900">{observation.summary}</h3>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{observation.details}</p>
                    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" aria-hidden="true" />{locationLabel(observation)}</span>
                      <span className="inline-flex items-center gap-1.5"><CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />Observed {formatDate(observation.observed_at)}</span>
                      <span className="inline-flex items-center gap-1.5"><ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />Submitted {formatDate(observation.created_at)}</span>
                    </div>
                    {userRole === "reviewer" && observation.status === "unverified" && <div className="mt-4 flex gap-2">
                      <button type="button" onClick={() => void handleReview(observation.id, "verified")} className="rounded-lg bg-emerald-800 px-3 py-2 text-xs font-semibold text-white">Verify with note</button>
                      <button type="button" onClick={() => void handleReview(observation.id, "rejected")} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-800">Reject with note</button>
                    </div>}
                  </li>
                );
              })}
            </ul>
          )}

          <div className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3 text-xs text-slate-500 sm:px-6">
            <ShieldAlert className="h-4 w-4 text-amber-700" aria-hidden="true" />
            A submitted report is not an official finding.
          </div>
        </section>
      </section>
    </div>
  );
}
