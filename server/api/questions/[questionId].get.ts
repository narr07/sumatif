export default defineEventHandler((event) => {
	const questionId = getRouterParam(event, "questionId");
	const db = useDb();

	const question = db.prepare("SELECT * FROM questions WHERE id = ?").get(questionId);

	if (!question) {
		throw createError({ statusCode: 404, message: "Soal tidak ditemukan" });
	}

	return question;
});
