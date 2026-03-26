import type Database from "better-sqlite3";

/**
 * Initialize all database tables based on PRD Section 18.
 * Safe to call multiple times (uses IF NOT EXISTS).
 */
export function initializeSchema(db: Database.Database): void {
	db.exec(`
		-- 18.1 Admin/Users table
		CREATE TABLE IF NOT EXISTS users (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			username TEXT NOT NULL UNIQUE,
			password_hash TEXT NOT NULL,
			role TEXT NOT NULL DEFAULT 'admin' CHECK(role IN ('admin', 'guru')),
			created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
			updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
		);

		-- 18.2 Students table
		CREATE TABLE IF NOT EXISTS students (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			nis TEXT NOT NULL UNIQUE,
			name TEXT NOT NULL,
			class_name TEXT NOT NULL,
			username TEXT NOT NULL UNIQUE,
			password_hash TEXT NOT NULL,
			is_active INTEGER NOT NULL DEFAULT 1,
			created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
			updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
		);

		-- 18.3 Questions table
		CREATE TABLE IF NOT EXISTS questions (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			subject TEXT NOT NULL,
			class_level TEXT NOT NULL,
			topic TEXT,
			question_text TEXT NOT NULL,
			image_path TEXT,
			option_a TEXT NOT NULL,
			option_b TEXT NOT NULL,
			option_c TEXT NOT NULL,
			option_d TEXT NOT NULL,
			option_e TEXT,
			correct_answer TEXT NOT NULL CHECK(correct_answer IN ('A', 'B', 'C', 'D', 'E')),
			score_weight REAL NOT NULL DEFAULT 1.0,
			difficulty TEXT NOT NULL DEFAULT 'sedang' CHECK(difficulty IN ('mudah', 'sedang', 'sulit')),
			is_active INTEGER NOT NULL DEFAULT 1,
			created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
			updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
		);

		-- 18.4 Exams table
		CREATE TABLE IF NOT EXISTS exams (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			title TEXT NOT NULL,
			subject TEXT NOT NULL,
			class_target TEXT NOT NULL,
			start_time TEXT,
			end_time TEXT,
			duration_minutes INTEGER NOT NULL DEFAULT 60,
			token TEXT NOT NULL,
			randomize_questions INTEGER NOT NULL DEFAULT 0,
			randomize_options INTEGER NOT NULL DEFAULT 0,
			status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'active', 'finished', 'cancelled')),
			created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
			updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
		);

		-- 18.5 Exam-Questions junction table
		CREATE TABLE IF NOT EXISTS exam_questions (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			exam_id INTEGER NOT NULL,
			question_id INTEGER NOT NULL,
			order_no INTEGER NOT NULL DEFAULT 0,
			FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE,
			FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
			UNIQUE(exam_id, question_id)
		);

		-- 18.6 Exam Participants table
		CREATE TABLE IF NOT EXISTS exam_participants (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			exam_id INTEGER NOT NULL,
			student_id INTEGER NOT NULL,
			login_time TEXT,
			start_time TEXT,
			finish_time TEXT,
			status TEXT NOT NULL DEFAULT 'registered' CHECK(status IN ('registered', 'logged_in', 'in_progress', 'idle', 'finished', 'disconnected')),
			last_seen_at TEXT,
			FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE,
			FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
			UNIQUE(exam_id, student_id)
		);

		-- 18.7 Answers table
		CREATE TABLE IF NOT EXISTS answers (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			exam_id INTEGER NOT NULL,
			student_id INTEGER NOT NULL,
			question_id INTEGER NOT NULL,
			selected_answer TEXT,
			is_marked_doubt INTEGER NOT NULL DEFAULT 0,
			saved_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
			FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE,
			FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
			FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
			UNIQUE(exam_id, student_id, question_id)
		);

		-- 18.8 Results table
		CREATE TABLE IF NOT EXISTS results (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			exam_id INTEGER NOT NULL,
			student_id INTEGER NOT NULL,
			total_correct INTEGER NOT NULL DEFAULT 0,
			total_wrong INTEGER NOT NULL DEFAULT 0,
			unanswered INTEGER NOT NULL DEFAULT 0,
			final_score REAL NOT NULL DEFAULT 0,
			submitted_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
			FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE,
			FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
			UNIQUE(exam_id, student_id)
		);

		-- Indexes for performance
		CREATE INDEX IF NOT EXISTS idx_students_class ON students(class_name);
		CREATE INDEX IF NOT EXISTS idx_students_nis ON students(nis);
		CREATE INDEX IF NOT EXISTS idx_questions_subject ON questions(subject);
		CREATE INDEX IF NOT EXISTS idx_questions_class ON questions(class_level);
		CREATE INDEX IF NOT EXISTS idx_exams_status ON exams(status);
		CREATE INDEX IF NOT EXISTS idx_exam_questions_exam ON exam_questions(exam_id);
		CREATE INDEX IF NOT EXISTS idx_exam_participants_exam ON exam_participants(exam_id);
		CREATE INDEX IF NOT EXISTS idx_answers_exam_student ON answers(exam_id, student_id);
		CREATE INDEX IF NOT EXISTS idx_results_exam ON results(exam_id);
	`);
}
