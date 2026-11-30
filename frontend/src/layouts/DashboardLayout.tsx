import type { ReactNode } from "react";
import { RadioTower } from "lucide-react";

export function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f4f7f5] text-slate-900">
      <header className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-900 text-white">
              <RadioTower className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-base font-bold tracking-tight">CivicVoice</span>
              <span className="block text-xs text-slate-500">Election observation</span>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900">
            <span className="h-2 w-2 rounded-full bg-emerald-600" />
            Nigeria workspace
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mx-auto max-w-7xl px-5 py-8 text-xs text-slate-500 lg:px-8">
        CivicVoice · Reports remain unverified until reviewed by a human.
      </footer>
    </div>
  );
}
