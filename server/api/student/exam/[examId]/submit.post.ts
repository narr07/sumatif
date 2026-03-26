/**
 * Submit exam — calculate score and finalize.
 * POST /api/student/exam/:examId/submit
 */
export default defineEventHandler(async (event) => {
	const session = requireStudentSession(event);
	const examId = Number(getRouterParam(event, "examId"));
	const db = useDb();

	// Verify participation
	const participant = db.prepare(
		"SELECT * FROM exam_participants WHERE exam_id = ? AND student_id = ?"
	).get(examId, session.userId) as any;
	if (!participant) {
		throw createError({ statusCode: 403, message: "Anda tidak terdaftar untuk ujian ini" });
	}
	if (participant.status === "finished") {
		throw createError({ statusCode: 403, message: "Ujian sudah diselesaikan sebelumnya" });
	}

	// Get all questions for this exam
	let questions = db.prepare(`
		SELECT q.id, q.correct_answer, q.score_weight
		FROM exam_questions eq
		JOIN questions q ON q.id = eq.question_id
		WHERE eq.exam_id = ?
	`).all(examId) as any[];

	// Fallback if no explicit exam_questions
	if (questions.length === 0) {
		const exam = db.prepare("SELECT subject, class_target FROM exams WHERE id = ?").get(examId) as any;
		questions = db.prepare(`
			SELECT id, correct_answer, score_weight
			FROM questions
			WHERE subject = ? AND class_level = ? AND is_active = 1
		`).all(exam.subject, exam.class_target) as any[];
	}

	// Get student's answers
	const answers = db.prepare(
		"SELECT question_id, selected_answer FROM answers WHERE exam_id = ? AND student_id = ?"
	).all(examId, session.userId) as any[];

	const answerMap: Record<number, string | null> = {};
	for (const a of answers) {
		answerMap[a.question_id] = a.selected_answer;
	}

	// Calculate score
	let totalCorrect = 0;
	let totalWrong = 0;
	let unanswered = 0;
	let totalWeight = 0;
	let earnedWeight = 0;

	for (const q of questions) {
		totalWeight += q.score_weight;
		const studentAnswer = answerMap[q.id];
		if (!studentAnswer) {
			unanswered++;
		} else if (studentAnswer === q.correct_answer) {
			totalCorrect++;
			earnedWeight += q.score_weight;
		} else {
			totalWrong++;
		}
	}

	const finalScore = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100 * 100) / 100 : 0;

	const now = new Date().toISOString().replace("T", " ").substring(0, 19);

	// Save result
	db.prepare(`
		INSERT INTO results (exam_id, student_id, total_correct, total_wrong, unanswered, final_score, submitted_at)
		VALUES (?, ?, ?, ?, ?, ?, ?)
		ON CONFLICT(exam_id, student_id)
		DO UPDATE SET total_correct = excluded.total_correct, total_wrong = excluded.total_wrong,
		unanswered = excluded.unanswered, final_score = excluded.final_score, submitted_at = excluded.submitted_at
	`).run(examId, session.userId, totalCorrect, totalWrong, unanswered, finalScore, now);

	// Update participant status
	db.prepare(
		"UPDATE exam_participants SET status = 'finished', finish_time = ? WHERE exam_id = ? AND student_id = ?"
	).run(now, examId, session.userId);

	return {
		success: true,
		result: {
			totalQuestions: questions.length,
			totalCorrect,
			totalWrong,
			unanswered,
			finalScore
		}
	};
});
