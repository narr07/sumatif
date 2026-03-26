export default defineEventHandler(() => {
	const db = useDb();

	const totalQuestions = (db.prepare("SELECT COUNT(*) as count FROM questions").get() as any).count;
	const totalStudents = (db.prepare("SELECT COUNT(*) as count FROM students").get() as any).count;
	const activeExams = (db.prepare("SELECT COUNT(*) as count FROM exams WHERE status = 'active'").get() as any).count;
	const onlineParticipants = (db.prepare("SELECT COUNT(*) as count FROM exam_participants WHERE status IN ('logged_in', 'in_progress')").get() as any).count;

	return {
		totalQuestions,
		totalStudents,
		activeExams,
		onlineParticipants
	};
});
