export default defineEventHandler(async (event) => {
	const body = await readBody(event);
	const { class_name } = body;

	if (!class_name) {
		throw createError({ statusCode: 400, message: "Parameter tidak lengkap" });
	}

	const db = useDb();
	
	db.prepare(`
		DELETE FROM students 
		WHERE class_name = ?
	`).run(class_name);

	return { success: true, message: "Kelas dan seluruh siswanya berhasil dihapus" };
});
