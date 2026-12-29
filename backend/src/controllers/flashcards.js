import { q, fail } from "../config/db.js";
const values = (b) => {
  if (!b?.subjectId || !b.question || !b.answer) fail(400, "subjectId, question and answer are required");
  return [b.subjectId, b.question, b.answer];
};
export const list = async (req, res) =>
  res.json(await q("SELECT f.*, s.name subject FROM flashcards f JOIN subjects s ON s.id=f.subject_id ORDER BY f.id"));
export async function create(req, res) {
  const r = await q("INSERT INTO flashcards (subject_id,question,answer) VALUES (?,?,?)", values(req.body));
  res.status(201).json({ id: r.insertId });
}
export async function update(req, res) {
  const r = await q("UPDATE flashcards SET subject_id=?,question=?,answer=? WHERE id=?", [...values(req.body), req.params.id]);
  if (!r.affectedRows) fail(404, "Flashcard not found");
  res.json({ message: "Updated" });
}
export async function remove(req, res) {
  await q("DELETE FROM flashcards WHERE id=?", [req.params.id]);
  res.json({ message: "Deleted" });
}
