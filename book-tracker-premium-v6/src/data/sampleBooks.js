// Sample library seeded on first run so the dashboard, charts, streak and
// heatmap look alive immediately. Every sample book is flagged `isSample: true`
// and can be removed in one click from Settings ("Remove sample library") —
// the user's own books are never touched.

export const SAMPLE_BOOKS = [
  { title: "Atomic Habits", author: "James Clear", status: "reading", genre: "Self-improvement", shelf: "Growth", totalPages: 320, currentPage: 214, rating: 5, notes: "Habit stacking finally clicked. The 2-minute rule is gold.", coverStyle: 0 },
  { title: "Deep Work", author: "Cal Newport", status: "reading", genre: "Productivity", shelf: "Growth", totalPages: 304, currentPage: 96, rating: 4, notes: "Trying the shutdown ritual this week.", coverStyle: 1 },
  { title: "The Midnight Library", author: "Matt Haig", status: "reading", genre: "Fiction", shelf: "Evening reads", totalPages: 304, currentPage: 187, rating: 4, notes: "", coverStyle: 2 },
  { title: "Sapiens", author: "Yuval Noah Harari", status: "completed", genre: "History", shelf: "Big ideas", totalPages: 443, currentPage: 443, rating: 5, notes: "The wheat domesticated us — still thinking about that chapter.", coverStyle: 3, finishedDaysAgo: 12 },
  { title: "The Alchemist", author: "Paulo Coelho", status: "completed", genre: "Fiction", shelf: "Evening reads", totalPages: 208, currentPage: 208, rating: 4, notes: "", coverStyle: 4, finishedDaysAgo: 30 },
  { title: "Thinking, Fast and Slow", author: "Daniel Kahneman", status: "completed", genre: "Psychology", shelf: "Big ideas", totalPages: 499, currentPage: 499, rating: 5, notes: "System 1 vs System 2 — dense but worth it.", coverStyle: 5, finishedDaysAgo: 55 },
  { title: "Clean Code", author: "Robert C. Martin", status: "completed", genre: "Technology", shelf: "Craft", totalPages: 464, currentPage: 464, rating: 4, notes: "Naming chapter alone justified the price.", coverStyle: 6, finishedDaysAgo: 80 },
  { title: "Project Hail Mary", author: "Andy Weir", status: "wishlist", genre: "Sci-fi", shelf: "Evening reads", totalPages: 476, currentPage: 0, rating: 0, notes: "Everyone keeps recommending this one.", coverStyle: 7 },
  { title: "The Design of Everyday Things", author: "Don Norman", status: "wishlist", genre: "Design", shelf: "Craft", totalPages: 368, currentPage: 0, rating: 0, notes: "", coverStyle: 8 },
  { title: "Piranesi", author: "Susanna Clarke", status: "wishlist", genre: "Fantasy", shelf: "Evening reads", totalPages: 272, currentPage: 0, rating: 0, notes: "", coverStyle: 9 },
  { title: "Why We Sleep", author: "Matthew Walker", status: "wishlist", genre: "Science", shelf: "Growth", totalPages: 368, currentPage: 0, rating: 0, notes: "", coverStyle: 10 },
  { title: "Gitanjali", author: "Rabindranath Tagore", status: "completed", genre: "Poetry", shelf: "Big ideas", totalPages: 128, currentPage: 128, rating: 5, notes: "Re-read every winter.", coverStyle: 11, finishedDaysAgo: 5 },
];

// Curated "Discover" suggestions. One click adds them to Want to read.
export const SUGGESTIONS = [
  { title: "The Name of the Wind", author: "Patrick Rothfuss", genre: "Fantasy", totalPages: 662, blurb: "A legendary arcanist tells his own story — lush, musical, unputdownable.", coverStyle: 1 },
  { title: "Educated", author: "Tara Westover", genre: "Biography", totalPages: 334, blurb: "A memoir about escaping a survivalist childhood through education.", coverStyle: 4 },
  { title: "The Making of Prince of Persia", author: "Jordan Mechner", genre: "Technology", totalPages: 320, blurb: "Journals from creating a classic game — craft, doubt, and shipping.", coverStyle: 6 },
  { title: "Klara and the Sun", author: "Kazuo Ishiguro", genre: "Fiction", totalPages: 303, blurb: "An Artificial Friend watches the world and learns what love costs.", coverStyle: 8 },
  { title: "A Brief History of Time", author: "Stephen Hawking", genre: "Science", totalPages: 212, blurb: "Black holes and the Big Bang, explained for the rest of us.", coverStyle: 10 },
  { title: "The Midnight Library", author: "Matt Haig", genre: "Fiction", totalPages: 304, blurb: "Every regret opens a different life. Which one is worth living?", coverStyle: 2 },
];
