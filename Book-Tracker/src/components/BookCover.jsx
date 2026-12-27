// Distinct generated typographic covers — every book gets its own cover
// (12 palettes x motifs). No hotlinked stock image, no network requests.
/* ---------- distinct typographic covers ---------- */
export const COVERS = [
    { bg: "linear-gradient(160deg,#f59e0b,#b45309)", ink: "#fff7e6", accent: "#7c2d12", motif: 0 },
    { bg: "linear-gradient(160deg,#134e4a,#042f2e)", ink: "#ccfbf1", accent: "#2dd4bf", motif: 1 },
    { bg: "linear-gradient(160deg,#312e81,#1e1b4b)", ink: "#e0e7ff", accent: "#fbbf24", motif: 2 },
    { bg: "linear-gradient(160deg,#e7d8b7,#c9a86a)", ink: "#3f2d12", accent: "#92400e", motif: 3 },
    { bg: "linear-gradient(160deg,#9a3412,#7c2d12)", ink: "#ffedd5", accent: "#fdba74", motif: 4 },
    { bg: "linear-gradient(160deg,#f8fafc,#cbd5e1)", ink: "#1e293b", accent: "#b45309", motif: 1 },
    { bg: "linear-gradient(160deg,#1c1917,#0c0a09)", ink: "#fafaf9", accent: "#f59e0b", motif: 5 },
    { bg: "linear-gradient(160deg,#7f1d1d,#450a0a)", ink: "#fee2e2", accent: "#fca5a5", motif: 2 },
    { bg: "linear-gradient(160deg,#fef3c7,#fde68a)", ink: "#451a03", accent: "#b45309", motif: 3 },
    { bg: "linear-gradient(160deg,#365314,#1a2e05)", ink: "#ecfccb", accent: "#a3e635", motif: 4 },
    { bg: "linear-gradient(160deg,#0c4a6e,#082f49)", ink: "#e0f2fe", accent: "#38bdf8", motif: 0 },
    { bg: "linear-gradient(160deg,#831843,#500724)", ink: "#fce7f3", accent: "#f9a8d4", motif: 5 },
];
function CoverMotif({ motif, accent }) {
    const common = "pointer-events-none absolute inset-0 h-full w-full opacity-70";
    if (motif === 0)
        return (<svg className={common} viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true"><circle cx="78" cy="30" r="20" fill="none" stroke={accent} strokeWidth="1.4"/><circle cx="78" cy="30" r="12" fill={accent} opacity="0.35"/><line x1="14" y1="118" x2="86" y2="118" stroke={accent} strokeWidth="1.2"/></svg>);
    if (motif === 1)
        return (<svg className={common} viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => (<line key={i} x1={14 + i * 4} y1="112" x2={86 - i * 4} y2="112" stroke={accent} strokeWidth="1" opacity={0.9 - i * 0.15} transform={`translate(0 ${i * 5})`}/>))}<rect x="14" y="18" width="18" height="2.4" fill={accent}/></svg>);
    if (motif === 2)
        return (<svg className={common} viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true">{[[22, 26], [70, 18], [84, 44], [40, 52], [62, 66]].map(([x, y], i) => (<circle key={i} cx={x} cy={y} r={i === 1 ? 2.4 : 1.5} fill={accent}/>))}<path d="M14 128 Q50 104 86 128" fill="none" stroke={accent} strokeWidth="1.4"/></svg>);
    if (motif === 3)
        return (<svg className={common} viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true"><path d="M28 132 V62 a22 22 0 0 1 44 0 V132" fill="none" stroke={accent} strokeWidth="1.6"/><path d="M38 132 V66 a12 12 0 0 1 24 0 V132" fill="none" stroke={accent} strokeWidth="1" opacity="0.7"/></svg>);
    if (motif === 4)
        return (<svg className={common} viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true"><path d="M50 96 L72 118 L50 140 L28 118 Z" fill="none" stroke={accent} strokeWidth="1.5"/><circle cx="50" cy="118" r="4" fill={accent}/></svg>);
    return (<svg className={common} viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true">{[0, 1, 2].map((i) => (<path key={i} d={`M-6 ${104 + i * 12} Q 25 ${90 + i * 12} 50 ${104 + i * 12} T 106 ${104 + i * 12}`} fill="none" stroke={accent} strokeWidth="1.3" opacity={0.9 - i * 0.22}/>))}</svg>);
}
export function BookCover({ book, size = "md" }) {
    const cover = COVERS[book.coverStyle % COVERS.length] ?? COVERS[0];
    const titleSize = size === "lg" ? "text-[1.65rem] leading-[1.12]" : size === "sm" ? "text-[0.6rem] leading-tight" : "text-[1.02rem] leading-[1.18]";
    const authorSize = size === "lg" ? "text-[0.72rem]" : "text-[0.55rem]";
    return (<div role="img" aria-label={`Cover of ${book.title} by ${book.author}`} className="relative aspect-[2/3] w-full select-none overflow-hidden rounded-r-md rounded-l-[3px]" style={{ background: cover.bg, color: cover.ink, boxShadow: "inset 4px 0 8px rgba(0,0,0,.28), inset -1px 0 2px rgba(255,255,255,.18), 0 10px 22px -10px rgba(30,20,5,.55)" }}>
      <div className="absolute inset-y-0 left-[7px] w-px bg-black/25" aria-hidden="true"/>
      <CoverMotif motif={cover.motif} accent={cover.accent}/>
      <div className="relative flex h-full flex-col justify-between p-[11%] pl-[15%]">
        {size === "sm" ? (<p className="font-display grid flex-1 place-items-center text-xl font-semibold" aria-hidden="true">
            {book.title.replace(/^The /, "").charAt(0)}
          </p>) : (<div>
          <p className={`${authorSize} font-semibold uppercase tracking-[0.18em] opacity-85`}>{book.author}</p>
          <p className={`font-display mt-[0.45em] font-semibold ${titleSize}`}>{book.title}</p>
        </div>)}
        <div className="h-[3px] w-8 rounded-full" style={{ background: cover.accent }} aria-hidden="true"/>
      </div>
    </div>);
}
