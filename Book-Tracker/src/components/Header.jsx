import React from "react";

const StatPill = ({ label, value, color }) => (
  <div className="rounded-xl bg-[var(--surface)] border border-[var(--border-c)] px-4 py-2.5 min-w-[110px]">
    <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
      {label}
    </p>
    <p className="text-2xl font-display font-semibold" style={{ color }}>
      {value}
    </p>
  </div>
);

const Header = ({ total, wishlist, completed, reading }) => {
  return (
    <div className="p-5 md:p-10 w-full md:w-3/4 lg:w-1/2">
      <h1 className="text-3xl font-display font-semibold bg-gradient-to-r from-[#f0c479] to-[#e3a94c] bg-clip-text text-transparent inline-block">
        📖 My Book Tracker
      </h1>
      <p className="mt-2 text-[var(--text-muted)]">
        Track what you read, want to read, and finished
      </p>
      <div className="flex flex-wrap gap-3 mt-8">
        <StatPill label="Total Books" value={total} color="var(--text)" />
        <StatPill label="Wishlist" value={wishlist} color="var(--violet)" />
        <StatPill label="Reading" value={reading} color="var(--gold)" />
        <StatPill label="Completed" value={completed} color="#4ade80" />
      </div>
    </div>
  );
};

export default Header;