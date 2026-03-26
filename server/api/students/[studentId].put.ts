export default defineEventHandler(async (event) => {
	const studentId = getRouterParam(event, "studentId");
	const body = await readBody(event);
	const db = useDb();

	const existing = db.prepare("SELECT * FROM students WHERE id = ?").get(studentId);
	if (!existing) {
		throw createError({ statusCode: 404, message: "Siswa tidak ditemukan" });
	}

	const schema = z.object({
		nis: z.string().min(1).optional(),
		name: z.string().min(1).optional(),
		class_name: z.string().min(1).optional(),
		username: z.string().min(1).optional(),
		password: z.string().min(4).optional(),
		is_active: z.number().min(0).max(1).optional()
	});

	const data = schema.parse(body);

	// Build update
	const updates: string[] = [];
	const values: any[] = [];

	if (data.nis !== undefined) {
		updates.push("nis = ?"); values.push(data.nis);
	}
	if (data.name !== undefined) {
		updates.push("name = ?"); values.push(data.name);
	}
	if (data.class_name !== undefined) {
		updates.push("class_name = ?"); values.push(data.class_name);
	}
	if (data.username !== undefined) {
		updates.push("username = ?"); values.push(data.username);
	}
	if (data.password !== undefined) {
		updates.push("password_hash = ?"); values.push(hashPassword(data.password));
	}
	if (data.is_active !== undefined) {
		updates.push("is_active = ?"); values.push(data.is_active);
	}

	if (updates.length === 0) {
		throw createError({ statusCode: 400, message: "Tidak ada data untuk diubah" });
	}

	updates.push("updated_at = datetime('now', 'localtime')");
	db.prepare(`UPDATE students SET ${updates.join(", ")} WHERE id = ?`).run(...values, studentId);

	const updated = db.prepare("SELECT id, nis, name, class_name, username, is_active, created_at, updated_at FROM students WHERE id = ?").get(studentId);
	return updated;
});
