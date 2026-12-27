import { useCallback, useEffect, useMemo, useState } from "react";
import { SAMPLE_BOOKS } from "../data/sampleBooks.js";
import { dateKey } from "../lib/books.js";

// ---------------------------------------------------------------------------
// useBooks — the single source of truth for the library.
//
// This replaces the original hook (books array only) with the full premium
// data model:
//   books    — title/author/status + genre, shelf, pages, rating, notes, cover
//   sessions — one entry per "log pages" action (powers streak/charts/heatmap)
//   settings — yearly goal, daily page goal, Free/Pro plan
//
// Persistence: localStorage under a VERSIONED key, parsed defensively so
// corrupted/old data can never crash the app (the original did an unguarded
// JSON.parse).
//
// SaaS step: this hook is the seam. To go multi-user, keep the same return
// shape ({ books, sessions, settings, actions }) and swap the localStorage
// load/save below for Supabase queries + auth — no component changes needed.
// ---------------------------------------------------------------------------

const STORAGE_KEY = "book-tracker-premium:v1";
const DAY = 86400000;

const DEFAULT_SETTINGS = { goalBooks: 24, dailyGoalPages: 20, plan: "pro" };

function nextId(items) {
  return items.reduce((max, item) => Math.max(max, item.id ?? 0), 0) + 1;
}

// Keep page counts consistent with status, whatever the form sends:
// completed = finished the book, wishlist = not started yet.
function clampBook(book) {
  const totalPages = Math.max(1, Math.round(book.totalPages) || 300);
  let currentPage = Math.min(Math.max(0, Math.round(book.currentPage) || 0), totalPages);
  if (book.status === "completed") currentPage = totalPages;
  if (book.status === "wishlist") currentPage = 0;
  return { ...book, totalPages, currentPage };
}

function seedState() {
  const now = Date.now();
  const books = SAMPLE_BOOKS.map((sample, i) => {
    const { finishedDaysAgo, ...fields } = sample;
    return {
      ...clampBook(fields),
      id: i + 1,
      isSample: true,
      createdAt: new Date(now - (90 - i * 6) * DAY).toISOString(),
      updatedAt: new Date(now - i * 3600000).toISOString(),
      finishedAt: finishedDaysAgo != null ? new Date(now - finishedDaysAgo * DAY).toISOString() : null,
    };
  });

  // Deterministic reading history for the last 84 days so the streak, weekly
  // chart and heatmap look alive. The most recent 9 days are unbroken.
  const readingTitles = ["Atomic Habits", "Deep Work", "The Midnight Library", "Sapiens", "Gitanjali"];
  const sessions = [];
  let sessionId = 1;
  for (let ago = 83; ago >= 0; ago--) {
    const seed = (ago * 37 + 11) % 100;
    if (ago > 8 && seed % 5 === 0) continue; // natural gaps earlier on
    const pages = 8 + (seed % 34);
    const date = new Date(now - ago * DAY);
    sessions.push({
      id: sessionId++,
      bookId: books[ago % 3]?.id ?? null,
      bookTitle: readingTitles[ago % readingTitles.length],
      sessionDate: dateKey(date),
      pages,
      minutes: Math.round(pages * 1.8),
      createdAt: date.toISOString(),
    });
  }

  return { books, sessions, settings: { ...DEFAULT_SETTINGS } };
}

function isValidState(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    Array.isArray(value.books) &&
    Array.isArray(value.sessions) &&
    value.settings !== null &&
    typeof value.settings === "object"
  );
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState(); // first run → labelled sample library
    const parsed = JSON.parse(raw);
    if (!isValidState(parsed)) return seedState(); // corrupted/old shape → recover
    return {
      books: parsed.books,
      sessions: parsed.sessions,
      settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
    };
  } catch {
    return seedState(); // storage unavailable or unparseable — never crash
  }
}

export function useBooks() {
  const [state, setState] = useState(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Quota/private-mode errors are non-fatal: the app keeps working in memory.
    }
  }, [state]);

  const addBook = useCallback((input) => {
    const fields = clampBook(input);
    let created = null;
    setState((prev) => {
      created = {
        ...fields,
        id: nextId(prev.books),
        isSample: Boolean(input.isSample),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        finishedAt: fields.status === "completed" ? new Date().toISOString() : null,
      };
      return { ...prev, books: [created, ...prev.books] };
    });
    return created;
  }, []);

  const updateBook = useCallback((id, input) => {
    const fields = clampBook(input);
    let updated = null;
    setState((prev) => ({
      ...prev,
      books: prev.books.map((book) => {
        if (book.id !== id) return book;
        updated = {
          ...book,
          ...fields,
          updatedAt: new Date().toISOString(),
          finishedAt: fields.status === "completed" ? (book.finishedAt ?? new Date().toISOString()) : null,
        };
        return updated;
      }),
    }));
    return updated;
  }, []);

  // Re-read fix: moving a completed book to "reading" restarts it at page 0
  // (the original sent it back to Wishlist).
  const setStatus = useCallback((id, status) => {
    let updated = null;
    setState((prev) => ({
      ...prev,
      books: prev.books.map((book) => {
        if (book.id !== id) return book;
        const currentPage =
          status === "completed" ? book.totalPages
          : status === "wishlist" ? 0
          : book.status === "completed" ? 0
          : book.currentPage;
        updated = {
          ...book,
          status,
          currentPage,
          updatedAt: new Date().toISOString(),
          finishedAt: status === "completed" ? new Date().toISOString() : null,
        };
        return updated;
      }),
    }));
    return updated;
  }, []);

  const deleteBook = useCallback((id) => {
    setState((prev) => ({ ...prev, books: prev.books.filter((book) => book.id !== id) }));
  }, []);

  // Undo for delete: restore the exact book that was removed.
  const restoreBook = useCallback((book) => addBook(book), [addBook]);

  const logPages = useCallback((bookId, pages, minutes) => {
    let result = null;
    setState((prev) => {
      const current = prev.books.find((book) => book.id === bookId);
      if (!current) return prev;
      const currentPage = Math.min(current.totalPages, current.currentPage + pages);
      const finished = currentPage >= current.totalPages;
      const updated = {
        ...current,
        currentPage,
        status: finished ? "completed" : "reading",
        updatedAt: new Date().toISOString(),
        finishedAt: finished ? new Date().toISOString() : current.finishedAt,
      };
      result = { book: updated, finished };
      const session = {
        id: nextId(prev.sessions),
        bookId,
        bookTitle: current.title,
        sessionDate: dateKey(new Date()),
        pages,
        minutes,
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        books: prev.books.map((book) => (book.id === bookId ? updated : book)),
        sessions: [session, ...prev.sessions],
      };
    });
    return result;
  }, []);

  const updateSettings = useCallback((settings) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...settings } }));
  }, []);

  const clearSampleLibrary = useCallback(() => {
    let removed = 0;
    setState((prev) => {
      const sampleIds = new Set(prev.books.filter((book) => book.isSample).map((book) => book.id));
      removed = sampleIds.size;
      return {
        ...prev,
        books: prev.books.filter((book) => !book.isSample),
        sessions: prev.sessions.filter((session) => !sampleIds.has(session.bookId)),
      };
    });
    return removed;
  }, []);

  const actions = useMemo(
    () => ({ addBook, updateBook, setStatus, deleteBook, restoreBook, logPages, updateSettings, clearSampleLibrary }),
    [addBook, updateBook, setStatus, deleteBook, restoreBook, logPages, updateSettings, clearSampleLibrary],
  );

  return { books: state.books, sessions: state.sessions, settings: state.settings, actions };
}
