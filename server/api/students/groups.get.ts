export default defineEventHandler(async () => {
	const db = useDb();
	const groups = db.prepare(`
		SELECT class_name, COUNT(*) as sum_students 
		FROM students 
		GROUP BY class_name 
		ORDER BY class_name ASC
	`).all();
	return groups;
});
