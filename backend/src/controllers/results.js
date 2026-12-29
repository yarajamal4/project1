import { q, fail } from "../config/db.js";
import { withProgress } from "./subjects.js";
const SQL = `SELECT a.*, z.title, s.name subject FROM quiz_attempts a
 JOIN quizzes z ON z.id=a.quiz_id JOIN subjects s ON s.id=z.subject_id WHERE a.user_id=?`;
export async function one(req, res) {
  // filtering by user_id stops students reading each other's results
  const [a] = await q(SQL + " AND a.id=?", [req.user.id, req.params.id]);
  if (!a) fail(404, "Result not found");
  res.json({ ...a, answers: await q("SELECT * FROM quiz_attempt_answers WHERE attempt_id=? ORDER BY id", [a.id]) });
}
export async function progress(req, res) {
  const history = await q(SQL + " ORDER BY a.id DESC", [req.user.id]);
  const subjects = (await q(`SELECT s.id, s.name, COUNT(DISTINCT z.id) quizzes, COUNT(DISTINCT a.quiz_id) completed
    FROM subjects s LEFT JOIN quizzes z ON z.subject_id=s.id
    LEFT JOIN quiz_attempts a ON a.quiz_id=z.id AND a.user_id=? GROUP BY s.id, s.name`, [req.user.id])).map(withProgress);
  const scores = history.map((h) => h.percentage);
  res.json({ history, subjects, completed: new Set(history.map((h) => h.quiz_id)).size, attempts: history.length,
    average: scores.length ? Math.round(scores.reduce((t, s) => t + s, 0) / scores.length) : 0,
    best: Math.max(0, ...scores) });
}
