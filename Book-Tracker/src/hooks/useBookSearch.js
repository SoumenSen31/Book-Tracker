import { useState, useEffect } from "react";

const useBookSearch = (query) => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query || query.trim().length < 3) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `https://openlibrary.org/search.json?title=${encodeURIComponent(
            query,
          )}&limit=5&fields=key,title,author_name,cover_i`,
        );
        const data = await res.json();
        const items = (data.docs || []).map((doc) => ({
          id: doc.key,
          title: doc.title || "",
          author: (doc.author_name && doc.author_name[0]) || "Unknown",
          cover: doc.cover_i
            ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
            : "",
        }));
        setResults(items);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  return { results, loading };
};

export default useBookSearch;