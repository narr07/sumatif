export default defineEventHandler(async (event) => {
	const questionId = getRouterParam(event, "questionId");
	const body = await readBody(event);
	const db = useDb();

	const existing = db.prepare("SELECT * FROM questions WHERE id = ?").get(questionId);
	if (!existing) {
		throw createError({ statusCode: 404, message: "Soal tidak ditemukan" });
	}

	const schema = z.object({
		subject: z.string().min(1).optional(),
		class_level: z.string().min(1).optional(),
		topic: z.string().optional(),
		question_text: z.string().min(1).optional(),
		image_path: z.string().optional(),
		option_a: z.string().min(1).optional(),
		option_b: z.string().min(1).optional(),
		option_c: z.string().min(1).optional(),
		option_d: z.string().min(1).optional(),
		correct_answer: z.enum(["A", "B", "C", "D"]).optional(),
		score_weight: z.number().optional(),
		difficulty: z.enum(["mudah", "sedang", "sulit"]).optional(),
		is_active: z.number().min(0).max(1).optional()
	});

	const data = schema.parse(body);

	const fields = Object.keys(data).filter((k) => data[k as keyof typeof data] !== undefined);
	if (fields.length === 0) {
		throw createError({ statusCode: 400, message: "Tidak ada data untuk diubah" });
	}

	const sets = fields.map((f) => `${f} = ?`).join(", ");
	const values = fields.map((f) => data[f as keyof typeof data]);

	db.prepare(`UPDATE questions SET ${sets}, updated_at = datetime('now', 'localtime') WHERE id = ?`).run(...values, questionId);

	return db.prepare("SELECT * FROM questions WHERE id = ?").get(questionId);
});
