import { useState } from "react";
import { Flame } from "lucide-react";
import { BookCover, COVERS } from "./BookCover.jsx";
import { ProgressBar, Stars } from "./ui.jsx";
import { progressOf } from "../lib/books.js";
// Add/Edit book form (inline validation — never fails silently) and the
// log-pages form that powers progress, streaks and stats.
const GENRES = ["Fiction", "Non-fiction", "Self-improvement", "Productivity", "History", "Science", "Psychology", "Technology", "Design", "Fantasy", "Sci-fi", "Poetry", "Biography", "Business"];
export function BookForm({ initial, shelves, submitLabel, pending, serverError, onSubmit, onCancel }) {
    const [v, setV] = useState(initial);
    const [errors, setErrors] = useState({});
    const set = (k, val) => {
        setV((prev) => ({ ...prev, [k]: val }));
        setErrors((prev) => ({ ...prev, [k]: undefined }));
    };
    const handle = (e) => {
        e.preventDefault();
        const errs = {};
        if (!v.title.trim())
            errs.title = "Give the book a title — it can't be blank.";
        if (!v.author.trim())
            errs.author = "Who wrote it? Add an author.";
        const total = Number(v.totalPages);
        if (!v.totalPages || Number.isNaN(total) || total < 1)
            errs.totalPages = "Total pages must be at least 1.";
        const current = Number(v.currentPage || 0);
        if (Number.isNaN(current) || current < 0)
            errs.currentPage = "Current page can't be negative.";
        else if (!errs.totalPages && current > total)
            errs.currentPage = `That's past the end — this book has ${total} pages.`;
        if (!v.shelf.trim())
            errs.shelf = "Pick or name a shelf.";
        setErrors(errs);
        if (Object.keys(errs).length > 0)
            return;
        onSubmit({ ...v, title: v.title.trim(), author: v.author.trim(), shelf: v.shelf.trim() });
    };
    const fieldError = (k) => errors[k] ? (<p role="alert" className="mt-1.5 text-sm font-medium" style={{ color: "var(--bad)" }}>{errors[k]}</p>) : null;
    const preview = {
        id: 0, title: v.title.trim() || "Your title here", author: v.author.trim() || "Author name",
        status: v.status, genre: v.genre, shelf: v.shelf, totalPages: Number(v.totalPages) || 300,
        currentPage: Number(v.currentPage) || 0, rating: v.rating, notes: v.notes,
        coverStyle: v.coverStyle, isSample: false, createdAt: "", updatedAt: "", finishedAt: null,
    };
    return (<form onSubmit={handle} noValidate>
      <div className="flex gap-5">
        <div className="hidden w-28 shrink-0 sm:block">
          <BookCover book={preview}/>
          <p className="mt-2 text-center text-xs" style={{ color: "var(--dim)" }}>Cover preview</p>
        </div>
        <div className="min-w-0 flex-1 space-y-4">
          <div>
            <label htmlFor="bf-title" className="mb-1.5 block text-sm font-semibold">Title *</label>
            <input id="bf-title" className="input" value={v.title} placeholder="e.g. The Midnight Library" aria-invalid={!!errors.title} onChange={(e) => set("title", e.target.value)}/>
            {fieldError("title")}
          </div>
          <div>
            <label htmlFor="bf-author" className="mb-1.5 block text-sm font-semibold">Author *</label>
            <input id="bf-author" className="input" value={v.author} placeholder="e.g. Matt Haig" aria-invalid={!!errors.author} onChange={(e) => set("author", e.target.value)}/>
            {fieldError("author")}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="bf-status" className="mb-1.5 block text-sm font-semibold">Status</label>
              <select id="bf-status" className="input" value={v.status} onChange={(e) => set("status", e.target.value)}>
                <option value="wishlist">Want to read</option>
                <option value="reading">Reading</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div>
              <label htmlFor="bf-genre" className="mb-1.5 block text-sm font-semibold">Genre</label>
              <select id="bf-genre" className="input" value={v.genre} onChange={(e) => set("genre", e.target.value)}>
                {GENRES.map((g) => (<option key={g} value={g}>{g}</option>))}
              </select>
            </div>
            <div>
              <label htmlFor="bf-total" className="mb-1.5 block text-sm font-semibold">Total pages *</label>
              <input id="bf-total" className="input" inputMode="numeric" value={v.totalPages} aria-invalid={!!errors.totalPages} onChange={(e) => set("totalPages", e.target.value)}/>
              {fieldError("totalPages")}
            </div>
            <div>
              <label htmlFor="bf-current" className="mb-1.5 block text-sm font-semibold">Current page</label>
              <input id="bf-current" className="input" inputMode="numeric" value={v.currentPage} aria-invalid={!!errors.currentPage} onChange={(e) => set("currentPage", e.target.value)}/>
              {fieldError("currentPage")}
            </div>
          </div>
          <div>
            <label htmlFor="bf-shelf" className="mb-1.5 block text-sm font-semibold">Shelf</label>
            <input id="bf-shelf" className="input" value={v.shelf} list="shelf-options" placeholder="e.g. Growth" aria-invalid={!!errors.shelf} onChange={(e) => set("shelf", e.target.value)}/>
            <datalist id="shelf-options">{shelves.map((s) => (<option key={s} value={s}/>))}</datalist>
            {fieldError("shelf")}
          </div>
          <div>
            <span className="mb-1.5 block text-sm font-semibold" id="bf-cover-label">Cover style</span>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="bf-cover-label">
              {COVERS.map((c, i) => (<button key={i} type="button" role="radio" aria-checked={v.coverStyle === i} aria-label={`Cover style ${i + 1}`} onClick={() => set("coverStyle", i)} className="h-11 w-8 rounded-r rounded-l-[2px] transition-transform hover:scale-105" style={{ background: c.bg, outline: v.coverStyle === i ? "2px solid var(--accent)" : "1px solid var(--border)", outlineOffset: 2 }}/>))}
            </div>
          </div>
          <div>
            <span className="mb-1 block text-sm font-semibold">Your rating</span>
            <Stars value={v.rating} onRate={(n) => set("rating", v.rating === n ? 0 : n)} size={20}/>
          </div>
          <div>
            <label htmlFor="bf-notes" className="mb-1.5 block text-sm font-semibold">Notes</label>
            <textarea id="bf-notes" className="input" rows={3} value={v.notes} placeholder="What stayed with you?" onChange={(e) => set("notes", e.target.value)}/>
          </div>
        </div>
      </div>
      {serverError && <p role="alert" className="mt-4 text-sm font-medium" style={{ color: "var(--bad)" }}>{serverError}</p>}
      <div className="mt-6 flex gap-3">
        <button type="submit" className="btn-accent flex-1" disabled={pending}>{pending ? "Saving…" : submitLabel}</button>
        <button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>);
}
export function LogPagesForm({ book, pending, serverError, onSubmit, onCancel }) {
    const [pages, setPages] = useState("20");
    const [minutes, setMinutes] = useState("35");
    const [error, setError] = useState("");
    const remaining = book.totalPages - book.currentPage;
    const handle = (e) => {
        e.preventDefault();
        const p = Number(pages);
        if (!pages || Number.isNaN(p) || p < 1) {
            setError("Log at least 1 page — even one counts.");
            return;
        }
        onSubmit(Math.round(p), Math.max(0, Math.round(Number(minutes) || 0)));
    };
    return (<form onSubmit={handle} noValidate>
      <div className="flex items-center gap-4">
        <div className="w-16 shrink-0"><BookCover book={book} size="sm"/></div>
        <div className="min-w-0">
          <p className="font-display truncate text-lg font-semibold">{book.title}</p>
          <p className="text-sm" style={{ color: "var(--dim)" }}>
            Page {book.currentPage} of {book.totalPages} · {remaining} to go
          </p>
          <div className="mt-2"><ProgressBar value={progressOf(book)} label={`Progress in ${book.title}`}/></div>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Quick page amounts">
        {[10, 20, 30, 50].map((n) => (<button key={n} type="button" className="chip" data-active={pages === String(n)} aria-label={`Log ${n} pages`} onClick={() => { setPages(String(n)); setMinutes(String(Math.round(n * 1.8))); setError(""); }}>
            {n} pages
          </button>))}
        <button type="button" className="chip" aria-label={`Finish the book, ${remaining} pages`} onClick={() => { setPages(String(remaining)); setMinutes(String(Math.round(remaining * 1.8))); setError(""); }}>
          Finish it ({remaining})
        </button>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="log-pages" className="mb-1.5 block text-sm font-semibold">Pages read today *</label>
          <input id="log-pages" className="input" inputMode="numeric" value={pages} aria-invalid={!!error} onChange={(e) => { setPages(e.target.value); setError(""); }}/>
        </div>
        <div>
          <label htmlFor="log-minutes" className="mb-1.5 block text-sm font-semibold">Minutes</label>
          <input id="log-minutes" className="input" inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value)}/>
        </div>
      </div>
      {error && <p role="alert" className="mt-2 text-sm font-medium" style={{ color: "var(--bad)" }}>{error}</p>}
      {serverError && <p role="alert" className="mt-2 text-sm font-medium" style={{ color: "var(--bad)" }}>{serverError}</p>}
      <div className="mt-6 flex gap-3">
        <button type="submit" className="btn-accent flex-1" disabled={pending}>
          <Flame size={17} aria-hidden="true"/> {pending ? "Logging…" : "Log pages & keep the streak"}
        </button>
        <button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>);
}
