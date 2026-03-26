/**
 * Save/update a student's answer for one question.
 * POST /api/student/exam/:examId/answer
 */
export default defineEventHandler(async (event) => {
	const session = requireStudentSession(event);
	const examId = Number(getRouterParam(event, "examId"));
	const body = await readBody(event);

	if (!body?.question_id) {
		throw createError({ statusCode: 400, message: "question_id wajib diisi" });
	}

	const db = useDb();

	// Verify participation and status
	const participant = db.prepare(
		"SELECT * FROM exam_participants WHERE exam_id = ? AND student_id = ? AND status = 'in_progress'"
	).get(examId, session.userId) as any;
	if (!participant) {
		throw createError({ statusCode: 403, message: "Sesi ujian tidak aktif" });
	}

	// Check time hasn't expired (start_time is epoch ms)
	const exam = db.prepare("SELECT duration_minutes FROM exams WHERE id = ?").get(examId) as any;
	const startTimeMs = Number(participant.start_time);
	const elapsed = Math.floor((Date.now() - startTimeMs) / 1000);
	if (elapsed > exam.duration_minutes * 60) {
		throw createError({ statusCode: 403, message: "Waktu ujian sudah habis" });
	}

	const now = new Date().toISOString().replace("T", " ").substring(0, 19);

	// Upsert answer
	db.prepare(`
		INSERT INTO answers (exam_id, student_id, question_id, selected_answer, is_marked_doubt, saved_at)
		VALUES (?, ?, ?, ?, ?, ?)
		ON CONFLICT(exam_id, student_id, question_id)
		DO UPDATE SET selected_answer = excluded.selected_answer, is_marked_doubt = excluded.is_marked_doubt, saved_at = excluded.saved_at
	`).run(
		examId,
		session.userId,
		body.question_id,
		body.selected_answer || null,
		body.is_marked_doubt ? 1 : 0,
		now
	);

	// Update last_seen
	db.prepare("UPDATE exam_participants SET last_seen_at = ? WHERE id = ?").run(now, participant.id);

	return { success: true };
});
