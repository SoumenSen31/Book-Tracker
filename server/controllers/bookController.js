import Book from "../models/Book.js";
import User from "../models/User.js";

const nextStatus = {
  "want to read": "reading",
  reading: "completed",
  completed: "want to read",
};

const FREE_BOOK_LIMIT = 15;

export const getBooks = async (req, res) => {
  const books = await Book.find({ user: req.userId }).sort({ createdAt: 1 });
  res.json(books);
};

export const addBook = async (req, res) => {
  const { name, author, status, cover } = req.body;
  if (!name || !author) {
    return res.status(400).json({ message: "Title and author are required" });
  }

  const user = await User.findById(req.userId);
  if (!user.isPro) {
    const count = await Book.countDocuments({ user: req.userId });
    if (count >= FREE_BOOK_LIMIT) {
      return res.status(403).json({
        message: `Free plan is limited to ${FREE_BOOK_LIMIT} books. Upgrade to Pro for unlimited books.`,
        limitReached: true,
      });
    }
  }

  const book = await Book.create({
    user: req.userId,
    name,
    author,
    status: status || "want to read",
    cover: cover || "",
  });
  res.status(201).json(book);
};

export const updateStatus = async (req, res) => {
  const book = await Book.findOne({ _id: req.params.id, user: req.userId });
  if (!book) return res.status(404).json({ message: "Book not found" });
  book.status = nextStatus[book.status];
  await book.save();
  res.json(book);
};

export const updateDetails = async (req, res) => {
  const book = await Book.findOne({ _id: req.params.id, user: req.userId });
  if (!book) return res.status(404).json({ message: "Book not found" });
  const { rating, notes, cover } = req.body;
  if (rating !== undefined) book.rating = Math.max(0, Math.min(5, Number(rating)));
  if (notes !== undefined) book.notes = notes;
  if (cover !== undefined) book.cover = cover;
  await book.save();
  res.json(book);
};

export const updateProgress = async (req, res) => {
  const book = await Book.findOne({ _id: req.params.id, user: req.userId });
  if (!book) return res.status(404).json({ message: "Book not found" });

  const { currentPage, totalPages } = req.body;
  if (totalPages !== undefined) book.totalPages = Math.max(0, Number(totalPages));
  if (currentPage !== undefined) {
    const cap = book.totalPages > 0 ? book.totalPages : Number(currentPage);
    book.currentPage = Math.max(0, Math.min(Number(currentPage), cap));
  }
  await book.save();

  const user = await User.findById(req.userId);
  if (currentPage !== undefined) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const last = user.streak.lastActive ? new Date(user.streak.lastActive) : null;
    if (last) last.setHours(0, 0, 0, 0);

    if (!last || last.getTime() !== today.getTime()) {
      const oneDay = 86400000;
      const isConsecutive = last && today.getTime() - last.getTime() === oneDay;
      user.streak.current = isConsecutive ? user.streak.current + 1 : 1;
      user.streak.longest = Math.max(user.streak.longest, user.streak.current);
      user.streak.lastActive = today;
      await user.save();
    }
  }

  res.json({ book, streak: user.streak });
};

export const deleteBook = async (req, res) => {
  const book = await Book.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!book) return res.status(404).json({ message: "Book not found" });
  res.json({ id: req.params.id });
};