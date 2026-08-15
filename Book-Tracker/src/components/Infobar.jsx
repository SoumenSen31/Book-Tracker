import React from "react";

const Infobar = ({ total, wishlist, completed, reading, filter, onFilter }) => {
  const pill = (key, label, count) => {
    const active = filter === key;
    return (
      <button
        onClick={() => onFilter(key)}
        className={`text-sm rounded-full px-4 py-2 border transition-all ${
          active
            ? "bg-gradient-to-r from-[#e3a94c] to-[#d1913a] text-[#1a1305] border-transparent shadow-[0_0_16px_rgba(227,169,76,0.35)] font-semibold"
            : "bg-[var(--surface)] border-[var(--border-c)] text-[var(--text-muted)] hover:border-[var(--gold)]/50 hover:text-[var(--text)]"
        }`}
      >
        {label} <span className="opacity-70">{count}</span>
      </button>
    );
  };

  return (
    <div className="mt-5 mb-5 flex flex-wrap justify-center gap-2">
      {pill("all", "All", total)}
      {pill("wishlist", "Wishlist", wishlist)}
      {pill("reading", "Reading", reading)}
      {pill("completed", "Finished", completed)}
    </div>
  );
};

export default Infobar;