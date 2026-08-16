import React from "react";

const Header = ({ total, wishlist, completed, reading }) => {
  return (
    <div className="p-5 md:p-10 w-full md:w-3/4 lg:w-1/2">
      <h1 className="text-3xl font-bold">📖 My Book Tracker</h1>
      <p className="mt-2 opacity-60">
        Track what you read, want to read, and finished
      </p>
      <div className="flex flex-wrap gap-3 mt-6">
        <div className="rounded-lg border border-neutral-500 px-4 py-2.5 min-w-[110px]">
          <p className="text-xs uppercase opacity-60">Total Books</p>
          <p className="text-2xl font-bold">{total}</p>
        </div>
        <div className="rounded-lg border border-neutral-500 px-4 py-2.5 min-w-[110px]">
          <p className="text-xs uppercase opacity-60">Wishlist</p>
          <p className="text-2xl font-bold">{wishlist}</p>
        </div>
        <div className="rounded-lg border border-neutral-500 px-4 py-2.5 min-w-[110px]">
          <p className="text-xs uppercase opacity-60">Reading</p>
          <p className="text-2xl font-bold">{reading}</p>
        </div>
        <div className="rounded-lg border border-neutral-500 px-4 py-2.5 min-w-[110px]">
          <p className="text-xs uppercase opacity-60">Completed</p>
          <p className="text-2xl font-bold">{completed}</p>
        </div>
      </div>
    </div>
  );
};

export default Header;