export default defineEventHandler(async (event) => {
	const body = await readBody(event);

	if (!body?.token || !body?.username) {
		throw createError({ statusCode: 400, message: "Token dan username wajib diisi" });
	}

	const db = useDb();

	// Find active exam by token
	const exam = db.prepare(
		"SELECT * FROM exams WHERE token = ? AND status = 'active'"
	).get(body.token) as any;

	if (!exam) {
		throw createError({ statusCode: 404, message: "Token ujian tidak valid atau ujian belum aktif" });
	}

	// Find student by username
	const student = db.prepare(
		"SELECT * FROM students WHERE username = ? AND is_active = 1"
	).get(body.username) as any;

	if (!student) {
		throw createError({ statusCode: 404, message: "Username siswa tidak ditemukan" });
	}

	// Verify password (verifyPassword is auto-imported from server/utils/password)
	if (!verifyPassword(body.password || "", student.password_hash)) {
		throw createError({ statusCode: 401, message: "Password salah" });
	}

	// Check if already participated and finished
	const existing = db.prepare(
		"SELECT * FROM exam_participants WHERE exam_id = ? AND student_id = ?"
	).get(exam.id, student.id) as any;

	if (existing && existing.status === "finished") {
		throw createError({ statusCode: 403, message: "Anda sudah menyelesaikan ujian ini" });
	}

	// Create or update participant record
	const now = new Date().toISOString().replace("T", " ").substring(0, 19);

	if (!existing) {
		db.prepare(
			"INSERT INTO exam_participants (exam_id, student_id, login_time, status, last_seen_at) VALUES (?, ?, ?, 'logged_in', ?)"
		).run(exam.id, student.id, now, now);
	} else {
		db.prepare(
			"UPDATE exam_participants SET login_time = ?, status = 'logged_in', last_seen_at = ? WHERE id = ?"
		).run(now, now, existing.id);
	}

	// Create student session
	const token = createSession(student.id, student.username, "student");
	setCookie(event, "sumatif_student_session", token, {
		httpOnly: true,
		path: "/",
		maxAge: 60 * 60 * 4 // 4 hours
	});

	return {
		success: true,
		student: {
			id: student.id,
			name: student.name,
			nis: student.nis,
			class_name: student.class_name
		},
		exam: {
			id: exam.id,
			title: exam.title,
			subject: exam.subject,
			duration_minutes: exam.duration_minutes
		}
	};
});
