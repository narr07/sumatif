export default defineEventHandler((event) => {
	const db = useDb();
	const query = getQuery(event);

	const page = Number(query.page) || 1;
	const limit = Number(query.limit) || 20;
	const offset = (page - 1) * limit;
	const search = (query.search as string) || "";
	const subject = (query.subject as string) || "";
	const classLevel = (query.class_level as string) || "";
	const difficulty = (query.difficulty as string) || "";

	let where = "WHERE 1=1";
	const params: any[] = [];

	if (search) {
		where += " AND (question_text LIKE ? OR topic LIKE ?)";
		params.push(`%${search}%`, `%${search}%`);
	}
	if (subject) {
		where += " AND subject = ?";
		params.push(subject);
	}
	if (classLevel) {
		where += " AND class_level = ?";
		params.push(classLevel);
	}
	if (difficulty) {
		where += " AND difficulty = ?";
		params.push(difficulty);
	}

	const total = (db.prepare(`SELECT COUNT(*) as count FROM questions ${where}`).get(...params) as any).count;
	const questions = db.prepare(`SELECT * FROM questions ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`).all(...params, limit, offset);

	return {
		data: questions,
		total,
		page,
		limit,
		totalPages: Math.ceil(total / limit)
	};
});
