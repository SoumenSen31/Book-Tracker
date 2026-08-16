import React from "react";

const Infobar = ({ total, wishlist, completed, reading, filter, onFilter }) => {
  const pill = (key, label, count) => {
    const active = filter === key;
    return (
      <button
        onClick={() => onFilter(key)}
        className={`text-sm rounded-full px-4 py-2 border ${
          active
            ? "bg-white text-black border-white font-semibold"
            : "bg-transparent border-neutral-500 opacity-70 hover:opacity-100"
        }`}
      >
        {label} <span className="opacity-70">{count}</span>
      </button>
    );
  };

  return (
    <div className="mt-5 mb-5 flex flex-wrap justify-center gap-2">
      {pill("all", "All", total)}
      {pill("wishlist", "Wishlist", wishlist)}
      {pill("reading", "Reading", reading)}
      {pill("completed", "Finished", completed)}
    </div>
  );
};

export default Infobar;