import { randomBytes } from "node:crypto";

export default defineEventHandler(async (event) => {
	const body = await readBody(event);

	const schema = z.object({
		title: z.string().min(1, "Judul ujian wajib diisi"),
		subject: z.string().min(1, "Mata pelajaran wajib diisi"),
		class_target: z.string().min(1, "Kelas target wajib diisi"),
		duration_minutes: z.number().min(1).default(60),
		start_time: z.string().optional().default(""),
		end_time: z.string().optional().default(""),
		token: z.string().optional(),
		randomize_questions: z.boolean().default(false),
		randomize_options: z.boolean().default(false)
	});

	const data = schema.parse(body);
	const db = useDb();

	// Auto-generate token if not provided
	const token = data.token || randomBytes(3).toString("hex").toUpperCase();

	const result = db.prepare(`
		INSERT INTO exams (title, subject, class_target, duration_minutes, start_time, end_time, token, randomize_questions, randomize_options)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
	`).run(
		data.title,
		data.subject,
		data.class_target,
		data.duration_minutes,
		data.start_time,
		data.end_time,
		token,
		data.randomize_questions ? 1 : 0,
		data.randomize_options ? 1 : 0
	);

	setResponseStatus(event, 201);
	return { id: result.lastInsertRowid, token, ...data };
});
