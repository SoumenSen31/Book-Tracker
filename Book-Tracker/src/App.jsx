import React, { useState } from "react";
import Header from "./components/Header";
import Input from "./components/Input";
import Booklist from "./components/Booklist";
import Infobar from "./components/Infobar";
import Auth from "./components/Auth";
import useBooks from "./hooks/useBooks";
import { useAuth } from "./hooks/useAuth";

const App = () => {
  const { user, logout } = useAuth();
  const { books, handleDelete, onAdd, handleStatus } = useBooks();
  const [filter, setFilter] = useState("all");

  if (!user) return <Auth />;

  const filterebooks = books.filter((book) => {
    if (filter === "wishlist") return book.status === "want to read";
    if (filter === "reading") return book.status === "reading";
    if (filter === "completed") return book.status === "completed";
    return true;
  });
  return (
    <div className="flex flex-col justify-center items-center p-4">
      <div className="w-full md:w-3/4 lg:w-1/2 flex justify-end pt-2">
        <span className="text-sm opacity-60 mr-3">Hi, {user.name}</span>
        <button
          onClick={logout}
          className="text-sm btn btn-xs bg-transparent border border-neutral-500"
        >
          Log out
        </button>
      </div>
      <Header
        total={books.length}
        wishlist={books.filter((b) => b.status === "want to read").length}
        reading={books.filter((b) => b.status === "reading").length}
        completed={books.filter((b) => b.status === "completed").length}
      />
      <Input onAdd={onAdd} />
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
      />
    </div>
  );
};

export default App;