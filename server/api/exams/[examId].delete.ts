export default defineEventHandler((event) => {
	const examId = getRouterParam(event, "examId");
	const db = useDb();

	const existing = db.prepare("SELECT * FROM exams WHERE id = ?").get(examId);
	if (!existing) {
		throw createError({ statusCode: 404, message: "Ujian tidak ditemukan" });
	}

	db.prepare("DELETE FROM exams WHERE id = ?").run(examId);
	return { success: true, message: "Ujian berhasil dihapus" };
});
