import { useState, useEffect } from "react";
import request from "../api/client";

const useBooks = (token) => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    request("/books", { token })
      .then(setBooks)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  async function onAdd({ newbook, author, status, cover }) {
    const created = await request("/books", {
      method: "POST",
      token,
      body: { name: newbook, author, status: status || "want to read", cover: cover || "" },
    });
    setBooks((prev) => [...prev, created]);
  }

  async function handleDelete(id) {
    await request(`/books/${id}`, { method: "DELETE", token });
    setBooks((prev) => prev.filter((book) => book._id !== id));
  }

  async function handleStatus(id) {
    const updated = await request(`/books/${id}/status`, {
      method: "PATCH",
      token,
    });
    setBooks((prev) => prev.map((book) => (book._id === id ? updated : book)));
  }

  async function handleDetails(id, { rating, notes, cover }) {
    const updated = await request(`/books/${id}/details`, {
      method: "PATCH",
      token,
      body: { rating, notes, cover },
    });
    setBooks((prev) => prev.map((book) => (book._id === id ? updated : book)));
  }

  async function handleProgress(id, { currentPage, totalPages }) {
    const { book, streak } = await request(`/books/${id}/progress`, {
      method: "PATCH",
      token,
      body: { currentPage, totalPages },
    });
    setBooks((prev) => prev.map((b) => (b._id === id ? book : b)));
    return streak;
  }

  return { books, loading, error, handleDelete, onAdd, handleStatus, handleDetails, handleProgress };
};

export default useBooks;