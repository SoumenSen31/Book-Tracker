import { useEffect, useMemo, useRef, useState } from "react";
import { BarChart3, BookOpen, Bookmark, CalendarDays, Check, ChevronRight, Clock, Command, Compass, Crown, Download, Flame, Layers, LayoutDashboard, LayoutGrid, LibraryBig, PanelLeftClose, PanelLeftOpen, List, Menu, Moon, Pencil, Play, Plus, RotateCcw, Search, Settings, Sparkles, Star, Sun, Target, Trash2, TrendingUp, Trophy, X, Zap, } from "lucide-react";
import { Dashboard } from "./components/Dashboard.jsx";
import { useBooks } from "./hooks/useBooks.js";
import { SUGGESTIONS } from "./data/sampleBooks.js";
import { BookCover, COVERS } from "./components/BookCover.jsx";
import { Heatmap, Modal, ProgressBar, Ring, Stars, WeeklyChart } from "./components/ui.jsx";
import { BookForm, LogPagesForm } from "./components/BookForm.jsx";
import { STATUS_LABEL, addDays, bestStreak, computeStreak, dateKey, greeting, pagesOn, progressOf, } from "./lib/books.js";
const NAV = [
    { view: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { view: "library", label: "Library", icon: LibraryBig },
    { view: "shelves", label: "Shelves", icon: Layers },
    { view: "stats", label: "Stats", icon: BarChart3 },
    { view: "goals", label: "Goals", icon: Target },
    { view: "discover", label: "Discover", icon: Compass },
    { view: "settings", label: "Settings & Pro", icon: Settings },
];
export function App() {
    const { books, sessions, settings, actions } = useBooks();
    const [view, setView] = useState("dashboard");
    const [theme, setTheme] = useState(() => {
        try {
            const saved = localStorage.getItem("bt-theme");
            if (saved === "light" || saved === "dark")
                return saved;
        }
        catch { /* ignore */ }
        return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    });
    const [paletteOpen, setPaletteOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [addOpen, setAddOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [selectedId, setSelectedId] = useState(null);
    const [logging, setLogging] = useState(null);
    const [toast, setToast] = useState(null);
    const [formError, setFormError] = useState("");
    const toastTimer = useRef(undefined);
    const showToast = (message, undo) => {
        window.clearTimeout(toastTimer.current);
        setToast({ message, undo });
        toastTimer.current = window.setTimeout(() => setToast(null), 6000);
    };
    // Thin wrappers around the useBooks actions: run the action, then toast.
    // `isPending` is always false — localStorage writes are synchronous. When
    // you move to Supabase, these become async and isPending drives spinners.
    const addBook = { isPending: false, mutate: (v) => {
            const book = actions.addBook({
                title: v.title, author: v.author, status: v.status, genre: v.genre, shelf: v.shelf,
                totalPages: Number(v.totalPages), currentPage: Number(v.currentPage || 0),
                rating: v.rating, notes: v.notes, coverStyle: v.coverStyle,
            });
            setAddOpen(false);
            setFormError("");
            showToast(`Added \u201c${book.title}\u201d to your library.`);
        } };
    const updateBook = { isPending: false, mutate: (args) => {
            const book = actions.updateBook(args.id, {
                title: args.v.title, author: args.v.author, status: args.v.status, genre: args.v.genre,
                shelf: args.v.shelf, totalPages: Number(args.v.totalPages),
                currentPage: Number(args.v.currentPage || 0), rating: args.v.rating,
                notes: args.v.notes, coverStyle: args.v.coverStyle,
            });
            setEditing(null);
            setFormError("");
            if (book)
                showToast(`Saved changes to \u201c${book.title}\u201d.`);
        } };
    const setStatus = { isPending: false, mutate: (args) => {
            const book = actions.setStatus(args.id, args.status);
            if (!book)
                return;
            showToast(book.status === "completed" ? `Finished \u201c${book.title}\u201d \u2014 nicely done.` :
                book.status === "reading" ? `Now reading \u201c${book.title}\u201d.` : `Moved \u201c${book.title}\u201d to Want to read.`);
        } };
    const restoreBook = { isPending: false, mutate: (book) => {
            const restored = actions.restoreBook(book);
            showToast(`Restored \u201c${restored.title}\u201d.`);
        } };
    const deleteBook = { isPending: false, mutate: (book) => {
            actions.deleteBook(book.id);
            setSelectedId(null);
            showToast(`Deleted \u201c${book.title}\u201d.`, () => restoreBook.mutate(book));
        } };
    const logPages = { isPending: false, mutate: (args) => {
            const result = actions.logPages(args.book.id, args.pages, args.minutes);
            if (!result)
                return;
            setLogging(null);
            setFormError("");
            showToast(result.finished ? `You finished \u201c${result.book.title}\u201d! Time to rate it.` :
                `Logged ${args.pages} pages of \u201c${result.book.title}\u201d. Streak secured.`);
            if (result.finished)
                setSelectedId(result.book.id);
        } };
    const quickUpdate = { isPending: false, mutate: (book) => { actions.updateBook(book.id, book); } };
    const updateSettings = { isPending: false, mutate: (args) => {
            actions.updateSettings(args);
        } };
    const clearSample = { isPending: false, mutate: () => {
            const removed = actions.clearSampleLibrary();
            setSelectedId(null);
            showToast(`Removed ${removed} sample books. The library is yours now.`);
        } };
    // Library filters
    const [query, setQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [shelfFilter, setShelfFilter] = useState("all");
    const [sort, setSort] = useState("recent");
    const [layout, setLayout] = useState("grid");
    const [mini, setMini] = useState(() => {
        try { return localStorage.getItem("bt-sidebar") === "mini"; }
        catch { return false; }
    });
    useEffect(() => {
        try { localStorage.setItem("bt-sidebar", mini ? "mini" : "full"); }
        catch { /* ignore */ }
    }, [mini]);
    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        try {
            localStorage.setItem("bt-theme", theme);
        }
        catch { /* ignore */ }
    }, [theme]);
    useEffect(() => {
        const onKey = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setPaletteOpen((o) => !o);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);
    const selected = books.find((b) => b.id === selectedId) ?? null;
    const shelves = useMemo(() => [...new Set(books.map((b) => b.shelf))].sort(), [books]);
    const stats = useMemo(() => {
        const completed = books.filter((b) => b.status === "completed");
        const reading = books.filter((b) => b.status === "reading");
        const wishlist = books.filter((b) => b.status === "wishlist");
        const totalPages = sessions.reduce((a, s) => a + s.pages, 0);
        const totalMinutes = sessions.reduce((a, s) => a + s.minutes, 0);
        const year = new Date().getFullYear();
        const finishedThisYear = completed.filter((b) => b.finishedAt && new Date(b.finishedAt).getFullYear() === year).length;
        const rated = books.filter((b) => b.rating > 0);
        return {
            completed, reading, wishlist, totalPages, totalMinutes, finishedThisYear,
            streak: computeStreak(sessions), best: bestStreak(sessions),
            todayPages: pagesOn(sessions, dateKey(new Date())),
            avgRating: rated.length ? rated.reduce((a, b) => a + b.rating, 0) / rated.length : 0,
        };
    }, [books, sessions]);
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        const list = books.filter((b) => (statusFilter === "all" || b.status === statusFilter) &&
            (shelfFilter === "all" || b.shelf === shelfFilter) &&
            (!q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.genre.toLowerCase().includes(q)));
        const sorted = [...list];
        if (sort === "title")
            sorted.sort((a, b) => a.title.localeCompare(b.title));
        else if (sort === "author")
            sorted.sort((a, b) => a.author.localeCompare(b.author));
        else if (sort === "rating")
            sorted.sort((a, b) => b.rating - a.rating);
        else if (sort === "progress")
            sorted.sort((a, b) => progressOf(b) - progressOf(a));
        else
            sorted.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
        return sorted;
    }, [books, query, statusFilter, shelfFilter, sort]);
    const goLibrary = (status, shelf = "all") => {
        setStatusFilter(status);
        setShelfFilter(shelf);
        setView("library");
    };
    const hero = stats.reading[0] ?? null;
    const hasSample = books.some((b) => b.isSample);
    return (<div className="min-h-dvh" style={{ background: "var(--bg)", color: "var(--text)" }}>
            <div className="flex w-full">
        {/* Sidebar (desktop) */}
        <aside data-mini={mini} className="side sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r px-5 pb-6 pt-safe lg:flex" style={{ borderColor: "var(--border)" }}>
          <div className="brand flex items-center gap-3 pt-5">
            <span className="grid h-11 w-11 place-items-center rounded-2xl" style={{ background: "var(--text)", color: "var(--bg)" }}>
              <BookOpen size={21} aria-hidden="true"/>
            </span>
            <div className="lbl">
              <p className="font-display text-xl font-semibold leading-none">Book Tracker</p>
              <p className="mt-1 text-xs" style={{ color: "var(--dim)" }}>Your reading journal</p>
            </div>
            <button type="button" className="side-toggle" onClick={() => setMini(!mini)} aria-expanded={!mini} aria-label={mini ? "Expand sidebar" : "Collapse sidebar"} title={mini ? "Expand sidebar" : "Collapse sidebar"}>
              {mini ? <PanelLeftOpen size={18} aria-hidden="true"/> : <PanelLeftClose size={18} aria-hidden="true"/>}
            </button>
          </div>
          <nav aria-label="Main" className="relative mt-6 space-y-1">
            <span aria-hidden="true" className="nav-pill" style={{ transform: `translateY(${NAV.findIndex((n) => n.view === view) * 3}rem)` }}/>
            {NAV.map(({ view: v, label, icon: Icon }) => (<button key={v} type="button" onClick={() => setView(v)} aria-current={view === v ? "page" : undefined} title={mini ? label : undefined} aria-label={label} className="relative h-11 flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[0.95rem] font-medium transition-colors" style={{ color: view === v ? "var(--text)" : "var(--dim)" }}>
                <Icon size={19} aria-hidden="true" className="shrink-0" style={view === v ? { color: "var(--accent)" } : undefined}/>
                <span className="lbl">{label}</span>
                {v === "library" && <span className="lbl ml-auto text-xs font-semibold" style={{ color: "var(--dim)" }}>{books.length}</span>}
              </button>))}
          </nav>
          
          <div className="mt-auto flex items-center gap-3 pt-4">
            <span className="font-display grid h-11 w-11 place-items-center rounded-full text-lg font-semibold" style={{ background: "var(--accent-soft)", color: "var(--accent-strong)" }} aria-hidden="true">S</span>
            <div className="lbl min-w-0">
              <p className="truncate font-semibold">Soumen</p>
              <p className="flex items-center gap-1 text-xs font-semibold" style={{ color: "var(--accent)" }}>
                <Crown size={12} aria-hidden="true"/> {settings.plan === "pro" ? "Pro plan" : "Free plan"}
              </p>
            </div>
          </div>
        </aside>

        {/* Main column */}
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 border-b px-4 pb-3 pt-safe sm:px-6 lg:px-8" style={{ borderColor: "var(--border)", background: "color-mix(in srgb, var(--bg) 88%, transparent)", backdropFilter: "blur(10px)" }}>
            <div className="mx-auto flex max-w-[1216px] items-center gap-2.5 pt-3">
              <span className="font-display grid h-10 w-10 shrink-0 place-items-center rounded-full font-semibold lg:hidden" style={{ background: "var(--accent-soft)", color: "var(--accent-strong)" }} aria-hidden="true">S</span>
              <button type="button" onClick={() => setPaletteOpen(true)} aria-label="Search books and actions (Command K)" className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-[0.95rem] sm:max-w-md" style={{ borderColor: "var(--border)", background: "var(--surface)", color: "var(--dim)" }}>
                <Search size={17} aria-hidden="true" className="shrink-0"/>
                <span className="truncate">Search your books</span>
                <kbd className="ml-auto hidden shrink-0 items-center gap-0.5 rounded-md border px-1.5 py-0.5 text-[0.68rem] font-semibold sm:inline-flex" style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}>
                  <Command size={11} aria-hidden="true"/>K
                </kbd>
              </button>
              <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold" style={{ background: "var(--accent-soft)", color: "var(--accent-strong)" }} aria-label={`${stats.streak} day reading streak`}>
                <Flame size={16} aria-hidden="true"/> {stats.streak}
              </span>
              <button type="button" className="btn-ghost shrink-0 !px-3" aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                {theme === "dark" ? <Sun size={18} aria-hidden="true"/> : <Moon size={18} aria-hidden="true"/>}
              </button>
              <button type="button" className="btn-accent hidden shrink-0 sm:inline-flex" onClick={() => { setFormError(""); setAddOpen(true); }}>
                <Plus size={18} aria-hidden="true"/> Add book
              </button>
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1280px] px-4 pb-32 pt-6 sm:px-6 lg:px-8 lg:pb-14">
            <div key={view} className="page">
            {view === "dashboard" && (<Dashboard hero={hero} books={books} sessions={sessions} stats={stats} settings={settings} hasSample={hasSample} onLog={(b) => { setFormError(""); setLogging(b); }} onOpen={(b) => setSelectedId(b.id)} onAdd={() => { setFormError(""); setAddOpen(true); }} onGoLibrary={goLibrary} onGo={setView} onStart={(b) => setStatus.mutate({ id: b.id, status: "reading" })}/>)}
            {view === "library" && (<section aria-labelledby="library-heading" className="rise">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h1 id="library-heading" className="font-display text-3xl font-semibold sm:text-4xl">Your library</h1>
                    <p className="mt-1 text-[0.95rem]" style={{ color: "var(--dim)" }}>
                      {books.length} books · {stats.reading.length} in progress · {stats.completed.length} finished
                    </p>
                  </div>
                  <div className="flex rounded-xl border p-1" style={{ borderColor: "var(--border)", background: "var(--surface)" }} role="group" aria-label="Library layout">
                    <button type="button" aria-label="Grid view" aria-pressed={layout === "grid"} onClick={() => setLayout("grid")} className="grid h-9 w-10 place-items-center rounded-lg" style={layout === "grid" ? { background: "var(--surface-2)" } : undefined}>
                      <LayoutGrid size={17} aria-hidden="true"/>
                    </button>
                    <button type="button" aria-label="List view" aria-pressed={layout === "list"} onClick={() => setLayout("list")} className="grid h-9 w-10 place-items-center rounded-lg" style={layout === "list" ? { background: "var(--surface-2)" } : undefined}>
                      <List size={17} aria-hidden="true"/>
                    </button>
                  </div>
                </div>

                <div className="mt-5 flex flex-col gap-3">
                  <div className="relative">
                    <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--dim)" }} aria-hidden="true"/>
                    <label htmlFor="library-search" className="sr-only">Search your library</label>
                    <input id="library-search" className="input !pl-10" placeholder="Search title, author, or genre…" value={query} onChange={(e) => setQuery(e.target.value)}/>
                  </div>
                  <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filter by status">
                    {[["all", `All (${books.length})`], ["reading", `Reading (${stats.reading.length})`],
                ["wishlist", `Want to read (${stats.wishlist.length})`], ["completed", `Completed (${stats.completed.length})`]].map(([s, label]) => (<button key={s} type="button" className="chip" data-active={statusFilter === s} aria-pressed={statusFilter === s} onClick={() => setStatusFilter(s)}>{label}</button>))}
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:max-w-md">
                    <div>
                      <label htmlFor="shelf-filter" className="sr-only">Filter by shelf</label>
                      <select id="shelf-filter" className="input" value={shelfFilter} onChange={(e) => setShelfFilter(e.target.value)}>
                        <option value="all">All shelves</option>
                        {shelves.map((s) => (<option key={s} value={s}>{s}</option>))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="sort-books" className="sr-only">Sort books</label>
                      <select id="sort-books" className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
                        <option value="recent">Recently updated</option>
                        <option value="title">Title A–Z</option>
                        <option value="author">Author A–Z</option>
                        <option value="rating">Highest rated</option>
                        <option value="progress">Most progress</option>
                      </select>
                    </div>
                  </div>
                </div>

                {filtered.length === 0 ? (<div className="card mt-6 px-6 py-14 text-center">
                    <BookOpen size={36} className="mx-auto" style={{ color: "var(--accent)" }} aria-hidden="true"/>
                    <h2 className="font-display mt-3 text-2xl font-semibold">
                      {books.length === 0 ? "Your shelves are empty" : "Nothing matches that"}
                    </h2>
                    <p className="mx-auto mt-2 max-w-sm text-[0.95rem]" style={{ color: "var(--dim)" }}>
                      {books.length === 0
                    ? "Add the book on your nightstand and start your first streak today."
                    : "Try a different search, or clear the filters to see everything."}
                    </p>
                    {books.length === 0 ? (<button type="button" className="btn-accent mt-5" onClick={() => { setFormError(""); setAddOpen(true); }}>
                        <Plus size={17} aria-hidden="true"/> Add your first book
                      </button>) : (<button type="button" className="btn-accent mt-5" onClick={() => { setQuery(""); setStatusFilter("all"); setShelfFilter("all"); }}>
                        Clear filters
                      </button>)}
                  </div>) : layout === "grid" ? (<ul className="mt-5 grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6" aria-label="Books">
                    {filtered.map((b) => (<li key={b.id}>
                        <BookCard book={b} onOpen={() => setSelectedId(b.id)} onLog={() => { setFormError(""); setLogging(b); }}/>
                      </li>))}
                  </ul>) : (<ul className="mt-6 space-y-3" aria-label="Books">
                    {filtered.map((b) => (<li key={b.id} className="card flex items-center gap-4 p-3.5">
                        <button type="button" className="w-12 shrink-0" aria-label={`Open ${b.title}`} onClick={() => setSelectedId(b.id)}>
                          <BookCover book={b} size="sm"/>
                        </button>
                        <div className="min-w-0 flex-1">
                          <button type="button" className="block max-w-full truncate text-left font-semibold hover:underline" onClick={() => setSelectedId(b.id)}>{b.title}</button>
                          <p className="truncate text-sm" style={{ color: "var(--dim)" }}>{b.author} · {b.genre} · {b.shelf}</p>
                          {b.status === "reading" && (<div className="mt-2 flex items-center gap-2">
                              <div className="max-w-44 flex-1"><ProgressBar value={progressOf(b)} label={`Progress in ${b.title}`}/></div>
                              <span className="text-xs font-semibold" style={{ color: "var(--dim)" }}>{progressOf(b)}%</span>
                            </div>)}
                        </div>
                        <span className="hidden shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold sm:inline-block" style={{ background: "var(--accent-soft)", color: "var(--accent-strong)" }}>{STATUS_LABEL[b.status]}</span>
                        {b.rating > 0 && <span className="hidden shrink-0 md:block"><Stars value={b.rating} size={14}/></span>}
                      </li>))}
                  </ul>)}
              </section>)}
            {view === "shelves" && (<Shelves books={books} shelves={shelves} onOpen={(b) => setSelectedId(b.id)} onShelf={(s) => goLibrary("all", s)} onAdd={() => { setFormError(""); setAddOpen(true); }}/>)}
            {view === "stats" && <Stats books={books} sessions={sessions} stats={stats} settings={settings}/>}
            {view === "goals" && (<Goals stats={stats} settings={settings} sessions={sessions} onSave={(goalBooks, dailyGoalPages) => updateSettings.mutate({ goalBooks, dailyGoalPages, plan: settings.plan === "pro" ? "pro" : "free" })} saving={updateSettings.isPending}/>)}
            {view === "discover" && (<Discover books={books} onAdd={(s) => addBook.mutate({
                title: s.title, author: s.author, status: "wishlist", genre: s.genre, shelf: "General",
                totalPages: String(s.totalPages), currentPage: "0", rating: 0, notes: "", coverStyle: s.coverStyle,
            })} adding={addBook.isPending}/>)}
            {view === "settings" && (<SettingsView settings={settings} theme={theme} hasSample={hasSample} books={books} onTheme={setTheme} onPlan={(plan) => { updateSettings.mutate({ goalBooks: settings.goalBooks, dailyGoalPages: settings.dailyGoalPages, plan }); showToast(plan === "pro" ? "Welcome to Pro, Soumen." : "Switched to the Free plan."); }} onClearSample={() => clearSample.mutate()} clearing={clearSample.isPending}/>)}
            </div>
          </main>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t pb-safe lg:hidden" style={{ borderColor: "var(--border)", background: "color-mix(in srgb, var(--surface) 94%, transparent)", backdropFilter: "blur(12px)" }}>
        <div className="mx-auto grid max-w-lg grid-cols-5 items-end px-2 pt-1.5">
          {[["dashboard", "Home", LayoutDashboard], ["library", "Library", LibraryBig]].map(([v, label, Icon]) => (<button key={v} type="button" onClick={() => setView(v)} aria-current={view === v ? "page" : undefined} className="flex flex-col items-center gap-0.5 rounded-xl py-2 text-[0.7rem] font-semibold" style={{ color: view === v ? "var(--accent)" : "var(--dim)" }}>
              <Icon size={21} aria-hidden="true"/>{label}
            </button>))}
          <button type="button" aria-label="Add a book" onClick={() => { setFormError(""); setAddOpen(true); }} className="mx-auto -mt-6 grid h-14 w-14 place-items-center rounded-full shadow-lg transition-transform active:scale-95" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>
            <Plus size={26} aria-hidden="true"/>
          </button>
          <button type="button" onClick={() => setView("stats")} aria-current={view === "stats" ? "page" : undefined} className="flex flex-col items-center gap-0.5 rounded-xl py-2 text-[0.7rem] font-semibold" style={{ color: view === "stats" ? "var(--accent)" : "var(--dim)" }}>
            <BarChart3 size={21} aria-hidden="true"/>Stats
          </button>
          <button type="button" onClick={() => setMenuOpen(true)} aria-label="More sections" className="flex flex-col items-center gap-0.5 rounded-xl py-2 text-[0.7rem] font-semibold" style={{ color: "var(--dim)" }}>
            <Menu size={21} aria-hidden="true"/>More
          </button>
        </div>
      </nav>

      {menuOpen && (<Modal title="Explore" onClose={() => setMenuOpen(false)}>
          <nav aria-label="More sections" className="space-y-1.5">
            {NAV.map(({ view: v, label, icon: Icon }) => (<button key={v} type="button" onClick={() => { setView(v); setMenuOpen(false); }} className="flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-left font-medium" style={view === v ? { background: "var(--accent-soft)", color: "var(--accent-strong)" } : { background: "var(--surface-2)" }}>
                <Icon size={19} aria-hidden="true"/>{label}
                <ChevronRight size={16} className="ml-auto" aria-hidden="true"/>
              </button>))}
          </nav>
        </Modal>)}

      {paletteOpen && (<CommandPalette books={books} onClose={() => setPaletteOpen(false)} onOpenBook={(b) => { setPaletteOpen(false); setSelectedId(b.id); }} onAction={(action) => {
                setPaletteOpen(false);
                if (action === "add") {
                    setFormError("");
                    setAddOpen(true);
                }
                else if (action === "log" && hero) {
                    setFormError("");
                    setLogging(hero);
                }
                else
                    setView(action);
            }}/>)}

      {addOpen && (<Modal title="Add a book" onClose={() => setAddOpen(false)} wide>
          <BookForm initial={{ title: "", author: "", status: "wishlist", genre: "Fiction", shelf: shelves[0] ?? "General", totalPages: "300", currentPage: "0", rating: 0, notes: "", coverStyle: books.length % COVERS.length }} shelves={shelves} submitLabel="Add to library" pending={addBook.isPending} serverError={formError} onSubmit={(v) => addBook.mutate(v)} onCancel={() => setAddOpen(false)}/>
        </Modal>)}
      {editing && (<Modal title="Edit book" onClose={() => setEditing(null)} wide>
          <BookForm initial={{
                title: editing.title, author: editing.author, status: editing.status, genre: editing.genre,
                shelf: editing.shelf, totalPages: String(editing.totalPages), currentPage: String(editing.currentPage),
                rating: editing.rating, notes: editing.notes, coverStyle: editing.coverStyle,
            }} shelves={shelves} submitLabel="Save changes" pending={updateBook.isPending} serverError={formError} onSubmit={(v) => updateBook.mutate({ id: editing.id, v })} onCancel={() => setEditing(null)}/>
        </Modal>)}
      {logging && (<Modal title="Log today's pages" onClose={() => setLogging(null)}>
          <LogPagesForm book={logging} pending={logPages.isPending} serverError={formError} onSubmit={(pages, minutes) => logPages.mutate({ book: logging, pages, minutes })} onCancel={() => setLogging(null)}/>
        </Modal>)}
      {selected && (<BookDetail book={selected} sessions={sessions.filter((s) => s.bookId === selected.id)} onClose={() => setSelectedId(null)} onLog={() => { setFormError(""); setLogging(selected); }} onEdit={() => { setFormError(""); setEditing(selected); }} onDelete={() => deleteBook.mutate(selected)} onStatus={(status) => setStatus.mutate({ id: selected.id, status })} onQuickUpdate={(b) => quickUpdate.mutate(b)}/>)}

      {toast && (<div role="status" className="toast-in fixed inset-x-4 bottom-24 z-[60] mx-auto flex max-w-md items-center gap-3 rounded-2xl px-4 py-3.5 shadow-2xl lg:bottom-8" style={{ background: "var(--text)", color: "var(--bg)" }}>
          <Check size={18} aria-hidden="true" className="shrink-0"/>
          <p className="min-w-0 flex-1 text-sm font-medium">{toast.message}</p>
          {toast.undo && (<button type="button" className="shrink-0 rounded-lg px-3 py-1.5 text-sm font-bold underline underline-offset-2" onClick={() => { toast.undo?.(); setToast(null); }}>Undo</button>)}
          <button type="button" aria-label="Dismiss notification" className="shrink-0 rounded-lg p-1.5" onClick={() => setToast(null)}>
            <X size={16} aria-hidden="true"/>
          </button>
        </div>)}
    </div>);
}
function BookCard({ book, onOpen, onLog }) {
    return (<article className="group">
      <button type="button" onClick={onOpen} aria-label={`Open ${book.title} by ${book.author}`} className="block w-full text-left transition-transform duration-300 group-hover:-translate-y-1.5">
        <BookCover book={book}/>
      </button>
      <h3 className="mt-3 line-clamp-2 font-semibold leading-snug">
        <button type="button" onClick={onOpen} className="text-left hover:underline">{book.title}</button>
      </h3>
      <p className="mt-0.5 truncate text-sm" style={{ color: "var(--dim)" }}>{book.author}</p>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="rounded-full px-2 py-0.5 text-[0.7rem] font-bold" style={{ background: "var(--accent-soft)", color: "var(--accent-strong)" }}>{STATUS_LABEL[book.status]}</span>
        {book.rating > 0 && <Stars value={book.rating} size={13}/>}
      </div>
      {book.status === "reading" && (<div className="mt-2.5">
          <div className="flex items-center gap-2">
            <div className="flex-1"><ProgressBar value={progressOf(book)} label={`Progress in ${book.title}`}/></div>
            <span className="text-xs font-bold">{progressOf(book)}%</span>
          </div>
          <button type="button" onClick={onLog} aria-label={`Log pages for ${book.title}`} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold" style={{ color: "var(--accent)" }}>
            <Plus size={15} aria-hidden="true"/> Log pages
          </button>
        </div>)}
    </article>);
}
function StatCard({ icon: Icon, label, value, sub }) {
    return (<div className="card px-4 py-3">
      <p className="font-display text-3xl font-medium leading-none">{value}</p>
      <p className="mt-1.5 text-sm font-semibold">{label}</p>
      <p className="text-sm" style={{ color: "var(--dim)" }}>{sub}</p>
    </div>);
}
function Shelves({ books, shelves, onOpen, onShelf, onAdd }) {
    return (<section aria-labelledby="shelves-heading" className="rise">
      <h1 id="shelves-heading" className="font-display text-3xl font-semibold sm:text-4xl">Shelves</h1>
      <p className="mt-1 text-[0.95rem]" style={{ color: "var(--dim)" }}>Your library, arranged the way you think about it.</p>
      {shelves.length === 0 ? (<div className="card mt-6 px-6 py-14 text-center">
          <Layers size={36} className="mx-auto" style={{ color: "var(--accent)" }} aria-hidden="true"/>
          <h2 className="font-display mt-3 text-2xl font-semibold">No shelves yet</h2>
          <p className="mx-auto mt-2 max-w-sm" style={{ color: "var(--dim)" }}>Add a book and give it a shelf — “Growth”, “Evening reads”, whatever fits.</p>
          <button type="button" className="btn-accent mt-5" onClick={onAdd}><Plus size={17} aria-hidden="true"/> Add a book</button>
        </div>) : shelves.map((shelf) => {
            const shelfBooks = books.filter((b) => b.shelf === shelf);
            return (<section key={shelf} aria-labelledby={`shelf-${shelf}`} className="mt-9">
            <div className="flex items-baseline gap-3">
              <h2 id={`shelf-${shelf}`} className="font-display text-2xl font-semibold">{shelf}</h2>
              <span className="text-sm" style={{ color: "var(--dim)" }}>{shelfBooks.length} book{shelfBooks.length === 1 ? "" : "s"}</span>
              <button type="button" className="ml-auto inline-flex items-center gap-1 text-sm font-semibold" style={{ color: "var(--accent)" }} onClick={() => onShelf(shelf)} aria-label={`View ${shelf} shelf in library`}>
                View shelf <ChevronRight size={15} aria-hidden="true"/>
              </button>
            </div>
            <ul className="no-scrollbar -mx-4 mt-4 flex gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0" aria-label={`${shelf} books`}>
              {shelfBooks.map((b) => (<li key={b.id} className="w-28 shrink-0 sm:w-36">
                  <button type="button" onClick={() => onOpen(b)} aria-label={`Open ${b.title} by ${b.author}`} className="block w-full text-left transition-transform duration-300 hover:-translate-y-1.5">
                    <BookCover book={b}/>
                  </button>
                  <p className="mt-2 line-clamp-2 text-sm font-semibold leading-snug">{b.title}</p>
                  <p className="truncate text-xs" style={{ color: "var(--dim)" }}>{STATUS_LABEL[b.status]}{b.status === "reading" ? ` · ${progressOf(b)}%` : ""}</p>
                </li>))}
            </ul>
            <div className="h-2 rounded-full" style={{ background: "linear-gradient(180deg, var(--surface-2), var(--border))" }} aria-hidden="true"/>
          </section>);
        })}
    </section>);
}
function Stats({ books, sessions, stats, settings }) {
    const genres = useMemo(() => {
        const counts = new Map();
        for (const b of books)
            counts.set(b.genre, (counts.get(b.genre) ?? 0) + 1);
        return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
    }, [books]);
    const maxGenre = Math.max(1, ...genres.map(([, n]) => n));
    const last30 = sessions.filter((s) => s.sessionDate >= dateKey(addDays(new Date(), -29)));
    const pages30 = last30.reduce((a, s) => a + s.pages, 0);
    const activeDays30 = new Set(last30.map((s) => s.sessionDate)).size;
    return (<section aria-labelledby="stats-heading" className="rise">
      <h1 id="stats-heading" className="font-display text-3xl font-semibold sm:text-4xl">Reading stats</h1>
      <p className="mt-1 text-[0.95rem]" style={{ color: "var(--dim)" }}>The story your reading habit is telling.</p>
      <div className="mt-6 grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <StatCard icon={Flame} label="Current streak" value={`${stats.streak} days`} sub={`Best ever: ${stats.best} days`}/>
        <StatCard icon={TrendingUp} label="Pages, last 30 days" value={pages30.toLocaleString()} sub={`${activeDays30} active days`}/>
        <StatCard icon={Zap} label="Daily average" value={`${activeDays30 ? Math.round(pages30 / activeDays30) : 0} pages`} sub={`Goal: ${settings.dailyGoalPages} pages`}/>
        <StatCard icon={Star} label="Average rating" value={stats.avgRating ? stats.avgRating.toFixed(1) : "—"} sub={`${books.filter((b) => b.rating > 0).length} books rated`}/>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-5">
        <section aria-labelledby="heatmap-heading" className="card p-4 sm:p-5 xl:col-span-3">
          <h2 id="heatmap-heading" className="font-display text-xl font-semibold">Last 14 weeks</h2>
          <p className="mb-4 mt-1 text-sm" style={{ color: "var(--dim)" }}>Every square is a day. Darker means more pages.</p>
          <Heatmap sessions={sessions}/>
        </section>
        <section aria-labelledby="genres-heading" className="card p-4 sm:p-5 xl:col-span-2">
          <h2 id="genres-heading" className="font-display text-xl font-semibold">What you read</h2>
          {genres.length === 0 ? (<p className="mt-3 text-[0.95rem]" style={{ color: "var(--dim)" }}>Add some books to see your genre mix.</p>) : (<ul className="mt-4 space-y-3.5">
              {genres.map(([genre, n]) => (<li key={genre}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-medium">{genre}</span>
                    <span className="text-sm" style={{ color: "var(--dim)" }}>{n} book{n === 1 ? "" : "s"}</span>
                  </div>
                  <div className="mt-1.5"><ProgressBar value={(n / maxGenre) * 100} label={`${genre}: ${n} books`}/></div>
                </li>))}
            </ul>)}
        </section>
      </div>
      <section aria-labelledby="stats-week-heading" className="card mt-6 p-4 sm:p-5">
        <h2 id="stats-week-heading" className="font-display mb-4 text-xl font-semibold">This week, day by day</h2>
        <WeeklyChart sessions={sessions} dailyGoal={settings.dailyGoalPages}/>
      </section>
      <section aria-labelledby="finished-heading" className="mt-8">
        <h2 id="finished-heading" className="font-display text-2xl font-semibold">Finished shelf</h2>
        {stats.completed.length === 0 ? (<p className="mt-2 text-[0.95rem]" style={{ color: "var(--dim)" }}>Finish a book and it takes its place here, with your rating.</p>) : (<ul className="mt-4 grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            {stats.completed.map((b) => (<li key={b.id}>
                <BookCover book={b}/>
                <p className="mt-2 line-clamp-2 text-sm font-semibold leading-snug">{b.title}</p>
                {b.rating > 0 && <span className="mt-0.5 block"><Stars value={b.rating} size={13}/></span>}
              </li>))}
          </ul>)}
      </section>
    </section>);
}
function Goals({ stats, settings, sessions, onSave, saving }) {
    const [goalBooks, setGoalBooks] = useState(String(settings.goalBooks));
    const [daily, setDaily] = useState(String(settings.dailyGoalPages));
    const [error, setError] = useState("");
    const [saved, setSaved] = useState(false);
    useEffect(() => { setGoalBooks(String(settings.goalBooks)); setDaily(String(settings.dailyGoalPages)); }, [settings.goalBooks, settings.dailyGoalPages]);
    const goalPct = settings.goalBooks > 0 ? (stats.finishedThisYear / settings.goalBooks) * 100 : 0;
    const milestones = [7, 30, 100, 365];
    const handle = (e) => {
        e.preventDefault();
        const g = Number(goalBooks);
        const d = Number(daily);
        if (!g || g < 1) {
            setError("Yearly goal must be at least 1 book.");
            return;
        }
        if (!d || d < 1) {
            setError("Daily goal must be at least 1 page.");
            return;
        }
        setError("");
        setSaved(true);
        onSave(Math.round(g), Math.round(d));
        window.setTimeout(() => setSaved(false), 2500);
    };
    return (<section aria-labelledby="goals-heading" className="rise">
      <h1 id="goals-heading" className="font-display text-3xl font-semibold sm:text-4xl">Goals</h1>
      <p className="mt-1 text-[0.95rem]" style={{ color: "var(--dim)" }}>Small pages, compounded daily.</p>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="card flex flex-col items-center gap-5 p-6 text-center sm:flex-row sm:text-left" aria-labelledby="year-goal-heading">
          <Ring value={goalPct} size={150} label={`${Math.round(goalPct)}%`} sub={`${stats.finishedThisYear} of ${settings.goalBooks} books`}/>
          <div>
            <h2 id="year-goal-heading" className="font-display text-2xl font-semibold">{new Date().getFullYear()} reading challenge</h2>
            <p className="mt-1.5 text-[0.95rem]" style={{ color: "var(--dim)" }}>
              {stats.finishedThisYear >= settings.goalBooks
            ? "Challenge complete. Raise the bar below."
            : `${settings.goalBooks - stats.finishedThisYear} books left. At ${settings.dailyGoalPages} pages a day, that's roughly ${Math.ceil(((settings.goalBooks - stats.finishedThisYear) * 320) / settings.dailyGoalPages)} reading days.`}
            </p>
            <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: "var(--accent)" }}>
              <CalendarDays size={15} aria-hidden="true"/> {stats.todayPages}/{settings.dailyGoalPages} pages today
            </p>
          </div>
        </section>
        <section className="card p-6" aria-labelledby="milestones-heading">
          <h2 id="milestones-heading" className="font-display text-2xl font-semibold">Streak milestones</h2>
          <ul className="mt-4 space-y-3">
            {milestones.map((m) => {
            const reached = stats.best >= m;
            return (<li key={m} className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full" style={reached ? { background: "var(--accent)", color: "var(--on-accent)" } : { background: "var(--surface-2)", color: "var(--dim)" }}>
                    {reached ? <Check size={18} aria-hidden="true"/> : <Flame size={18} aria-hidden="true"/>}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{m}-day streak {reached ? "· unlocked" : ""}</p>
                    <div className="mt-1"><ProgressBar value={(Math.min(stats.streak, m) / m) * 100} label={`Progress to ${m} day streak`}/></div>
                  </div>
                  <span className="text-sm font-semibold" style={{ color: "var(--dim)" }}>{Math.min(stats.streak, m)}/{m}</span>
                </li>);
        })}
          </ul>
          <p className="mt-4 text-sm" style={{ color: "var(--dim)" }}>
            {sessions.length} reading sessions logged all-time · {stats.totalPages.toLocaleString()} pages
          </p>
        </section>
      </div>
      <form onSubmit={handle} noValidate className="card mt-6 p-6" aria-labelledby="edit-goals-heading">
        <h2 id="edit-goals-heading" className="font-display text-2xl font-semibold">Adjust your goals</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="goal-books" className="mb-1.5 block text-sm font-semibold">Books this year</label>
            <input id="goal-books" className="input" inputMode="numeric" value={goalBooks} onChange={(e) => setGoalBooks(e.target.value)}/>
          </div>
          <div>
            <label htmlFor="goal-daily" className="mb-1.5 block text-sm font-semibold">Pages per day</label>
            <input id="goal-daily" className="input" inputMode="numeric" value={daily} onChange={(e) => setDaily(e.target.value)}/>
          </div>
        </div>
        {error && <p role="alert" className="mt-3 text-sm font-medium" style={{ color: "var(--bad)" }}>{error}</p>}
        <button type="submit" className="btn-accent mt-5" disabled={saving}>
          {saving ? "Saving…" : saved ? "Goals saved" : "Save goals"}
        </button>
      </form>
    </section>);
}
function Discover({ books, onAdd, adding }) {
    const owned = new Set(books.map((b) => b.title.toLowerCase()));
    return (<section aria-labelledby="discover-heading" className="rise">
      <h1 id="discover-heading" className="font-display text-3xl font-semibold sm:text-4xl">Discover</h1>
      <p className="mt-1 max-w-xl text-[0.95rem]" style={{ color: "var(--dim)" }}>
        Hand-picked suggestions for your shelves. In the full product these come from your taste profile; in this prototype they're a curated starter list.
      </p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {SUGGESTIONS.map((s) => {
            const inLibrary = owned.has(s.title.toLowerCase());
            return (<li key={s.title} className="card flex gap-4 p-4">
              <div className="w-20 shrink-0 sm:w-24">
                <BookCover book={{ title: s.title, author: s.author, coverStyle: s.coverStyle }}/>
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-lg font-semibold leading-snug">{s.title}</h2>
                <p className="text-sm" style={{ color: "var(--dim)" }}>{s.author} · {s.genre} · {s.totalPages} pp</p>
                <p className="mt-2 line-clamp-3 text-sm" style={{ color: "var(--dim)" }}>{s.blurb}</p>
                <button type="button" disabled={inLibrary || adding} onClick={() => onAdd(s)} aria-label={inLibrary ? `${s.title} is already in your library` : `Add ${s.title} to Want to read`} className={inLibrary ? "btn-ghost mt-3 !py-2 text-sm" : "btn-accent mt-3 !py-2 text-sm"}>
                  {inLibrary ? <><Check size={15} aria-hidden="true"/> In your library</> : <><Bookmark size={15} aria-hidden="true"/> Want to read</>}
                </button>
              </div>
            </li>);
        })}
      </ul>
    </section>);
}
function SettingsView({ settings, theme, hasSample, books, onTheme, onPlan, onClearSample, clearing }) {
    const [confirmClear, setConfirmClear] = useState(false);
    const exportJson = () => {
        const blob = new Blob([JSON.stringify(books, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "book-tracker-library.json";
        a.click();
        URL.revokeObjectURL(url);
    };
    const plans = [
        {
            id: "free", name: "Free", price: "$0", per: "forever",
            features: ["Up to 100 books", "Wishlist, Reading & Completed", "Page progress & ratings", "Daily streak"],
        },
        {
            id: "pro", name: "Pro", price: "$5", per: "per month",
            features: ["Unlimited books & shelves", "Advanced stats & heatmaps", "Yearly goals & milestones", "AI recommendations", "Year in Reading card", "Priority support"],
        },
    ];
    return (<section aria-labelledby="settings-heading" className="rise">
      <h1 id="settings-heading" className="font-display text-3xl font-semibold sm:text-4xl">Settings & Pro</h1>
      <p className="mt-1 text-[0.95rem]" style={{ color: "var(--dim)" }}>Make it yours, Soumen.</p>

      <h2 className="font-display mt-8 text-2xl font-semibold">Your plan</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {plans.map((plan) => {
            const current = settings.plan === plan.id;
            return (<article key={plan.id} className="card relative p-6" style={plan.id === "pro" ? { borderColor: "var(--accent)", borderWidth: 2 } : undefined}>
              {plan.id === "pro" && (<span className="absolute -top-3 right-5 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>
                  <Crown size={12} aria-hidden="true"/> Recommended
                </span>)}
              <h3 className="font-display text-xl font-semibold">{plan.name}</h3>
              <p className="mt-2"><span className="font-display text-4xl font-semibold">{plan.price}</span>
                <span className="ml-1.5 text-sm" style={{ color: "var(--dim)" }}>{plan.per}</span></p>
              <ul className="mt-4 space-y-2.5">
                {plan.features.map((f) => (<li key={f} className="flex items-start gap-2.5 text-[0.95rem]">
                    <Check size={17} className="mt-0.5 shrink-0" style={{ color: "var(--accent)" }} aria-hidden="true"/>{f}
                  </li>))}
              </ul>
              <button type="button" disabled={current} onClick={() => onPlan(plan.id)} aria-label={current ? `${plan.name} is your current plan` : `Switch to the ${plan.name} plan`} className={`${plan.id === "pro" ? "btn-accent" : "btn-ghost"} mt-6 w-full`}>
                {current ? "Current plan" : plan.id === "pro" ? "Upgrade to Pro" : "Switch to Free"}
              </button>
            </article>);
        })}
      </div>
      <p className="mt-3 text-sm" style={{ color: "var(--dim)" }}>Prototype billing — switching plans here doesn't charge anything.</p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <section className="card p-6" aria-labelledby="appearance-heading">
          <h2 id="appearance-heading" className="font-display text-xl font-semibold">Appearance</h2>
          <p className="mt-1 text-sm" style={{ color: "var(--dim)" }}>Ivory paper by day, warm ink by night.</p>
          <div className="mt-4 flex gap-2" role="group" aria-label="Theme">
            <button type="button" className="chip" data-active={theme === "light"} aria-pressed={theme === "light"} onClick={() => onTheme("light")}>
              <Sun size={15} aria-hidden="true"/> Light
            </button>
            <button type="button" className="chip" data-active={theme === "dark"} aria-pressed={theme === "dark"} onClick={() => onTheme("dark")}>
              <Moon size={15} aria-hidden="true"/> Dark
            </button>
          </div>
        </section>
        <section className="card p-6" aria-labelledby="data-heading">
          <h2 id="data-heading" className="font-display text-xl font-semibold">Your data</h2>
          <p className="mt-1 text-sm" style={{ color: "var(--dim)" }}>{books.length} books in your library.</p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button type="button" className="btn-ghost" onClick={exportJson}>
              <Download size={16} aria-hidden="true"/> Export library (JSON)
            </button>
            {hasSample && !confirmClear && (<button type="button" className="btn-ghost" onClick={() => setConfirmClear(true)}>
                <Trash2 size={16} aria-hidden="true"/> Remove sample books
              </button>)}
          </div>
          {hasSample && confirmClear && (<div className="mt-4 rounded-xl p-4" style={{ background: "var(--accent-soft)" }} role="alert">
              <p className="text-sm font-medium">Remove all sample books and their seeded reading history? Books you added yourself stay.</p>
              <div className="mt-3 flex gap-2.5">
                <button type="button" className="btn-accent !py-2 text-sm" disabled={clearing} onClick={() => { onClearSample(); setConfirmClear(false); }}>
                  {clearing ? "Removing…" : "Yes, remove samples"}
                </button>
                <button type="button" className="btn-ghost !py-2 text-sm" onClick={() => setConfirmClear(false)}>Keep them</button>
              </div>
            </div>)}
        </section>
      </div>
    </section>);
}
function BookDetail({ book, sessions, onClose, onLog, onEdit, onDelete, onStatus, onQuickUpdate }) {
    const [page, setPage] = useState(book.currentPage);
    const [notes, setNotes] = useState(book.notes);
    const [confirmDelete, setConfirmDelete] = useState(false);
    useEffect(() => { setPage(book.currentPage); }, [book.currentPage, book.id]);
    useEffect(() => { setNotes(book.notes); }, [book.notes, book.id]);
    useEffect(() => {
        const onKey = (e) => { if (e.key === "Escape")
            onClose(); };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);
    const pagesLogged = sessions.reduce((a, s) => a + s.pages, 0);
    return (<div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`${book.title} details`}>
      <button type="button" aria-label="Close book details" className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" onClick={onClose}/>
      <div className="drawer-in absolute inset-y-0 right-0 flex w-full max-w-md flex-col overflow-y-auto pb-safe shadow-2xl" style={{ background: "var(--surface)" }}>
        <div className="flex items-start justify-between gap-3 px-5 pt-safe">
          <span className="mt-4 rounded-full px-3 py-1 text-xs font-bold" style={{ background: "var(--accent-soft)", color: "var(--accent-strong)" }}>{STATUS_LABEL[book.status]}</span>
          <button type="button" aria-label="Close book details" onClick={onClose} className="mt-3 grid h-10 w-10 place-items-center rounded-full" style={{ background: "var(--surface-2)" }}>
            <X size={18} aria-hidden="true"/>
          </button>
        </div>
        <div className="px-5 pb-8 pt-2">
          <div className="mx-auto w-40 sm:w-48"><BookCover book={book} size="lg"/></div>
          <h2 className="font-display mt-5 text-center text-3xl font-semibold leading-tight">{book.title}</h2>
          <p className="mt-1.5 text-center" style={{ color: "var(--dim)" }}>by {book.author}</p>
          <div className="mt-3 flex justify-center">
            <Stars value={book.rating} size={22} onRate={(n) => onQuickUpdate({ ...book, rating: book.rating === n ? 0 : n })}/>
          </div>
          <dl className="mt-6 grid grid-cols-3 gap-3 text-center">
            {[[book.genre, "Genre"], [book.shelf, "Shelf"], [`${book.totalPages}`, "Pages"]].map(([v, l]) => (<div key={l} className="rounded-xl px-2 py-3" style={{ background: "var(--surface-2)" }}>
                <dt className="order-2 text-xs font-semibold" style={{ color: "var(--dim)" }}>{l}</dt>
                <dd className="truncate font-semibold">{v}</dd>
              </div>))}
          </dl>

          {book.status !== "wishlist" && (<section aria-labelledby="detail-progress" className="mt-6">
              <div className="flex items-baseline justify-between">
                <h3 id="detail-progress" className="font-semibold">Progress</h3>
                <p className="text-sm" style={{ color: "var(--dim)" }}>Page {page} of {book.totalPages} · {Math.round((page / book.totalPages) * 100)}%</p>
              </div>
              <label htmlFor="detail-page-slider" className="sr-only">Current page in {book.title}</label>
              <input id="detail-page-slider" type="range" min={0} max={book.totalPages} value={page} className="mt-3 w-full" onChange={(e) => setPage(Number(e.target.value))}/>
              <div className="mt-2 flex items-center gap-2.5">
                <label htmlFor="detail-page-input" className="text-sm font-medium">I'm on page</label>
                <input id="detail-page-input" inputMode="numeric" value={page} className="input !w-24 !py-2" onChange={(e) => setPage(Math.max(0, Math.min(book.totalPages, Number(e.target.value) || 0)))}/>
                <button type="button" className="btn-ghost !py-2 text-sm" disabled={page === book.currentPage} onClick={() => onQuickUpdate({
                ...book, currentPage: page,
                status: page >= book.totalPages ? "completed" : "reading",
            })}>
                  Save page
                </button>
              </div>
              {pagesLogged > 0 && <p className="mt-2 text-sm" style={{ color: "var(--dim)" }}>{pagesLogged} pages logged across {sessions.length} sessions.</p>}
            </section>)}

          <div className="mt-6 flex flex-col gap-2.5">
            {book.status === "wishlist" && (<button type="button" className="btn-accent w-full" onClick={() => onStatus("reading")}>
                <Play size={17} aria-hidden="true"/> Start reading
              </button>)}
            {book.status === "reading" && (<>
                <button type="button" className="btn-accent w-full" onClick={onLog}>
                  <Flame size={17} aria-hidden="true"/> Log pages
                </button>
                <button type="button" className="btn-ghost w-full" onClick={() => onStatus("completed")}>
                  <Check size={17} aria-hidden="true"/> Mark as completed
                </button>
              </>)}
            {book.status === "completed" && (<button type="button" className="btn-accent w-full" onClick={() => onStatus("reading")}>
                <RotateCcw size={17} aria-hidden="true"/> Re-read this book
              </button>)}
            {book.status !== "wishlist" && (<button type="button" className="btn-ghost w-full" onClick={() => onStatus("wishlist")}>
                <Bookmark size={16} aria-hidden="true"/> Move to Want to read
              </button>)}
          </div>

          <section aria-labelledby="detail-notes" className="mt-7">
            <h3 id="detail-notes" className="font-semibold">Your notes</h3>
            <label htmlFor="detail-notes-input" className="sr-only">Notes on {book.title}</label>
            <textarea id="detail-notes-input" className="input mt-2" rows={4} value={notes} placeholder="Quotes, thoughts, what to revisit…" onChange={(e) => setNotes(e.target.value)}/>
            <button type="button" className="btn-ghost mt-2.5 !py-2 text-sm" disabled={notes === book.notes} onClick={() => onQuickUpdate({ ...book, notes })}>
              Save notes
            </button>
          </section>

          <div className="mt-8 flex gap-2.5 border-t pt-5" style={{ borderColor: "var(--border)" }}>
            <button type="button" className="btn-ghost flex-1" onClick={onEdit}>
              <Pencil size={16} aria-hidden="true"/> Edit book
            </button>
            {!confirmDelete ? (<button type="button" className="btn-ghost flex-1" style={{ color: "var(--bad)" }} onClick={() => setConfirmDelete(true)}>
                <Trash2 size={16} aria-hidden="true"/> Delete
              </button>) : (<button type="button" className="btn-accent flex-1" style={{ background: "var(--bad)", color: "#fff" }} onClick={onDelete}>
                Confirm delete
              </button>)}
          </div>
          {confirmDelete && <p className="mt-2 text-center text-sm" style={{ color: "var(--dim)" }}>You'll get an undo option right after.</p>}
          {book.isSample && <p className="mt-4 text-center text-xs" style={{ color: "var(--dim)" }}>Part of the prototype sample library.</p>}
        </div>
      </div>
    </div>);
}
function CommandPalette({ books, onClose, onOpenBook, onAction }) {
    const [q, setQ] = useState("");
    const inputRef = useRef(null);
    useEffect(() => { inputRef.current?.focus(); }, []);
    const matches = books.filter((b) => !q.trim() ||
        b.title.toLowerCase().includes(q.toLowerCase()) || b.author.toLowerCase().includes(q.toLowerCase())).slice(0, 6);
    const actions = [
        { id: "add", label: "Add a new book", icon: Plus },
        { id: "log", label: "Log today's pages", icon: Flame },
        { id: "library", label: "Go to Library", icon: LibraryBig },
        { id: "stats", label: "Go to Stats", icon: BarChart3 },
        { id: "goals", label: "Go to Goals", icon: Target },
        { id: "discover", label: "Discover books", icon: Compass },
    ].filter((a) => !q.trim() || a.label.toLowerCase().includes(q.toLowerCase()));
    return (<div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[10dvh]" role="dialog" aria-modal="true" aria-label="Search and commands">
      <button type="button" aria-label="Close search" className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" onClick={onClose}/>
      <div className="modal-in card relative w-full max-w-xl overflow-hidden !p-0">
        <div className="flex items-center gap-3 border-b px-4" style={{ borderColor: "var(--border)" }}>
          <Search size={19} style={{ color: "var(--dim)" }} aria-hidden="true"/>
          <label htmlFor="palette-search" className="sr-only">Search books and actions</label>
          <input id="palette-search" ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search books or type an action…" className="min-h-14 flex-1 bg-transparent text-[1.02rem] outline-none"/>
          <kbd className="rounded-md border px-1.5 py-0.5 text-[0.68rem] font-semibold" style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}>ESC</kbd>
        </div>
        <div className="max-h-[55dvh] overflow-y-auto p-2">
          {matches.length > 0 && <p className="px-3 pb-1 pt-2 text-xs font-bold" style={{ color: "var(--dim)" }}>Books</p>}
          {matches.map((b) => (<button key={b.id} type="button" onClick={() => onOpenBook(b)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-[var(--surface-2)]">
              <span className="w-8 shrink-0"><BookCover book={b} size="sm"/></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{b.title}</span>
                <span className="block truncate text-sm" style={{ color: "var(--dim)" }}>{b.author} · {STATUS_LABEL[b.status]}</span>
              </span>
              <ChevronRight size={16} style={{ color: "var(--dim)" }} aria-hidden="true"/>
            </button>))}
          {actions.length > 0 && <p className="px-3 pb-1 pt-3 text-xs font-bold" style={{ color: "var(--dim)" }}>Actions</p>}
          {actions.map(({ id, label, icon: Icon }) => (<button key={id} type="button" onClick={() => onAction(id)} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left font-medium hover:bg-[var(--surface-2)]">
              <span className="grid h-8 w-8 place-items-center rounded-lg" style={{ background: "var(--accent-soft)", color: "var(--accent-strong)" }}>
                <Icon size={16} aria-hidden="true"/>
              </span>
              {label}
            </button>))}
          {matches.length === 0 && actions.length === 0 && (<p className="px-3 py-8 text-center text-[0.95rem]" style={{ color: "var(--dim)" }}>
              Nothing matches “{q}”. Try a title, an author, or “add”.
            </p>)}
        </div>
      </div>
    </div>);
}
