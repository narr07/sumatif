/**
 * Get student session from event cookies.
 * Uses a separate cookie from admin sessions.
 */
export function getStudentSession(event: any) {
	const token = getCookie(event, "sumatif_student_session");
	if (!token) return null;
	return getAdminSession(token);
}

/**
 * Require student session or throw 401.
 */
export function requireStudentSession(event: any) {
	const session = getStudentSession(event);
	if (!session || session.role !== "student") {
		throw createError({ statusCode: 401, message: "Sesi tidak valid, silakan login ulang" });
	}
	return session;
}
