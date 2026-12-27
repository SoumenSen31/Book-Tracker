import { BookCover, COVERS } from "./BookCover.jsx";
import { WeeklyChart } from "./ui.jsx";
import { progressOf } from "../lib/books.js";

const day = (d) => new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" });

export function Dashboard({ hero, books, sessions, stats, settings, onLog, onOpen, onAdd, onGo }) {
  const left = Math.max(0, settings.dailyGoalPages - stats.todayPages);
  const others = stats.reading.filter((b) => b.id !== hero?.id);
  return (
    <div className="desk">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="font-display text-3xl">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</h1>
        <p className="dim">{left ? `${left} page${left === 1 ? "" : "s"} to today’s goal` : "Today’s goal is done"} · {stats.streak}-day streak</p>
      </header>

      <section className="rule grid gap-10 pt-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        {hero ? (
          <div className="flex gap-5 sm:gap-8">
            <button type="button" className="ribbon w-28 shrink-0 self-start sm:w-44" onClick={() => onOpen(hero)} aria-label={`Open ${hero.title}`}>
              <BookCover book={hero} size="lg" />
            </button>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-2xl leading-tight sm:text-4xl">{hero.title}</h2>
              <p className="dim mt-1">{hero.author}</p>
              <p className="mt-5"><span className="font-display text-4xl">{hero.totalPages - hero.currentPage}</span> <span className="dim">pages left</span></p>
              <div className="track mt-3" role="progressbar" aria-label="Reading progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progressOf(hero)}>
                <i style={{ width: `${progressOf(hero)}%` }} />
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <button type="button" className="btn-accent" onClick={() => onLog(hero)}>Log pages</button>
                <button type="button" className="btn-ghost" onClick={() => onOpen(hero)}>Details</button>
              </div>
              {others.map((b) => (
                <button key={b.id} type="button" className="rule row mt-2" onClick={() => onOpen(b)}>
                  <span className="truncate">{b.title}</span><span className="dim">{progressOf(b)}%</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <h2 className="font-display text-3xl">Nothing open right now</h2>
            <button type="button" className="btn-accent mt-4" onClick={onAdd}>Add a book</button>
          </div>
        )}
        <div>
          <div className="mb-4 flex justify-between"><h2 className="font-display text-xl">This week</h2><button type="button" className="link" onClick={() => onGo("stats")}>All stats</button></div>
          <WeeklyChart sessions={sessions} dailyGoal={settings.dailyGoalPages} />
        </div>
      </section>

      <section>
        <div className="flex items-baseline justify-between"><h2 className="font-display text-xl">Your shelf</h2><button type="button" className="link" onClick={() => onGo("library")}>Open library</button></div>
        <div className="shelf no-scrollbar">
          {books.map((b, i) => {
            const c = COVERS[b.coverStyle % COVERS.length];
            return (
              <button key={b.id} type="button" className="spine" title={`${b.title}, ${b.author}`} aria-label={`Open ${b.title}`} onClick={() => onOpen(b)}
                style={{ animationDelay: `${Math.min(i, 14) * 35}ms`, background: c.bg, color: c.ink, width: Math.min(64, 36 + b.totalPages / 28), height: 168 + ((b.title.length * 7) % 5) * 10 }}>
                <span>{b.title}</span>
                {b.status === "reading" && <i className="mark" />}
              </button>
            );
          })}
          <button type="button" className="spine add" onClick={onAdd} aria-label="Add a book">+</button>
        </div>
      </section>

      <section className="grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="font-display mb-2 text-xl">Recent sessions</h2>
          {sessions.slice(0, 4).map((s) => (
            <p key={s.id} className="rule row"><span className="truncate">{s.bookTitle || "A book"}</span><span className="dim shrink-0">{s.pages} pages · {day(s.sessionDate)}</span></p>
          ))}
        </div>
        <div>
          <h2 className="font-display mb-2 text-xl">So far</h2>
          {[["Books finished this year", `${stats.finishedThisYear} of ${settings.goalBooks}`], ["Pages logged", stats.totalPages.toLocaleString()], ["Reading time", `${Math.floor(stats.totalMinutes / 60)} h ${stats.totalMinutes % 60} min`], ["Longest streak", `${stats.best} days`]].map(([k, v]) => (
            <p key={k} className="rule row"><span>{k}</span><span className="dim">{v}</span></p>
          ))}
          <button type="button" className="link mt-2" onClick={() => onGo("goals")}>Change goals</button>
        </div>
      </section>
    </div>
  );
}
