export default defineEventHandler((event) => {
	const token = getCookie(event, "sumatif_session");

	if (token) {
		deleteSession(token);
	}

	deleteCookie(event, "sumatif_session", {
		path: "/"
	});

	return { success: true };
});
