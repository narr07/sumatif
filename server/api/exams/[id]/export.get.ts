import * as xlsx from "xlsx";

export default defineEventHandler(async (event) => {
	const examId = Number(getRouterParam(event, "id"));
	const db = useDb();

	const exam = db.prepare("SELECT title, class_target, subject FROM exams WHERE id = ?").get(examId) as any;
	if (!exam) {
		throw createError({ statusCode: 404, message: "Ujian tidak ditemukan" });
	}

	const students = db.prepare(`
		SELECT 
			s.nis as "NIS", 
			s.name as "Nama Siswa", 
			ep.status as "Status Ujian", 
			ep.start_time as "Mulai", 
			ep.finish_time as "Selesai",
			r.correct_answers as "Benar", 
			r.wrong_answers as "Salah", 
			r.score as "Nilai"
		FROM students s
		LEFT JOIN exam_participants ep ON ep.student_id = s.id AND ep.exam_id = ?
		LEFT JOIN results r ON r.student_id = s.id AND r.exam_id = ?
		WHERE s.class_name = ? AND s.is_active = 1
		ORDER BY s.name ASC
	`).all(examId, examId, exam.class_target);

	// Sanitize data
	const excelData = students.map((s: any) => ({
		"NIS": s["NIS"],
		"Nama Siswa": s["Nama Siswa"],
		"Status Ujian": (s["Status Ujian"] || "Belum Login").toUpperCase(),
		"Mulai": s["Mulai"] || "-",
		"Selesai": s["Selesai"] || "-",
		"Benar": s["Benar"] ?? "-",
		"Salah": s["Salah"] ?? "-",
		"Nilai": s["Nilai"] ?? "-"
	}));

	const worksheet = xlsx.utils.json_to_sheet(excelData);
	const workbook = xlsx.utils.book_new();
	xlsx.utils.book_append_sheet(workbook, worksheet, "Rekap Nilai");

	const buffer = xlsx.write(workbook, { type: "buffer", bookType: "xlsx" });

	setResponseHeader(event, "Content-Disposition", `attachment; filename="Rekap_Nilai_${exam.title.replace(/\s+/g, '_')}_${exam.class_target}.xlsx"`);
	setResponseHeader(event, "Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");

	return buffer;
});
