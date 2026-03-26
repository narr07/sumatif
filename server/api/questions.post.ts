export default defineEventHandler(async (event) => {
	const body = await readBody(event);

	const schema = z.object({
		subject: z.string().min(1, "Mata pelajaran wajib diisi"),
		class_level: z.string().min(1, "Kelas wajib diisi"),
		topic: z.string().optional().default(""),
		question_text: z.string().min(1, "Teks soal wajib diisi"),
		image_path: z.string().optional().default(""),
		option_a: z.string().min(1, "Opsi A wajib diisi"),
		option_b: z.string().min(1, "Opsi B wajib diisi"),
		option_c: z.string().min(1, "Opsi C wajib diisi"),
		option_d: z.string().min(1, "Opsi D wajib diisi"),
		correct_answer: z.enum(["A", "B", "C", "D"]),
		score_weight: z.number().default(1),
		difficulty: z.enum(["mudah", "sedang", "sulit"]).default("sedang")
	});

	const data = schema.parse(body);
	const db = useDb();

	const result = db.prepare(`
		INSERT INTO questions (subject, class_level, topic, question_text, image_path, option_a, option_b, option_c, option_d, correct_answer, score_weight, difficulty)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`).run(
		data.subject,
		data.class_level,
		data.topic,
		data.question_text,
		data.image_path,
		data.option_a,
		data.option_b,
		data.option_c,
		data.option_d,
		data.correct_answer,
		data.score_weight,
		data.difficulty
	);

	setResponseStatus(event, 201);
	return { id: result.lastInsertRowid, ...data };
});
