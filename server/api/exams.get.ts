export default defineEventHandler((event) => {
	const db = useDb();
	const query = getQuery(event);

	const page = Number(query.page) || 1;
	const limit = Number(query.limit) || 20;
	const offset = (page - 1) * limit;
	const status = (query.status as string) || "";

	let where = "WHERE 1=1";
	const params: any[] = [];

	if (status) {
		where += " AND status = ?";
		params.push(status);
	}

	const total = (db.prepare(`SELECT COUNT(*) as count FROM exams ${where}`).get(...params) as any).count;
	const exams = db.prepare(`SELECT * FROM exams ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`).all(...params, limit, offset);

	return { data: exams, total, page, limit, totalPages: Math.ceil(total / limit) };
});
