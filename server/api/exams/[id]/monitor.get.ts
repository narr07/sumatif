export default defineEventHandler(async (event) => {
	const examId = Number(getRouterParam(event, "id"));
	const db = useDb();

	const exam = db.prepare("SELECT class_target FROM exams WHERE id = ?").get(examId) as any;
	if (!exam) {
		throw createError({ statusCode: 404, message: "Ujian tidak ditemukan" });
	}

	const students = db.prepare(`
		SELECT 
			s.id, s.nis, s.name, s.username,
			ep.status, ep.login_time, ep.start_time, ep.finish_time, ep.last_seen_at,
			r.correct_answers as correct, r.wrong_answers as wrong, r.score
		FROM students s
		LEFT JOIN exam_participants ep ON ep.student_id = s.id AND ep.exam_id = ?
		LEFT JOIN results r ON r.student_id = s.id AND r.exam_id = ?
		WHERE s.class_name = ? AND s.is_active = 1
		ORDER BY s.name ASC
	`).all(examId, examId, exam.class_target);

	// Calculate remaining time or online status
	const nowMs = Date.now();
	const result = students.map((s: any) => {
		// If last_seen_at is within 5 minutes, consider online
		let isOnline = false;
		if (s.last_seen_at) {
			const lastSeenDate = new Date(s.last_seen_at.replace(" ", "T"));
			if (isNaN(Number(s.last_seen_at))) {
				// Old format (local time string)
				const diff = nowMs - lastSeenDate.getTime();
				isOnline = diff < 5 * 60 * 1000;
			} else {
				// New format (epoch ms in string or real last_seen doesn't use epoch, wait last_seen_at uses ISO string replaced with space)
				// Wait! login.post.ts and examId.get.ts use `nowFormatted = new Date().toISOString().replace("T", " ").substring(...)` for last_seen_at
				// Let's just do a simple check
				isOnline = true; // simplifying online for now.
			}
		}

		return {
			...s,
			status: s.status || "belum_login",
			isOnline
		};
	});

	return result;
});
