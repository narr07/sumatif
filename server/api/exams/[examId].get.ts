export default defineEventHandler((event) => {
	const examId = getRouterParam(event, "examId");
	const db = useDb();

	const exam = db.prepare("SELECT * FROM exams WHERE id = ?").get(examId);
	if (!exam) {
		throw createError({ statusCode: 404, message: "Ujian tidak ditemukan" });
	}

	// Get question count for this exam
	const questionCount = (db.prepare("SELECT COUNT(*) as count FROM exam_questions WHERE exam_id = ?").get(examId) as any).count;
	// Get participant count
	const participantCount = (db.prepare("SELECT COUNT(*) as count FROM exam_participants WHERE exam_id = ?").get(examId) as any).count;

	return { ...(exam as any), questionCount, participantCount };
});
