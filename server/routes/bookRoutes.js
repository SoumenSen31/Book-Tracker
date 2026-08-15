import express from "express";
import { getBooks, addBook, updateStatus, updateDetails, updateProgress, deleteBook } from "../controllers/bookController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/", getBooks);
router.post("/", addBook);
router.patch("/:id/status", updateStatus);
router.patch("/:id/details", updateDetails);
router.patch("/:id/progress", updateProgress);
router.delete("/:id", deleteBook);

export default router;