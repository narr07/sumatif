export default defineEventHandler(async (event) => {
	const body = await readBody(event);
	const { class_level, subject } = body;

	if (!class_level || !subject) {
		throw createError({ statusCode: 400, message: "Parameter tidak lengkap" });
	}

	const db = useDb();
	
	db.prepare(`
		DELETE FROM questions 
		WHERE class_level = ? AND subject = ?
	`).run(class_level, subject);

	return { success: true, message: "Bank soal berhasil dihapus" };
});
