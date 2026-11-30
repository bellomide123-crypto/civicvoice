import { ArrowUpRight, BookOpen, CalendarDays, CircleCheck, MapPin, ShieldCheck } from "lucide-react";

const resources = [
  {
    icon: BookOpen,
    title: "Voter education and guidelines",
    description: "Read INEC’s voter education, voting procedures, frequently asked questions, and official guides.",
    href: "https://www.inecnigeria.org/voters/education",
    domain: "inecnigeria.org",
  },
  {
    icon: MapPin,
    title: "Find your polling unit",
    description: "Use INEC’s polling unit locator to look up the voting location linked to your registration.",
    href: "https://www.inecnigeria.org/polling-units",
    domain: "inecnigeria.org",
  },
  {
    icon: CircleCheck,
    title: "Check voter status",
    description: "Check registration details through INEC’s voter verification service. Any details you enter go directly to INEC.",
    href: "https://cvr.inecnigeria.org/vvs",
    domain: "cvr.inecnigeria.org",
  },
  {
    icon: CalendarDays,
    title: "View the election calendar",
    description: "See election dates and timetable updates published by INEC.",
    href: "https://www.inecnigeria.org/elections/calendar/",
    domain: "inecnigeria.org",
  },
  {
    icon: ShieldCheck,
    title: "Election regulations and guidelines",
    description: "Open official regulations, operational guidance, and election procedure documents.",
    href: "https://www.inecnigeria.org/elections/guidelines",
    domain: "inecnigeria.org",
  },
];

export function CitizenResourcesPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-8 md:py-10 lg:px-8">
      <section className="mb-8 rounded-3xl bg-emerald-950 px-6 py-8 text-white sm:px-9 sm:py-10">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-emerald-200">Official information · Nigeria</p>
        <h1 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">Citizen resources</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-emerald-50/85 sm:text-base">
          Go directly to INEC for voter services, polling unit details, election dates, and official guidance.
        </p>
      </section>

      <div className="mb-6 flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-600">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-800" aria-hidden="true" />
        <p>
          These links open official INEC websites. CivicVoice does not collect voter identification details on this page. Check INEC for current procedures and schedules.
        </p>
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-label="Official INEC resources">
        {resources.map(({ icon: Icon, title, description, href, domain }) => (
          <article key={title} className="flex min-h-56 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="mb-5 flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-900">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                Official INEC
              </span>
            </div>
            <h2 className="text-base font-semibold text-slate-950">{title}</h2>
            <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">{description}</p>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-semibold text-emerald-900 hover:text-emerald-700"
            >
              <span>{domain}</span>
              <span className="inline-flex items-center gap-1">
                Open INEC page
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </a>
          </article>
        ))}
      </section>

      <p className="mt-8 text-xs leading-5 text-slate-500">
        CivicVoice is an independent information directory and is not an INEC service.
      </p>
    </div>
  );
}
