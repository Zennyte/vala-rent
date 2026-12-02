import { t, type Lang } from "@/lib/i18n";
export function Steps({ lang, at }: { lang: Lang; at: 1 | 2 | 3 | 4 }) {
  const steps = [t(lang, "step_dates"), t(lang, "step_car"), t(lang, "step_details"), t(lang, "step_done")];
  return (
    <ol className="flex items-center gap-2 text-[13px] font-[600]" aria-label="Steps">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2" aria-current={i + 1 === at ? "step" : undefined}>
          <span className={"num grid size-6 place-items-center rounded-full text-[12px] " + (i + 1 < at ? "bg-cobalt text-white" : i + 1 === at ? "bg-ink text-brass" : "bg-line text-muted")}>{i + 1}</span>
          <span className={i + 1 === at ? "text-ink" : "hidden text-muted sm:inline"}>{s}</span>
          {i < 3 && <span className="h-px w-4 bg-line sm:w-8" />}
        </li>
      ))}
    </ol>
  );
}
