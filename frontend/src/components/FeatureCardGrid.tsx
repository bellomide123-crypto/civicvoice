import { Activity, ClipboardCheck, ShieldCheck } from "lucide-react";

const items = [
  { icon: Activity, title: "Incident intake", text: "Foundation for structured field reports" },
  { icon: ClipboardCheck, title: "Human review", text: "A clear workspace for verification decisions" },
  { icon: ShieldCheck, title: "Reliable access", text: "Public information built on reviewed sources" },
];

export function FeatureCardGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {items.map(({ icon: Icon, title, text }) => (
        <div key={title} className="rounded-xl border border-slate-200 bg-white p-5">
          <Icon className="mb-4 h-5 w-5 text-emerald-700" aria-hidden="true" />
          <h3 className="font-semibold text-slate-900">{title}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
        </div>
      ))}
    </div>
  );
}
