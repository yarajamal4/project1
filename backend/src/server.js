import express from "express";
import cors from "cors";
import auth from "./routes/auth.js";
import subjects from "./routes/subjects.js";
import quizzes from "./routes/quizzes.js";
import results from "./routes/results.js";
import flashcards from "./routes/flashcards.js";
if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is missing in .env");
const app = express();
app.use(express.json());
app.use(cors());
Object.entries({ auth, subjects, quizzes, results, flashcards }).forEach(([name, r]) => app.use(`/api/${name}`, r));
app.use((err, req, res, next) => {
  const status = err.code === "ER_ROW_IS_REFERENCED_2" ? 409 : err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 409 && err.code ? "Cannot delete: students already have results for it." : status === 500 ? "Server error" : err.message });
});
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Quizzy API running on port ${PORT}`);
});