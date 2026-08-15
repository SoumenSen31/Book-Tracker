import mongoose from "mongoose";

const bookSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["want to read", "reading", "completed"],
      default: "want to read",
    },
    cover: { type: String, default: "" },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    notes: { type: String, default: "" },
    totalPages: { type: Number, default: 0 },
    currentPage: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export default mongoose.model("Book", bookSchema);