export default defineEventHandler((event) => {
	const questionId = getRouterParam(event, "questionId");
	const db = useDb();

	const existing = db.prepare("SELECT * FROM questions WHERE id = ?").get(questionId);
	if (!existing) {
		throw createError({ statusCode: 404, message: "Soal tidak ditemukan" });
	}

	db.prepare("DELETE FROM questions WHERE id = ?").run(questionId);

	return { success: true, message: "Soal berhasil dihapus" };
});
