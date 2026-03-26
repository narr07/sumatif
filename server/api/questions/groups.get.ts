export default defineEventHandler(async () => {
	const db = useDb();
	const groups = db.prepare(`
		SELECT class_level, subject, COUNT(*) as sum_questions 
		FROM questions 
		GROUP BY class_level, subject 
		ORDER BY CAST(class_level AS INTEGER) ASC, subject ASC
	`).all();
	return groups;
});
