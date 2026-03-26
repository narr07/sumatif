export default defineEventHandler((event) => {
	const studentId = getRouterParam(event, "studentId");
	const db = useDb();

	const existing = db.prepare("SELECT * FROM students WHERE id = ?").get(studentId);
	if (!existing) {
		throw createError({ statusCode: 404, message: "Siswa tidak ditemukan" });
	}

	db.prepare("DELETE FROM students WHERE id = ?").run(studentId);
	return { success: true, message: "Siswa berhasil dihapus" };
});
