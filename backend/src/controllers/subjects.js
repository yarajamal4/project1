import { q, fail } from "../config/db.js";
const SQL = `SELECT s.*,
 (SELECT COUNT(*) FROM quizzes z WHERE z.subject_id=s.id) quizzes,
 (SELECT COUNT(*) FROM flashcards f WHERE f.subject_id=s.id) flashcards,
 (SELECT COUNT(DISTINCT a.quiz_id) FROM quiz_attempts a JOIN quizzes z ON z.id=a.quiz_id
   WHERE z.subject_id=s.id AND a.user_id=?) completed FROM subjects s`;
export const withProgress = (s) => ({ ...s, progress: s.quizzes ? Math.round((s.completed / s.quizzes) * 100) : 0 });
const values = (b) => {
  if (!b?.name) fail(400, "name is required");
  return [b.name, b.category || "General", b.description || "", b.icon || "📘", b.color || "purple", JSON.stringify(b.topics || [])];
};
export const list = async (req, res) => res.json((await q(SQL, [req.user.id])).map(withProgress));
export async function one(req, res) {
  const [s] = await q(SQL + " WHERE s.id=?", [req.user.id, req.params.id]);
  if (!s) fail(404, "Subject not found");
  res.json(withProgress(s));
}
export async function create(req, res) {
  const r = await q("INSERT INTO subjects (name,category,description,icon,color,topics) VALUES (?,?,?,?,?,?)", values(req.body));
  res.status(201).json({ id: r.insertId });
}
export async function update(req, res) {
  const r = await q("UPDATE subjects SET name=?,category=?,description=?,icon=?,color=?,topics=? WHERE id=?", [...values(req.body), req.params.id]);
  if (!r.affectedRows) fail(404, "Subject not found");
  res.json({ message: "Updated" });
}
export async function remove(req, res) {
  await q("DELETE FROM subjects WHERE id=?", [req.params.id]);
  res.json({ message: "Deleted" });
}
