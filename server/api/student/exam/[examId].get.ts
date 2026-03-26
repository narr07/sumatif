/**
 * Start/resume an exam — returns questions for the student.
 * GET /api/student/exam/:examId
 */
export default defineEventHandler(async (event) => {
	const session = requireStudentSession(event);
	const examId = Number(getRouterParam(event, "examId"));
	const db = useDb();

	// Verify exam is active
	const exam = db.prepare("SELECT * FROM exams WHERE id = ? AND status = 'active'").get(examId) as any;
	if (!exam) {
		throw createError({ statusCode: 404, message: "Ujian tidak ditemukan atau belum aktif" });
	}

	// Verify participation
	const participant = db.prepare(
		"SELECT * FROM exam_participants WHERE exam_id = ? AND student_id = ?"
	).get(examId, session.userId) as any;
	if (!participant) {
		throw createError({ statusCode: 403, message: "Anda tidak terdaftar untuk ujian ini" });
	}
	if (participant.status === "finished") {
		throw createError({ statusCode: 403, message: "Anda sudah menyelesaikan ujian ini" });
	}

	// Mark as in_progress and set start time if first time
	// Use epoch timestamp (ms) to avoid timezone issues
	const now = String(Date.now());
	const nowFormatted = new Date().toISOString().replace("T", " ").substring(0, 19);
	if (participant.status === "logged_in" || participant.status === "registered") {
		db.prepare(
			"UPDATE exam_participants SET status = 'in_progress', start_time = ?, last_seen_at = ? WHERE id = ?"
		).run(now, nowFormatted, participant.id);
	} else {
		db.prepare(
			"UPDATE exam_participants SET last_seen_at = ? WHERE id = ?"
		).run(nowFormatted, participant.id);
	}

	// Get participant again to get start_time
	const updatedParticipant = db.prepare(
		"SELECT * FROM exam_participants WHERE id = ?"
	).get(participant.id) as any;

	// Get questions for this exam (via exam_questions or fallback to same subject+class)
	let questions = db.prepare(`
		SELECT q.id, q.question_text, q.image_path, q.option_a, q.option_b, q.option_c, q.option_d, eq.order_no
		FROM exam_questions eq
		JOIN questions q ON q.id = eq.question_id
		WHERE eq.exam_id = ?
		ORDER BY eq.order_no
	`).all(examId) as any[];

	// Fallback: if no explicit questions linked, get all active questions
	// (Admin should link questions to exams via exam_questions for best results)
	if (questions.length === 0) {
		questions = db.prepare(`
			SELECT id, question_text, image_path, option_a, option_b, option_c, option_d
			FROM questions
			WHERE is_active = 1
			ORDER BY id
		`).all() as any[];
	}

	// Randomize questions if enabled
	if (exam.randomize_questions) {
		for (let i = questions.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[questions[i], questions[j]] = [questions[j], questions[i]];
		}
	}

	// Get existing answers (for resume)
	const answers = db.prepare(
		"SELECT question_id, selected_answer, is_marked_doubt FROM answers WHERE exam_id = ? AND student_id = ?"
	).all(examId, session.userId) as any[];

	const answersMap: Record<number, { selected_answer: string | null, is_marked_doubt: boolean }> = {};
	for (const a of answers) {
		answersMap[a.question_id] = {
			selected_answer: a.selected_answer,
			is_marked_doubt: !!a.is_marked_doubt
		};
	}

	// Calculate remaining time using epoch timestamps
	const startTimeMs = Number(updatedParticipant.start_time);
	const elapsed = Math.floor((Date.now() - startTimeMs) / 1000);
	const totalSeconds = exam.duration_minutes * 60;
	const remainingSeconds = Math.max(0, totalSeconds - elapsed);

	return {
		exam: {
			id: exam.id,
			title: exam.title,
			subject: exam.subject,
			duration_minutes: exam.duration_minutes,
			randomize_options: !!exam.randomize_options
		},
		questions: questions.map((q: any, idx: number) => ({
			id: q.id,
			number: idx + 1,
			question_text: q.question_text,
			image_path: q.image_path,
			option_a: q.option_a,
			option_b: q.option_b,
			option_c: q.option_c,
			option_d: q.option_d,
			answer: answersMap[q.id]?.selected_answer || null,
			is_marked_doubt: answersMap[q.id]?.is_marked_doubt || false
		})),
		remainingSeconds,
		startTime: updatedParticipant.start_time
	};
});
