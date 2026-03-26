export default defineEventHandler(async (event) => {
	const body = await readBody(event);
	const { old_class_name, new_class_name } = body;

	if (!old_class_name || !new_class_name) {
		throw createError({ statusCode: 400, message: "Parameter tidak lengkap" });
	}

	const db = useDb();

	db.prepare(`
		UPDATE students 
		SET class_name = ? 
		WHERE class_name = ?
	`).run(new_class_name, old_class_name);

	return { success: true, message: "Nama kelas berhasil diperbarui" };
});
