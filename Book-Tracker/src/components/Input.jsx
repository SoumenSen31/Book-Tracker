import React, { useState } from "react";
import useBookSearch from "../hooks/useBookSearch";

const Input = ({ onAdd, onUpgrade }) => {
  const [newbook, setNewbook] = useState("");
  const [author, setAuthor] = useState("");
  const [status, setStatus] = useState("");
  const [cover, setCover] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [error, setError] = useState("");
  const [limitReached, setLimitReached] = useState(false);
  const { results, loading } = useBookSearch(showSuggestions ? newbook : "");

  async function handleSubmit() {
    if (newbook.trim() === "" || author.trim() === "") return;
    setError("");
    setLimitReached(false);
    try {
      await onAdd({ newbook, author, status, cover });
      setNewbook("");
      setAuthor("");
      setStatus("");
      setCover("");
      setShowSuggestions(false);
    } catch (err) {
      setError(err.message);
      if (err.data?.limitReached) setLimitReached(true);
    }
  }

  function handleSelect(book) {
    setNewbook(book.title);
    setAuthor(book.author);
    setCover(book.cover);
    setShowSuggestions(false);
  }

  const inputClass =
    "input bg-[var(--surface-2)] border border-[var(--border-c)] w-full focus:border-[var(--gold)] focus:outline-none";

  return (
    <div className="w-full flex justify-center">
      <div className="bg-[var(--surface)] p-5 md:p-10 w-full md:w-3/4 lg:w-1/2 rounded-2xl border border-[var(--border-c)]">
        <p className="text-lg font-display font-semibold">Add a new book</p>
        <div className="flex flex-col md:flex-row items-center gap-4 mt-3">
          <fieldset className="fieldset w-full relative">
            <legend className="fieldset-legend text-[var(--text-muted)]">Title</legend>
            <input
              value={newbook}
              onChange={(e) => {
                setNewbook(e.target.value);
                setCover("");
                setShowSuggestions(true);
              }}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
              type="text"
              className={inputClass}
              placeholder="Book Title.."
              autoComplete="off"
            />
            {showSuggestions && (loading || results.length > 0) && (
              <ul className="absolute z-10 top-full left-0 w-full bg-[var(--surface-2)] border border-[var(--border-c)] rounded-xl mt-1 max-h-64 overflow-y-auto shadow-xl">
                {loading && (
                  <li className="px-3 py-2 text-sm text-[var(--text-muted)]">Searching...</li>
                )}
                {!loading &&
                  results.map((book) => (
                    <li
                      key={book.id}
                      onMouseDown={() => handleSelect(book)}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-[var(--gold-soft)] cursor-pointer text-sm"
                    >
                      {book.cover && (
                        <img
                          src={book.cover}
                          alt=""
                          className="w-6 h-8 object-cover rounded-sm"
                        />
                      )}
                      <span>
                        <span className="font-semibold">{book.title}</span>{" "}
                        <span className="text-[var(--text-muted)]">— {book.author}</span>
                      </span>
                    </li>
                  ))}
              </ul>
            )}
          </fieldset>

          <fieldset className="fieldset w-full">
            <legend className="fieldset-legend text-[var(--text-muted)]">Author</legend>
            <input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              type="text"
              className={inputClass}
              placeholder="Author Name.."
            />
          </fieldset>
        </div>
        <legend className="fieldset-legend text-[var(--text-muted)] mt-2">Status</legend>
        <div className="w-full mt-2 flex flex-col sm:flex-row items-center gap-2">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="select select-bordered w-full bg-[var(--surface-2)] border border-[var(--border-c)] focus:border-[var(--gold)]"
          >
            <option value="want to read">Want to read</option>
            <option value="reading">Currently Reading</option>
            <option value="completed">Completed</option>
          </select>
          <button
            onClick={() => handleSubmit()}
            className="btn w-full sm:w-auto bg-gradient-to-r from-[#f0c479] to-[#d1913a] text-[#1a1305] font-semibold border-none shadow-[0_0_16px_rgba(227,169,76,0.25)] hover:shadow-[0_0_24px_rgba(227,169,76,0.4)] transition-shadow"
          >
            Add Book
          </button>
        </div>

        {error && (
          <div className="mt-3 text-sm">
            <p className="text-red-400">{error}</p>
            {limitReached && (
              <button
                onClick={onUpgrade}
                className="btn btn-sm mt-2 bg-transparent border border-[var(--gold)] text-[var(--gold)]"
              >
                Upgrade to Pro
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Input;