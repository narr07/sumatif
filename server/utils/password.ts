import { createHash, randomBytes } from "node:crypto";

/**
 * Hash a password using SHA-256 with a random salt.
 * Uses Node.js crypto (no external deps needed).
 * For a local offline app, this is sufficient security.
 */
export function hashPassword(password: string): string {
	const salt = randomBytes(16).toString("hex");
	const hash = createHash("sha256").update(salt + password).digest("hex");
	return `${salt}:${hash}`;
}

/**
 * Verify a password against a stored hash.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
	const [salt, hash] = storedHash.split(":");
	if (!salt || !hash) return false;
	const computed = createHash("sha256").update(salt + password).digest("hex");
	return computed === hash;
}
