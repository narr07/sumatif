export default defineEventHandler(async (event) => {
	const examId = getRouterParam(event, "examId");
	const body = await readBody(event);
	const db = useDb();

	const existing = db.prepare("SELECT * FROM exams WHERE id = ?").get(examId);
	if (!existing) {
		throw createError({ statusCode: 404, message: "Ujian tidak ditemukan" });
	}

	const schema = z.object({
		title: z.string().min(1).optional(),
		subject: z.string().min(1).optional(),
		class_target: z.string().min(1).optional(),
		duration_minutes: z.number().min(1).optional(),
		start_time: z.string().optional(),
		end_time: z.string().optional(),
		token: z.string().optional(),
		randomize_questions: z.boolean().optional(),
		randomize_options: z.boolean().optional(),
		status: z.enum(["draft", "active", "finished", "cancelled"]).optional()
	});

	const data = schema.parse(body);

	const updates: string[] = [];
	const values: any[] = [];

	for (const [key, value] of Object.entries(data)) {
		if (value !== undefined) {
			if (key === "randomize_questions" || key === "randomize_options") {
				updates.push(`${key} = ?`);
				values.push(value ? 1 : 0);
			} else {
				updates.push(`${key} = ?`);
				values.push(value);
			}
		}
	}

	if (updates.length === 0) {
		throw createError({ statusCode: 400, message: "Tidak ada data untuk diubah" });
	}

	updates.push("updated_at = datetime('now', 'localtime')");
	db.prepare(`UPDATE exams SET ${updates.join(", ")} WHERE id = ?`).run(...values, examId);

	return db.prepare("SELECT * FROM exams WHERE id = ?").get(examId);
});
