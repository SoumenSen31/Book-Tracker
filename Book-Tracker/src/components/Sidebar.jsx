import React from "react";

const NavButton = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      active
        ? "bg-gradient-to-r from-[#f0c479] to-[#d1913a] text-[#1a1305]"
        : "text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
    }`}
  >
    {children}
  </button>
);

const StatRow = ({ label, value, color }) => (
  <div className="flex items-center justify-between text-sm py-1">
    <span className="flex items-center gap-2 text-[var(--text-muted)]">
      <span className="w-2 h-2 rounded-full" style={{ background: color }} />
      {label}
    </span>
    <span className="font-display font-semibold" style={{ color }}>
      {value}
    </span>
  </div>
);

const Sidebar = ({
  view,
  setView,
  user,
  streak,
  upgrade,
  logout,
  total,
  wishlist,
  reading,
  completed,
}) => {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-72 md:min-h-screen bg-[var(--surface)] border-r border-[var(--border-c)] p-6">
        <h1 className="font-display text-2xl font-semibold bg-gradient-to-r from-[#f0c479] to-[#e3a94c] bg-clip-text text-transparent">
          📖 Book Tracker
        </h1>
        <p className="text-xs text-[var(--text-muted)] mt-1 mb-6">
          Track what you read, want to read, and finished
        </p>

        <nav className="flex flex-col gap-1 mb-8">
          <NavButton active={view === "list"} onClick={() => setView("list")}>
            My Books
          </NavButton>
          <NavButton active={view === "dashboard"} onClick={() => setView("dashboard")}>
            Dashboard
          </NavButton>
        </nav>

        <div className="bg-[var(--surface-2)] rounded-xl p-4 mb-6">
          <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-2">
            Library
          </p>
          <StatRow label="Total" value={total} color="var(--text)" />
          <StatRow label="Wishlist" value={wishlist} color="var(--violet)" />
          <StatRow label="Reading" value={reading} color="var(--gold)" />
          <StatRow label="Completed" value={completed} color="#4ade80" />
        </div>

        <div className="mt-auto flex flex-col gap-3">
          {streak && streak.current > 0 && (
            <span className="text-sm" style={{ color: "var(--gold)" }}>
              🔥 {streak.current} day streak
            </span>
          )}
          {!user.isPro ? (
            <div className="text-xs text-[var(--text-muted)]">
              Free · {total}/15 books
              <button
                onClick={upgrade}
                className="btn btn-xs mt-2 w-full bg-transparent border border-[var(--gold)] text-[var(--gold)] rounded-lg"
              >
                Upgrade to Pro
              </button>
            </div>
          ) : (
            <span className="text-xs font-semibold" style={{ color: "var(--violet)" }}>
              ⭐ Pro member
            </span>
          )}
          <div className="border-t border-[var(--border-c)] pt-3 flex items-center justify-between">
            <span className="text-sm text-[var(--text-muted)]">Hi, {user.name}</span>
            <button
              onClick={logout}
              className="btn btn-xs bg-[var(--surface-2)] border border-[var(--border-c)] hover:border-red-400/60 rounded-lg"
            >
              Log out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="flex md:hidden flex-col gap-3 p-4 bg-[var(--surface)] border-b border-[var(--border-c)]">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-lg font-semibold bg-gradient-to-r from-[#f0c479] to-[#e3a94c] bg-clip-text text-transparent">
            📖 Book Tracker
          </h1>
          <button
            onClick={logout}
            className="btn btn-xs bg-[var(--surface-2)] border border-[var(--border-c)] rounded-lg"
          >
            Log out
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setView("list")}
            className={`flex-1 btn btn-sm rounded-lg ${
              view === "list"
                ? "bg-gradient-to-r from-[#f0c479] to-[#d1913a] text-[#1a1305] border-none"
                : "bg-[var(--surface-2)] border border-[var(--border-c)] text-[var(--text-muted)]"
            }`}
          >
            My Books
          </button>
          <button
            onClick={() => setView("dashboard")}
            className={`flex-1 btn btn-sm rounded-lg ${
              view === "dashboard"
                ? "bg-gradient-to-r from-[#f0c479] to-[#d1913a] text-[#1a1305] border-none"
                : "bg-[var(--surface-2)] border border-[var(--border-c)] text-[var(--text-muted)]"
            }`}
          >
            Dashboard
          </button>
        </div>
        <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>
            {total} books · {reading} reading
          </span>
          <div className="flex items-center gap-2">
            {streak && streak.current > 0 && (
              <span style={{ color: "var(--gold)" }}>🔥 {streak.current}</span>
            )}
            {!user.isPro ? (
              <button
                onClick={upgrade}
                className="btn btn-xs bg-transparent border border-[var(--gold)] text-[var(--gold)] rounded-lg"
              >
                Upgrade
              </button>
            ) : (
              <span style={{ color: "var(--violet)" }}>⭐ Pro</span>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;