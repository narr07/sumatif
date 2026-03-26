export default defineEventHandler(async (event) => {
	const body = await readBody(event);

	const { username, password } = body || {};

	if (!username || !password) {
		throw createError({
			statusCode: 400,
			message: "Username dan password wajib diisi"
		});
	}

	const db = useDb();
	const user = db.prepare("SELECT * FROM users WHERE username = ?").get(username) as any;

	if (!user) {
		throw createError({
			statusCode: 401,
			message: "Username atau password salah"
		});
	}

	if (!verifyPassword(password, user.password_hash)) {
		throw createError({
			statusCode: 401,
			message: "Username atau password salah"
		});
	}

	const token = createSession(user.id, user.username, user.role);

	setCookie(event, "sumatif_session", token, {
		httpOnly: true,
		sameSite: "lax",
		maxAge: 60 * 60 * 12, // 12 hours
		path: "/"
	});

	return {
		id: user.id,
		username: user.username,
		role: user.role
	};
});
