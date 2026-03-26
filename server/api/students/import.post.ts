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
			const nis = String(row.NIS || row.nis || "").trim();
			const name = String(row.Nama || row.name || "").trim();
			const className = String(row.Kelas || row.class || "").trim();
			const username = String(row.Username || row.username || "").trim();
			const rawPassword = String(row.Password || row.password || "").trim();

			if (!nis || !name || !className || !username || !rawPassword) {
				skipped++;
				continue;
			}

			// check uniqueness
			const existing = db.prepare("SELECT id FROM students WHERE nis = ? OR username = ?").get(nis, username);
			if (existing) {
				skipped++;
				continue;
			}

			db.prepare(
				"INSERT INTO students (nis, name, class_name, username, password_hash) VALUES (?, ?, ?, ?, ?)"
			).run(nis, name, className, username, hashPassword(rawPassword));
			inserted++;
		}
	});

	insertMany(rows);

	return {
		success: true,
		message: `Berhasil mengimpor ${inserted} siswa. Dilewati: ${skipped}`,
		imported: inserted,
		skipped
	};
});
