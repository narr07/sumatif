/**
 * Client-side auth composable for admin sessions.
 */
export const useAuth = () => {
	const user = useState<{ id: number, username: string, role: string } | null>("auth_user", () => null);
	const isLoggedIn = computed(() => !!user.value);

	async function fetchUser() {
		try {
			const data = await $fetch("/api/auth/me");
			user.value = data;
		} catch {
			user.value = null;
		}
	}

	async function login(username: string, password: string) {
		const data = await $fetch("/api/auth/login", {
			method: "POST",
			body: { username, password }
		});
		user.value = data;
		return data;
	}

	async function logout() {
		await $fetch("/api/auth/logout", { method: "POST" });
		user.value = null;
		await navigateTo("/login");
	}

	return {
		user,
		isLoggedIn,
		fetchUser,
		login,
		logout
	};
};
