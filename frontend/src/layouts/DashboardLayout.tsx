import type { ReactNode } from "react";
import { RadioTower } from "lucide-react";

export type DashboardSection = "observations" | "resources";

export function DashboardLayout({
  children,
  activeSection,
}: {
  children: ReactNode;
  activeSection: DashboardSection;
}) {
  const linkClass = (section: DashboardSection) =>
    section === activeSection
      ? "rounded-lg bg-emerald-900 px-3 py-2 text-sm font-semibold text-white"
      : "rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-950";

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-slate-900">
      <header className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 lg:px-8">
          <a href="#observations" className="flex items-center gap-3" aria-label="CivicVoice home">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-900 text-white">
              <RadioTower className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-base font-bold tracking-tight">CivicVoice</span>
              <span className="block text-xs text-slate-500">Election observation</span>
            </div>
          </a>
          <nav className="order-3 flex w-full items-center gap-1 rounded-xl bg-slate-100 p-1 sm:w-auto md:order-2" aria-label="Main navigation">
            <a href="#observations" className={linkClass("observations")} aria-current={activeSection === "observations" ? "page" : undefined}>
              Observations
            </a>
            <a href="#resources" className={linkClass("resources")} aria-current={activeSection === "resources" ? "page" : undefined}>
              Citizen resources
            </a>
          </nav>
          <div className="order-2 ml-auto flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 md:order-3">
            <span className="h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />
            Nigeria workspace
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mx-auto max-w-7xl px-5 py-8 text-xs text-slate-500 lg:px-8">
        CivicVoice is independent. Official voter guidance and election schedules are maintained by INEC.
      </footer>
    </div>
  );
}
