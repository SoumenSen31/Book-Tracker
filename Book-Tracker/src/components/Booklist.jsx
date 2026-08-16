import React, { useState } from "react";

const statusLabel = {
  "want to read": "Wishlist",
  reading: "Reading",
  completed: "Completed",
};

const statusClass = {
  "want to read": "bg-blue-100 text-blue-700",
  reading: "bg-yellow-100 text-yellow-700",
  completed: "bg-green-100 text-green-700",
};

const Stars = ({ rating, onRate }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map((n) => (
      <button
        key={n}
        type="button"
        onClick={() => onRate(n === rating ? 0 : n)}
        className={`text-lg leading-none ${
          n <= rating ? "opacity-100" : "opacity-25"
        }`}
        aria-label={`Rate ${n} stars`}
      >
        ★
      </button>
    ))}
  </div>
);

const ghostBtn =
  "btn btn-sm bg-transparent border border-neutral-500 rounded-lg";

const BookRow = ({
  book,
  index,
  onDel,
  onStatus,
  onDetails,
  onProgress,
}) => {
  const [open, setOpen] = useState(false);

  const [notesDraft, setNotesDraft] = useState(book.notes || "");
  const [coverDraft, setCoverDraft] = useState(book.cover || "");
  const [currentDraft, setCurrentDraft] = useState(
    book.currentPage || 0
  );
  const [totalDraft, setTotalDraft] = useState(
    book.totalPages || 0
  );

  const [saving, setSaving] = useState(false);

  // =========================
  // SAVE NOTES
  // =========================
  const saveNotes = async () => {
    if (notesDraft === book.notes) return;

    setSaving(true);

    try {
      await onDetails(book._id, {
        notes: notesDraft,
      });
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // SAVE COVER
  // =========================
  const saveCover = async () => {
    if (coverDraft === book.cover) return;

    setSaving(true);

    try {
      await onDetails(book._id, {
        cover: coverDraft,
      });
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // SAVE PROGRESS
  // =========================
  const saveProgress = async () => {
    if (
      Number(currentDraft) === book.currentPage &&
      Number(totalDraft) === book.totalPages
    ) {
      return;
    }

    setSaving(true);

    try {
      await onProgress(book._id, {
        currentPage: Number(currentDraft),
        totalPages: Number(totalDraft),
      });
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // PROGRESS PERCENTAGE
  // =========================
  const progressPct =
    book.totalPages > 0
      ? Math.min(
          100,
          Math.round(
            (book.currentPage / book.totalPages) * 100
          )
        )
      : null;

  return (
    <li className="rounded-lg flex flex-col p-4 mt-3 border border-neutral-500">

      {/* =====================================================
          MAIN BOOK ROW
      ====================================================== */}

      <div className="flex gap-4 items-start">

        {/* ================= INDEX ================= */}

        <div className="text-3xl font-thin opacity-30 tabular-nums shrink-0 pt-8">
          {`${index < 9 ? `0${index + 1}` : index + 1}`}
        </div>

        {/* ================= COVER ================= */}

        <div className="shrink-0">
          <img
            className="w-24 h-30 sm:w-28 sm:h-36 rounded-lg object-cover"
            src={
              book.cover ||
              "https://as2.ftcdn.net/v2/jpg/05/97/47/95/1000_F_597479556_7bbQ7t4Z8k3xbAloHFHVdZIizWK1PdOo.jpg"
            }
            alt={book.name}
          />
        </div>

        {/* ================= RIGHT CONTENT ================= */}

        <div className="flex-1 min-w-0">

          {/* -------- BOOK INFORMATION -------- */}

          <div className="pt-2">

            {/* Book Name */}
            <div className="text-lg sm:text-xl font-bold truncate">
              {book.name}
            </div>

            {/* Author */}
            <div className="text-xs uppercase font-semibold opacity-50 truncate mt-1">
              {book.author}
            </div>

            {/* Progress */}
            {progressPct !== null && (
              <div className="mt-3 max-w-xs">

                <div className="w-full h-1.5 bg-neutral-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-neutral-300 transition-all duration-300"
                    style={{
                      width: `${progressPct}%`,
                    }}
                  />
                </div>

                <span className="text-[10px] opacity-50">
                  {book.currentPage}/{book.totalPages} pages (
                  {progressPct}%)
                </span>

              </div>
            )}

          </div>

          {/* -------- ACTION BUTTONS -------- */}

          <div className="flex flex-wrap items-center gap-2 mt-4">

            {/* Status */}
            <span
              className={`badge text-xs font-semibold px-2 py-1 rounded-full ${
                statusClass[book.status]
              }`}
            >
              {statusLabel[book.status]}
            </span>

            {/* Rate / Notes */}
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className={ghostBtn}
            >
              {open ? "Hide" : "Rate / Notes"}
            </button>

            {/* Start Reading / Mark Completed / Re-Read */}
            <button
              type="button"
              onClick={() => onStatus(book._id)}
              className={ghostBtn}
            >
              {book.status === "want to read" &&
                "Start Reading"}

              {book.status === "reading" &&
                "Mark Completed"}

              {book.status === "completed" &&
                "Re-Read"}
            </button>

            {/* Delete */}
            <button
              type="button"
              onClick={() => onDel(book._id)}
              aria-label="Delete book"
              className="btn btn-sm btn-square bg-transparent border border-neutral-500 rounded-lg"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4"
              >
                <polyline points="3 6 5 6 21 6" />

                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />

                <path d="M10 11v6" />

                <path d="M14 11v6" />

                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
              </svg>
            </button>

          </div>
        </div>
      </div>

      {/* =====================================================
          DETAILS / NOTES SECTION
      ====================================================== */}

      {open && (
        <div className="border-t border-neutral-700 mt-4 pt-4">

          {/* ================= RATING ================= */}

          <div className="flex items-center gap-3 mb-3">

            <span className="text-xs uppercase opacity-50">
              Rating
            </span>

            <Stars
              rating={book.rating || 0}
              onRate={(n) =>
                onDetails(book._id, {
                  rating: n,
                })
              }
            />

          </div>

          {/* ================= COVER URL ================= */}

          <div className="flex items-center gap-2 flex-wrap mb-3">

            <span className="text-xs uppercase opacity-50">
              Cover URL
            </span>

            <input
              type="text"
              value={coverDraft}
              onChange={(e) =>
                setCoverDraft(e.target.value)
              }
              onBlur={saveCover}
              className="input input-sm bg-transparent border border-neutral-600 flex-1 min-w-[200px]"
              placeholder="https://... paste an image link"
            />

          </div>

          {/* ================= PROGRESS ================= */}

          <div className="flex items-center gap-2 flex-wrap mb-3">

            <span className="text-xs uppercase opacity-50">
              Progress
            </span>

            <input
              type="number"
              min="0"
              value={currentDraft}
              onChange={(e) =>
                setCurrentDraft(e.target.value)
              }
              onBlur={saveProgress}
              className="input input-sm bg-transparent border border-neutral-600 w-20"
              placeholder="Page"
            />

            <span className="opacity-50">
              /
            </span>

            <input
              type="number"
              min="0"
              value={totalDraft}
              onChange={(e) =>
                setTotalDraft(e.target.value)
              }
              onBlur={saveProgress}
              className="input input-sm bg-transparent border border-neutral-600 w-24"
              placeholder="Total pages"
            />

            <span className="text-xs opacity-50">
              pages
            </span>

          </div>

          {/* ================= NOTES ================= */}

          <textarea
            value={notesDraft}
            onChange={(e) =>
              setNotesDraft(e.target.value)
            }
            onBlur={saveNotes}
            placeholder="Your notes / thoughts on this book..."
            className="textarea bg-transparent border border-neutral-600 w-full text-sm"
            rows={3}
          />

          {/* ================= SAVING ================= */}

          {saving && (
            <span className="text-xs opacity-50 block mt-2">
              Saving...
            </span>
          )}

        </div>
      )}

    </li>
  );
};

// ============================================================
// BOOK LIST
// ============================================================

const Booklist = ({
  books,
  onDel,
  onStatus,
  onDetails,
  onProgress,
}) => {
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