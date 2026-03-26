export default defineEventHandler((event) => {
	const db = useDb();
	const query = getQuery(event);

	const page = Number(query.page) || 1;
	const limit = Number(query.limit) || 20;
	const offset = (page - 1) * limit;
	const search = (query.search as string) || "";
	const className = (query.class_name as string) || "";

	let where = "WHERE 1=1";
	const params: any[] = [];

	if (search) {
		where += " AND (name LIKE ? OR nis LIKE ? OR username LIKE ?)";
		params.push(`%${search}%`, `%${search}%`, `%${search}%`);
	}
	if (className) {
		where += " AND class_name = ?";
		params.push(className);
	}

	const total = (db.prepare(`SELECT COUNT(*) as count FROM students ${where}`).get(...params) as any).count;
	const students = db.prepare(`SELECT id, nis, name, class_name, username, is_active, created_at, updated_at FROM students ${where} ORDER BY class_name, name LIMIT ? OFFSET ?`).all(...params, limit, offset);

	return { data: students, total, page, limit, totalPages: Math.ceil(total / limit) };
});
