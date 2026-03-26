import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import Database from "better-sqlite3";

let _db: Database.Database | null = null;

/**
 * Get or create the SQLite database connection.
 * In development, stores DB in project root `data/` directory.
 * In production (Tauri), this path will be overridden to app data dir.
 */
export function useDb(): Database.Database {
	if (_db) return _db;

	const dataDir = join(process.cwd(), "data");
	if (!existsSync(dataDir)) {
		mkdirSync(dataDir, { recursive: true });
	}

	const dbPath = join(dataDir, "sumatif.db");

	_db = new Database(dbPath);

	// Enable WAL mode for better concurrent read performance
	_db.pragma("journal_mode = WAL");
	// Enable foreign keys
	_db.pragma("foreign_keys = ON");

	return _db;
}

/**
 * Close database connection (for graceful shutdown).
 */
export function closeDb(): void {
	if (_db) {
		_db.close();
		_db = null;
	}
}
