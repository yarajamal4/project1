import { q, pool, fail } from "../config/db.js";
import { grade } from "../models/grade.js";
const SQL = `SELECT z.*, s.name subject, (SELECT COUNT(*) FROM quiz_questions x WHERE x.quiz_id=z.id) questions
 FROM quizzes z JOIN subjects s ON s.id=z.subject_id`;
export const list = async (req, res) => {
  const sql = SQL + (req.query.subject ? " WHERE s.id=?" : "");
  const params = req.query.subject ? [req.query.subject] : [];

  res.json(await q(sql, params));
};
export async function one(req, res) {
  const [quiz] = await q(SQL + " WHERE z.id=?", [req.params.id]);
  if (!quiz) fail(404, "Quiz not found");
  // correct_index is deliberately not selected
  const questions = await q("SELECT id,question,options FROM quiz_questions WHERE quiz_id=? ORDER BY id", [quiz.id]);
  res.json({ ...quiz, questions });
}
export async function submit(req, res) {
  const questions = await q("SELECT * FROM quiz_questions WHERE quiz_id=? ORDER BY id", [req.params.id]);
  if (!questions.length) fail(404, "Quiz not found");
  const g = grade(questions, req.body?.answers);
  const db = await pool.getConnection();
  try {
    await db.beginTransaction();
    const [a] = await db.query("INSERT INTO quiz_attempts (user_id,quiz_id,score,total_questions,percentage) VALUES (?,?,?,?,?)",
      [req.user.id, req.params.id, g.score, g.total, g.percentage]);
    await db.query("INSERT INTO quiz_attempt_answers (attempt_id,question_id,question_text,selected_answer,correct_answer,is_correct,is_unanswered) VALUES ?",
      [g.rows.map((r) => [a.insertId, r.questionId, r.question, r.selected, r.correct, r.isCorrect, r.unanswered])]);
    await db.commit();
    res.status(201).json({ attemptId: a.insertId });
  } catch (e) { await db.rollback(); throw e; } finally { db.release(); }
}
// Create or replace a quiz (admin). Body: {subjectId,title,duration,difficulty,questions:[{question,options,correctIndex}]}
export async function save(req, res) {
  const { subjectId, title, duration = 15, difficulty = "Easy", icon = "📝", color = "purple", questions } = req.body || {};
  if (!subjectId || !title || !questions?.length || questions.some((x) => !x.question || !Array.isArray(x.options) || x.options[x.correctIndex] === undefined))
    fail(400, "Invalid quiz data");
  const db = await pool.getConnection();
  try {
    await db.beginTransaction();
    const vals = [subjectId, title, duration, difficulty, icon, color];
    let id = req.params.id;
    if (id) {
      const [r] = await db.query("UPDATE quizzes SET subject_id=?,title=?,duration=?,difficulty=?,icon=?,color=? WHERE id=?", [...vals, id]);
      if (!r.affectedRows) fail(404, "Quiz not found");
      await db.query("DELETE FROM quiz_questions WHERE quiz_id=?", [id]);
    } else id = (await db.query("INSERT INTO quizzes (subject_id,title,duration,difficulty,icon,color) VALUES (?,?,?,?,?,?)", vals))[0].insertId;
    await db.query("INSERT INTO quiz_questions (quiz_id,question,options,correct_index) VALUES ?",
      [questions.map((x) => [id, x.question, JSON.stringify(x.options), x.correctIndex])]);
    await db.commit();
    res.json({ id: Number(id) });
  } catch (e) { await db.rollback(); throw e; } finally { db.release(); }
}
export async function remove(req, res) {
  await q("DELETE FROM quizzes WHERE id=?", [req.params.id]);
  res.json({ message: "Deleted" });
}
