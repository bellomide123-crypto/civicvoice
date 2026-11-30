import { FeatureCardGrid } from "../components/FeatureCardGrid";
import { ApiStatusCard } from "../components/ApiStatusCard";
import { useApiHealth } from "../hooks/useApiHealth";

export function DashboardPage() {
  const apiStatus = useApiHealth();

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:py-14">
      <section className="mb-8 grid gap-6 md:grid-cols-[1fr_260px] md:items-end">
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-emerald-800">Election observation platform</p>
          <h1 className="max-w-2xl text-3xl font-bold tracking-tight text-slate-950 md:text-5xl">A credible foundation for civic election information.</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 md:text-lg">CivicVoice helps organize election observations and support human-reviewed information for citizens across Nigeria.</p>
        </div>
        <ApiStatusCard status={apiStatus} />
      </section>
      <FeatureCardGrid />
    </div>
  );
}
