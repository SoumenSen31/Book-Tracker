import { useEffect, useMemo } from "react";
import { Star, X } from "lucide-react";
import { addDays, dateKey, pagesOn } from "../lib/books.js";
// Small shared building blocks: stars, progress, rings, charts, modal.
/* ---------- small pieces ---------- */
export function Stars({ value, onRate, size = 16 }) {
    return (<span className="inline-flex items-center gap-0.5" role={onRate ? "radiogroup" : undefined} aria-label={`Rated ${value} of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => {
            const filled = n <= value;
            const star = <Star size={size} aria-hidden="true" fill={filled ? "var(--accent)" : "none"} color={filled ? "var(--accent)" : "var(--dim)"}/>;
            return onRate ? (<button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`Rate ${n} star${n > 1 ? "s" : ""}`} className="grid h-9 w-8 place-items-center rounded-md" onClick={() => onRate(n)}>{star}</button>) : (<span key={n}>{star}</span>);
        })}
    </span>);
}
export function ProgressBar({ value, label }) {
    return (<div className="h-2 w-full overflow-hidden rounded-full" style={{ background: "var(--surface-2)" }} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(100, value)}%`, background: "var(--accent)" }}/>
    </div>);
}
export function Ring({ value, size = 132, label, sub }) {
    const r = (size - 16) / 2;
    const c = 2 * Math.PI * r;
    const pct = Math.min(100, Math.max(0, value));
    return (<div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${Math.round(pct)} percent. ${sub}`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-2)" strokeWidth="11"/>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--accent)" strokeWidth="11" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (pct / 100) * c} className="transition-all duration-700"/>
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="font-display text-2xl font-semibold leading-none">{label}</p>
          <p className="mt-1 px-3 text-[0.68rem] leading-tight" style={{ color: "var(--dim)" }}>{sub}</p>
        </div>
      </div>
    </div>);
}
export function WeeklyChart({ sessions, dailyGoal }) {
    const days = useMemo(() => {
        const out = [];
        for (let i = 6; i >= 0; i--) {
            const d = addDays(new Date(), -i);
            out.push({
                key: dateKey(d),
                label: d.toLocaleDateString(undefined, { weekday: "narrow" }),
                pages: pagesOn(sessions, dateKey(d)),
                isToday: i === 0,
            });
        }
        return out;
    }, [sessions]);
    const max = Math.max(dailyGoal, ...days.map((d) => d.pages), 10);
    return (<div>
      <div className="relative flex h-36 items-end gap-2 sm:gap-3" role="img" aria-label={`Pages read each of the last 7 days: ${days.map((d) => d.pages).join(", ")}. Daily goal ${dailyGoal} pages.`}>
        <div className="absolute inset-x-0 border-t border-dashed" style={{ bottom: `${(dailyGoal / max) * 100}%`, borderColor: "var(--accent)" }} aria-hidden="true"/>
        {days.map((d) => (<div key={d.key} className="flex flex-1 flex-col items-center justify-end gap-1.5 self-stretch">
            <span className="text-xs font-semibold" style={{ color: d.isToday ? "var(--accent)" : "var(--dim)" }}>{d.pages || ""}</span>
            <div className="w-full max-w-10 rounded-t-lg transition-all duration-500" style={{
                height: `${Math.max(3, (d.pages / max) * 72)}%`,
                background: d.isToday ? "var(--accent)" : d.pages >= dailyGoal ? "color-mix(in srgb, var(--accent) 45%, var(--surface))" : "var(--surface-2)",
                border: d.pages === 0 ? "1px solid var(--border)" : "none",
            }}/>
            <span className="text-xs font-medium" style={{ color: d.isToday ? "var(--text)" : "var(--dim)" }}>{d.isToday ? "Today" : d.label}</span>
          </div>))}
      </div>
      <p className="mt-2 text-xs" style={{ color: "var(--dim)" }}>Dashed line = your {dailyGoal}-page daily goal</p>
    </div>);
}
export function Heatmap({ sessions }) {
    const weeks = 14;
    const cells = useMemo(() => {
        const today = new Date();
        const start = addDays(today, -(weeks * 7 - 1));
        const out = [];
        for (let i = 0; i < weeks * 7; i++) {
            const d = addDays(start, i);
            out.push({ key: dateKey(d), pages: pagesOn(sessions, dateKey(d)) });
        }
        return out;
    }, [sessions]);
    const shade = (p) => p === 0 ? "var(--surface-2)" : `color-mix(in srgb, var(--accent) ${p < 12 ? 30 : p < 24 ? 52 : p < 38 ? 76 : 100}%, var(--surface-2))`;
    return (<div>
      <div className="grid grid-flow-col grid-rows-7 gap-1" role="img" aria-label={`Reading activity heatmap for the last ${weeks} weeks`}>
        {cells.map((c) => (<div key={c.key} title={`${c.key}: ${c.pages} pages`} className="aspect-square w-full min-w-2.5 rounded-[3px]" style={{ background: shade(c.pages), border: c.pages === 0 ? "1px solid var(--border)" : "none" }}/>))}
      </div>
      <div className="mt-2.5 flex items-center gap-1.5 text-xs" style={{ color: "var(--dim)" }}>
        <span>Less</span>
        {[0, 8, 18, 30, 45].map((p) => (<span key={p} className="h-3 w-3 rounded-[3px]" style={{ background: shade(p) }} aria-hidden="true"/>))}
        <span>More</span>
      </div>
    </div>);
}
/* ---------- modals & forms ---------- */
export function Modal({ title, onClose, children, wide }) {
    // Lock page scroll while open and give focus back on close.
    useEffect(() => {
        const opener = document.activeElement;
        const overflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = overflow;
            opener?.focus?.();
        };
    }, []);
    useEffect(() => {
        const onKey = (e) => { if (e.key === "Escape")
            onClose(); };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);
    return (<div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" aria-label="Close dialog" className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" onClick={onClose}/>
      <div className={`modal-in card relative max-h-[92dvh] w-full overflow-y-auto rounded-b-none p-5 pb-safe sm:rounded-b-[var(--radius)] sm:p-6 ${wide ? "max-w-2xl" : "max-w-lg"}`}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold">{title}</h2>
          <button type="button" aria-label={`Close ${title}`} onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-full" style={{ background: "var(--surface-2)" }}>
            <X size={18} aria-hidden="true"/>
          </button>
        </div>
        {children}
      </div>
    </div>);
}
