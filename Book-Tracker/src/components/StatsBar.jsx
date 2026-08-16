import React from "react";

const Chip = ({ label, value, color }) => (
  <span className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full glass text-[var(--text-muted)] hover:-translate-y-0.5 hover:border-[var(--gold)]/40 transition-all cursor-default">
    <span className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
    {label} <span className="font-semibold" style={{ color }}>{value}</span>
  </span>
);

const StatsBar = ({ total, wishlist, reading, completed, streak }) => {
  return (
    <div className="w-full flex justify-center pt-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Chip label="Total" value={total} color="var(--text)" />
        <Chip label="Wishlist" value={wishlist} color="var(--violet)" />
        <Chip label="Reading" value={reading} color="var(--gold)" />
        <Chip label="Completed" value={completed} color="#4ade80" />
        {streak && streak.current > 0 && (
          <span className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full glass" style={{ color: "var(--gold)" }}>
            🔥 {streak.current} day streak
          </span>
        )}
      </div>
    </div>
  );
};

export default StatsBar;