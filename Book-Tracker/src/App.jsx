import React, { useState } from "react";
import Header from "./components/Header";
import Input from "./components/Input";
import Booklist from "./components/Booklist";
import Infobar from "./components/Infobar";
import Auth from "./components/Auth";
import Dashboard from "./components/Dashboard";
import useBooks from "./hooks/useBooks";
import { useAuth } from "./context/AuthContext";

const App = () => {
  const { user, token, logout, streak, setStreak, upgrade } = useAuth();
  const { books, loading, handleDelete, onAdd, handleStatus, handleDetails, handleProgress } = useBooks(token);
  const [filter, setFilter] = useState("all");
  const [view, setView] = useState("list");

  const onProgress = async (id, payload) => {
    const newStreak = await handleProgress(id, payload);
    if (newStreak) setStreak(newStreak);
  };

  if (!user) return <Auth />;
  if (loading) return <p className="text-center mt-10 opacity-60">Loading your books...</p>;

  const filterebooks = books.filter((book) => {
    if (filter === "wishlist") return book.status === "want to read";
    if (filter === "reading") return book.status === "reading";
    if (filter === "completed") return book.status === "completed";
    return true;
  });
  return (
    <div className="flex flex-col justify-center items-center p-4">
      <div className="w-full md:w-3/4 lg:w-1/2 flex justify-between items-center pt-2">
        <button
          onClick={() => setView(view === "list" ? "dashboard" : "list")}
          className="text-sm btn btn-xs bg-transparent border border-neutral-500"
        >
          {view === "list" ? "Dashboard" : "My Books"}
        </button>
        <div className="flex items-center gap-3">
          {!user.isPro && (
            <span className="text-xs opacity-70 flex items-center gap-2">
              Free · {books.length}/15 books
              <button
                onClick={upgrade}
                className="btn btn-xs bg-transparent border border-neutral-500"
              >
                Upgrade to Pro
              </button>
            </span>
          )}
          {user.isPro && <span className="text-xs opacity-70">⭐ Pro</span>}
          {streak && streak.current > 0 && (
            <span className="text-sm">🔥 {streak.current} day streak</span>
          )}
          <span className="text-sm opacity-60 mr-3">Hi, {user.name}</span>
          <button
            onClick={logout}
            className="text-sm btn btn-xs bg-transparent border border-neutral-500"
          >
            Log out
          </button>
        </div>
      </div>

      {view === "dashboard" ? (
        <Dashboard books={books} />
      ) : (
        <>
          <Header
            total={books.length}
            wishlist={books.filter((b) => b.status === "want to read").length}
            reading={books.filter((b) => b.status === "reading").length}
            completed={books.filter((b) => b.status === "completed").length}
          />
          <Input onAdd={onAdd} onUpgrade={upgrade} />
          <Infobar
            total={books.length}
            wishlist={books.filter((b) => b.status === "want to read").length}
            completed={books.filter((b) => b.status === "completed").length}
            reading={books.filter((b) => b.status === "reading").length}
            filter={filter}
            onFilter={setFilter}
          />
          <Booklist
            books={filterebooks}
            onDel={handleDelete}
            onStatus={handleStatus}
            onDetails={handleDetails}
            onProgress={onProgress}
          />
        </>
      )}
    </div>
  );
};

export default App;