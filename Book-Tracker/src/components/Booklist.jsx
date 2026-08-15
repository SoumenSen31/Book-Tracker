import React, { useState } from "react";

const Stars = ({ rating, onRate }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map((n) => (
      <button
        key={n}
        type="button"
        onClick={() => onRate(n === rating ? 0 : n)}
        className={`text-lg leading-none ${n <= rating ? "opacity-100" : "opacity-25"}`}
        aria-label={`Rate ${n} stars`}
      >
        ★
      </button>
    ))}
  </div>
);

const BookRow = ({ book, index, onDel, onStatus, onDetails, onProgress }) => {
  const [open, setOpen] = useState(false);
  const [notesDraft, setNotesDraft] = useState(book.notes || "");
  const [coverDraft, setCoverDraft] = useState(book.cover || "");
  const [currentDraft, setCurrentDraft] = useState(book.currentPage || 0);
  const [totalDraft, setTotalDraft] = useState(book.totalPages || 0);
  const [saving, setSaving] = useState(false);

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
    <li className="rounded-lg list-row flex flex-col gap-3 p-3 mt-2 border border-neutral-500">
      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <div className="text-4xl font-thin opacity-30 tabular-nums ">
          {`${index < 9 ? `0${index + 1}` : index + 1}`}
        </div>
        <div>
          <img
            className="size-15 rounded-box rounded-lg object-cover"
            src={
              book.cover ||
              "https://as2.ftcdn.net/v2/jpg/05/97/47/95/1000_F_597479556_7bbQ7t4Z8k3xbAloHFHVdZIizWK1PdOo.jpg"
            }
          />
        </div>
        <div className="list-col-grow flex-1 text-center sm:text-left">
          <div className="text-lg font-bold">{book.name}</div>
          <div className="text-xs uppercase font-semibold opacity-50">
            {book.author}
          </div>

          <span
            className={`badge text-xs font-semibold px-2 py-1 rounded-full  ${
              book.status === "want to read"
                ? "bg-blue-100 text-blue-700"
                : book.status === "reading"
                  ? "bg-yellow-100 text-yellow-700"
                  : "bg-green-100 text-green-700"
            }`}
          >
            {book.status === "want to read"
              ? "Wishlist"
              : book.status === "reading"
                ? "Reading"
                : "Completed"}
          </span>

          {progressPct !== null && (
            <div className="mt-2">
              <div className="w-full h-1.5 bg-neutral-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-neutral-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="text-[10px] opacity-50">
                {book.currentPage}/{book.totalPages} pages ({progressPct}%)
              </span>
            </div>
          )}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            onClick={() => setOpen((v) => !v)}
            className="btn bg-transparent border border-neutral-500 rounded-lg"
          >
            {open ? "Hide" : "Rate / Notes"}
          </button>
          <button
            onClick={() => onStatus(book._id)}
            className="btn bg-transparent border border-neutral-500 rounded-lg"
          >
            {book.status === "want to read" && "Start Reading"}
            {book.status === "reading" && "Mark Completed"}
            {book.status === "completed" && "Re-Read"}
          </button>
          <button
            onClick={() => onDel(book._id)}
            className="rounded-lg font-thin  btn btn-square btn-ghost items-center border border-neutral-500"
          >
            ❌
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-neutral-700 pt-3 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <span className="text-xs uppercase opacity-50">Rating</span>
            <Stars
              rating={book.rating || 0}
              onRate={(n) => onDetails(book._id, { rating: n })}
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs uppercase opacity-50">Cover URL</span>
            <input
              type="text"
              value={coverDraft}
              onChange={(e) => setCoverDraft(e.target.value)}
              onBlur={saveCover}
              className="input input-sm bg-transparent border border-neutral-600 flex-1 min-w-[200px]"
              placeholder="https://... paste an image link"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs uppercase opacity-50">Progress</span>
            <input
              type="number"
              min="0"
              value={currentDraft}
              onChange={(e) => setCurrentDraft(e.target.value)}
              onBlur={saveProgress}
              className="input input-sm bg-transparent border border-neutral-600 w-20"
              placeholder="Page"
            />
            <span className="opacity-50">/</span>
            <input
              type="number"
              min="0"
              value={totalDraft}
              onChange={(e) => setTotalDraft(e.target.value)}
              onBlur={saveProgress}
              className="input input-sm bg-transparent border border-neutral-600 w-24"
              placeholder="Total pages"
            />
            <span className="text-xs opacity-50">pages</span>
          </div>

          <textarea
            value={notesDraft}
            onChange={(e) => setNotesDraft(e.target.value)}
            onBlur={saveNotes}
            placeholder="Your notes / thoughts on this book..."
            className="textarea bg-transparent border border-neutral-600 w-full text-sm"
            rows={3}
          />
          {saving && <span className="text-xs opacity-50">Saving...</span>}
        </div>
      )}
    </li>
  );
};

const Booklist = ({ books, onDel, onStatus, onDetails, onProgress }) => {
  return (
    <div className="w-full flex justify-center ">
      <div className="w-full md:w-3/4 lg:w-1/2 ">
        <ul className="list bg-base-100 rounded-box  shadow-md ">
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