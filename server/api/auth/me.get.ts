export default defineEventHandler((event) => {
	const session = getSessionFromEvent(event);

	if (!session) {
		throw createError({
			statusCode: 401,
			message: "Tidak terautentikasi"
		});
	}

	return {
		id: session.userId,
		username: session.username,
		role: session.role
	};
});
