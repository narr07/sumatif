/**
 * Server plugin: auto-initialize database and schema on startup.
 * Also seeds a default admin user if none exists.
 */
export default defineNitroPlugin(() => {
	const db = useDb();
	initializeSchema(db);

	// Seed default admin if no admin exists
	const adminCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };

	if (adminCount.count === 0) {
		const passwordHash = hashPassword("admin123");
		db.prepare(
			"INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)"
		).run("admin", passwordHash, "admin");

		console.log("[Sumatif] Default admin created: admin / admin123");
	}

	console.log("[Sumatif] Database initialized successfully.");
});
