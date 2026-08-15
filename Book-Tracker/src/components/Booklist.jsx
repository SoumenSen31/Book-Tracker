import React, { useState } from "react";

const statusColor = {
  "want to read": "#9a8cff",
  reading: "#e3a94c",
  completed: "#4ade80",
};

const statusLabel = {
  "want to read": "Wishlist",
  reading: "Reading",
  completed: "Completed",
};

const Stars = ({ rating, onRate }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map((n) => (
      <button
        key={n}
        type="button"
        onClick={() => onRate(n === rating ? 0 : n)}
        className="text-lg leading-none transition-opacity"
        style={{
          color: "var(--gold)",
          opacity: n <= rating ? 1 : 0.25,
          textShadow: n <= rating ? "0 0 8px rgba(227,169,76,0.6)" : "none",
        }}
        aria-label={`Rate ${n} stars`}
      >
        ★
      </button>
    ))}
  </div>
);

const ghostBtn =
  "btn btn-sm bg-[var(--surface-2)] border border-[var(--border-c)] text-[var(--text)] hover:border-[var(--gold)]/60 rounded-lg";

const BookRow = ({ book, index, onDel, onStatus, onDetails, onProgress }) => {
  const [open, setOpen] = useState(false);
  const [notesDraft, setNotesDraft] = useState(book.notes || "");
  const [coverDraft, setCoverDraft] = useState(book.cover || "");
  const [currentDraft, setCurrentDraft] = useState(book.currentPage || 0);
  const [totalDraft, setTotalDraft] = useState(book.totalPages || 0);
  const [saving, setSaving] = useState(false);

  const color = statusColor[book.status];

  const saveNotes = async () => {
    if (notesDraft === book.notes) return;
    setSaving(true);
    try {
      await onDetails(book._id, { notes: notesDraft });
    } finally {
      setSaving(false);
    }
  };

  const saveCover = async () => {
    if (coverDraft === book.cover) return;
    setSaving(true);
    try {
      await onDetails(book._id, { cover: coverDraft });
    } finally {
      setSaving(false);
    }
  };

  const saveProgress = async () => {
    if (Number(currentDraft) === book.currentPage && Number(totalDraft) === book.totalPages) return;
    setSaving(true);
    try {
      await onProgress(book._id, { currentPage: Number(currentDraft), totalPages: Number(totalDraft) });
    } finally {
      setSaving(false);
    }
  };

  const progressPct =
    book.totalPages > 0 ? Math.min(100, Math.round((book.currentPage / book.totalPages) * 100)) : null;

  return (
    <li className="relative rounded-xl flex flex-col gap-3 p-4 pl-6 mt-3 bg-[var(--surface)] border border-[var(--border-c)] overflow-hidden">
      <div
        className="absolute left-0 top-0 h-full w-[5px] rounded-r"
        style={{ background: color, boxShadow: `0 0 14px ${color}` }}
      />

      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <div className="text-3xl font-display font-thin text-[var(--text-muted)] tabular-nums">
          {`${index < 9 ? `0${index + 1}` : index + 1}`}
        </div>
        <div>
          <img
            className="size-15 rounded-lg object-cover border border-[var(--border-c)]"
            src={
              book.cover ||
              "https://as2.ftcdn.net/v2/jpg/05/97/47/95/1000_F_597479556_7bbQ7t4Z8k3xbAloHFHVdZIizWK1PdOo.jpg"
            }
          />
        </div>
        <div className="flex-1 text-center sm:text-left">
          <div className="text-lg font-display font-semibold">{book.name}</div>
          <div className="text-xs uppercase tracking-wide text-[var(--text-muted)]">
            {book.author}
          </div>

          <span
            className="inline-block mt-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
            style={{ background: `${color}22`, color }}
          >
            {statusLabel[book.status]}
          </span>

          {progressPct !== null && (
            <div className="mt-2">
              <div className="w-full h-1.5 bg-[var(--surface-2)] rounded-full overflow-hidden">
                <div
                  className="h-full"
                  style={{
                    width: `${progressPct}%`,
                    background: "linear-gradient(90deg, #f0c479, #d1913a)",
                    boxShadow: "0 0 8px rgba(227,169,76,0.5)",
                  }}
                />
              </div>
              <span className="text-[10px] text-[var(--text-muted)]">
                {book.currentPage}/{book.totalPages} pages ({progressPct}%)
              </span>
            </div>
          )}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button onClick={() => setOpen((v) => !v)} className={ghostBtn}>
            {open ? "Hide" : "Rate / Notes"}
          </button>
          <button onClick={() => onStatus(book._id)} className={ghostBtn}>
            {book.status === "want to read" && "Start Reading"}
            {book.status === "reading" && "Mark Completed"}
            {book.status === "completed" && "Re-Read"}
          </button>
          <button
            onClick={() => onDel(book._id)}
            className="btn btn-sm btn-square bg-[var(--surface-2)] border border-[var(--border-c)] hover:border-red-400/60 rounded-lg"
          >
            ❌
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[var(--border-c)] pt-3 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <span className="text-xs uppercase tracking-wide text-[var(--text-muted)]">Rating</span>
            <Stars
              rating={book.rating || 0}
              onRate={(n) => onDetails(book._id, { rating: n })}
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs uppercase tracking-wide text-[var(--text-muted)]">Cover URL</span>
            <input
              type="text"
              value={coverDraft}
              onChange={(e) => setCoverDraft(e.target.value)}
              onBlur={saveCover}
              className="input input-sm bg-[var(--surface-2)] border border-[var(--border-c)] focus:border-[var(--gold)] flex-1 min-w-[200px]"
              placeholder="https://... paste an image link"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs uppercase tracking-wide text-[var(--text-muted)]">Progress</span>
            <input
              type="number"
              min="0"
              value={currentDraft}
              onChange={(e) => setCurrentDraft(e.target.value)}
              onBlur={saveProgress}
              className="input input-sm bg-[var(--surface-2)] border border-[var(--border-c)] focus:border-[var(--gold)] w-20"
              placeholder="Page"
            />
            <span className="text-[var(--text-muted)]">/</span>
            <input
              type="number"
              min="0"
              value={totalDraft}
              onChange={(e) => setTotalDraft(e.target.value)}
              onBlur={saveProgress}
              className="input input-sm bg-[var(--surface-2)] border border-[var(--border-c)] focus:border-[var(--gold)] w-24"
              placeholder="Total pages"
            />
            <span className="text-xs text-[var(--text-muted)]">pages</span>
          </div>

          <textarea
            value={notesDraft}
            onChange={(e) => setNotesDraft(e.target.value)}
            onBlur={saveNotes}
            placeholder="Your notes / thoughts on this book..."
            className="textarea bg-[var(--surface-2)] border border-[var(--border-c)] focus:border-[var(--gold)] w-full text-sm"
            rows={3}
          />
          {saving && <span className="text-xs text-[var(--text-muted)]">Saving...</span>}
        </div>
      )}
    </li>
  );
};

const Booklist = ({ books, onDel, onStatus, onDetails, onProgress }) => {
  return (
    <div className="w-full flex justify-center pb-10">
      <div className="w-full md:w-3/4 lg:w-1/2">
        <ul>
          {books.map((book, index) => (
            <BookRow
              key={book._id}
              book={book}
              index={index}
              onDel={onDel}
              onStatus={onStatus}
              onDetails={onDetails}
              onProgress={onProgress}
            />
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Booklist;