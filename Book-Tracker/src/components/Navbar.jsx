import React from "react";

const NavLink = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
      active
        ? "bg-gradient-to-r from-[#f0c479] to-[#d1913a] text-[#1a1305] shadow-[0_0_16px_rgba(227,169,76,0.35)]"
        : "text-[var(--text-muted)] hover:bg-white/5 hover:text-[var(--text)]"
    }`}
  >
    {children}
  </button>
);

const Navbar = ({ view, setView, logout }) => {
  return (
    <header className="sticky top-0 z-20 backdrop-blur-xl bg-[#0b0d12]/70 border-b border-white/10">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <nav className="flex items-center gap-1">
          <NavLink active={view === "list"} onClick={() => setView("list")}>
            My Books
          </NavLink>
          <NavLink active={view === "dashboard"} onClick={() => setView("dashboard")}>
            Dashboard
          </NavLink>
        </nav>

        <button
          onClick={logout}
          className="text-sm px-3 py-1.5 rounded-full bg-white/5 border border-white/10 hover:border-red-400/50 transition-colors"
        >
          Log out
        </button>
      </div>
    </header>
  );
};

export default Navbar;