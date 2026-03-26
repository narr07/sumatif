import * as xlsx from "xlsx";

export default defineEventHandler(async (event) => {
	const formData = await readMultipartFormData(event);
	if (!formData || formData.length === 0) {
		throw createError({ statusCode: 400, message: "Tidak ada file yang diunggah" });
	}

	const file = formData.find((f) => f.name === "file");
	if (!file || !file.data) {
		throw createError({ statusCode: 400, message: "File wajib dikirim" });
	}

	const db = useDb();
	let rows: any[] = [];

	try {
		const workbook = xlsx.read(file.data, { type: "buffer" });
		const sheetName = workbook.SheetNames[0];
		if (!sheetName) throw new Error("File Excel kosong");

		const sheet = workbook.Sheets[sheetName];
		rows = xlsx.utils.sheet_to_json(sheet);
	} catch (e) {
		throw createError({ statusCode: 400, message: "Format file Excel tidak valid" });
	}

	if (rows.length === 0) {
		return { success: true, count: 0, message: "Tidak ada data untuk diimpor" };
	}

	let inserted = 0;
	let skipped = 0;

	// Transaction wrapper
	const insertMany = db.transaction((dataRows: any[]) => {
		for (const row of dataRows) {
			const subject = String(row.Mapel || row.Subject || "").trim();
			const classLevel = String(row.Kelas || row["Class Level"] || "").trim();
			const topic = String(row.Topik || row.Topic || "").trim();
			const questionText = String(row.Soal || row.Question || "").trim();
			const optionA = String(row["Opsi A"] || row.A || "").trim();
			const optionB = String(row["Opsi B"] || row.B || "").trim();
			const optionC = String(row["Opsi C"] || row.C || "").trim();
			const optionD = String(row["Opsi D"] || row.D || "").trim();
			let correctAnswer = String(row.Kunci || row["Correct Answer"] || "").trim().toUpperCase();

			if (correctAnswer === "E") correctAnswer = "D"; // safeguard for Option E

			const scoreWeight = Number(row.Bobot || row["Score Weight"]) || 1.0;
			let difficulty = String(row["Tingkat Kesulitan"] || row.Difficulty || "").trim().toLowerCase();
			if (!["mudah", "sedang", "sulit"].includes(difficulty)) difficulty = "sedang";

			if (!subject || !classLevel || !questionText || !optionA || !optionB || !optionC || !optionD || !["A", "B", "C", "D"].includes(correctAnswer)) {
				skipped++;
				continue;
			}

			db.prepare(`
				INSERT INTO questions (subject, class_level, topic, question_text, option_a, option_b, option_c, option_d, correct_answer, score_weight, difficulty)
				VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
			`).run(subject, classLevel, topic, questionText, optionA, optionB, optionC, optionD, correctAnswer, scoreWeight, difficulty);
			inserted++;
		}
	});

	insertMany(rows);

	return {
		success: true,
		message: `Berhasil mengimpor ${inserted} soal. Dilewati: ${skipped}`,
		imported: inserted,
		skipped
	};
});
