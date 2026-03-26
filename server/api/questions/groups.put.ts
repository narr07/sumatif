export default defineEventHandler(async (event) => {
	const body = await readBody(event);
	const { old_class_level, old_subject, new_class_level, new_subject } = body;

	if (!old_class_level || !old_subject || !new_class_level || !new_subject) {
		throw createError({ statusCode: 400, message: "Parameter tidak lengkap" });
	}

	const db = useDb();

	db.prepare(`
		UPDATE questions 
		SET class_level = ?, subject = ? 
		WHERE class_level = ? AND subject = ?
	`).run(new_class_level, new_subject, old_class_level, old_subject);

	return { success: true, message: "Bank soal berhasil diperbarui" };
});
