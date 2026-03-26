export default defineEventHandler(async (event) => {
	const body = await readBody(event);

	const schema = z.object({
		nis: z.string().min(1, "NIS wajib diisi"),
		name: z.string().min(1, "Nama wajib diisi"),
		class_name: z.string().min(1, "Kelas wajib diisi"),
		username: z.string().min(1, "Username wajib diisi"),
		password: z.string().min(4, "Password minimal 4 karakter")
	});

	const data = schema.parse(body);
	const db = useDb();

	// Check uniqueness
	const existingNis = db.prepare("SELECT id FROM students WHERE nis = ?").get(data.nis);
	if (existingNis) {
		throw createError({ statusCode: 409, message: "NIS sudah terdaftar" });
	}
	const existingUsername = db.prepare("SELECT id FROM students WHERE username = ?").get(data.username);
	if (existingUsername) {
		throw createError({ statusCode: 409, message: "Username sudah terdaftar" });
	}

	const passwordHash = hashPassword(data.password);

	const result = db.prepare(
		"INSERT INTO students (nis, name, class_name, username, password_hash) VALUES (?, ?, ?, ?, ?)"
	).run(data.nis, data.name, data.class_name, data.username, passwordHash);

	setResponseStatus(event, 201);
	return { id: result.lastInsertRowid, nis: data.nis, name: data.name, class_name: data.class_name, username: data.username };
});
