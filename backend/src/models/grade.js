// Grading happens only on the server. answers = { questionId: optionIndex }
export function grade(questions, answers = {}) {
  const rows = questions.map((q) => {
    const i = answers[q.id];
    const unanswered = !Number.isInteger(i) || q.options[i] === undefined;
    return { questionId: q.id, question: q.question, selected: unanswered ? null : q.options[i],
      correct: q.options[q.correct_index], isCorrect: !unanswered && i === q.correct_index, unanswered };
  });
  const score = rows.filter((r) => r.isCorrect).length;
  return { rows, score, total: rows.length, percentage: rows.length ? Math.round((score / rows.length) * 100) : 0 };
}
