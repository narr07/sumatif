import { randomBytes } from "node:crypto";

const sessions = new Map<string, { userId: number, username: string, role: string }>();

/**
 * Create a session token for a user.
 */
export function createSession(userId: number, username: string, role: string): string {
	const token = randomBytes(32).toString("hex");
	sessions.set(token, { userId, username, role });
	return token;
}

/**
 * Get session data from a token.
 */
export function getAdminSession(token: string) {
	return sessions.get(token) || null;
}

/**
 * Delete a session.
 */
export function deleteSession(token: string): void {
	sessions.delete(token);
}

/**
 * Get session from event cookies.
 */
export function getSessionFromEvent(event: any) {
	const token = getCookie(event, "sumatif_session");
	if (!token) return null;
	return getAdminSession(token);
}
