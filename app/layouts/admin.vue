<template>
	<div class="flex min-h-screen">
		<!-- Sidebar -->
		<aside class="w-64 bg-elevated border-r border-default flex flex-col shrink-0">
			<!-- Brand -->
			<div class="h-16 flex items-center gap-3 px-4 border-b border-default">
				<div class="flex items-center justify-center w-9 h-9 rounded-lg bg-(--ui-color-primary-500)">
					<UIcon name="lucide:graduation-cap" class="text-white text-lg" />
				</div>
				<div>
					<p class="text-sm font-bold font-heading leading-tight">
						Sumatif CBT
					</p>
					<p class="text-xs text-muted">
						Panel Admin
					</p>
				</div>
			</div>

			<!-- Navigation -->
			<nav class="flex-1 p-3 space-y-1 overflow-y-auto">
				<UButton
					v-for="item in navItems"
					:key="item.to"
					:to="item.to"
					variant="ghost"
					block
					class="justify-start" :class="[
						isActive(item.to) ? 'bg-primary-50 text-primary-500 dark:bg-primary-950' : ''
					]"
					:icon="item.icon"
				>
					{{ item.label }}
				</UButton>
			</nav>

			<!-- User & Logout -->
			<div class="p-3 border-t border-default">
				<div class="flex items-center gap-3 px-3 py-2 mb-2">
					<UAvatar :text="user?.username?.charAt(0)?.toUpperCase()" size="sm" />
					<div class="flex-1 min-w-0">
						<p class="text-sm font-medium truncate">
							{{ user?.username }}
						</p>
						<p class="text-xs text-muted capitalize">
							{{ user?.role }}
						</p>
					</div>
				</div>
				<UButton
					variant="ghost"
					color="error"
					block
					class="justify-start"
					icon="lucide:log-out"
					@click="logout"
				>
					Keluar
				</UButton>
			</div>
		</aside>

		<!-- Main Content -->
		<main class="flex-1 flex flex-col overflow-hidden">
			<!-- Top Bar -->
			<header class="h-16 flex items-center justify-between px-6 border-b border-default bg-default shrink-0">
				<h1 class="text-lg font-semibold font-heading">
					{{ pageTitle }}
				</h1>
				<div class="flex items-center gap-2">
					<UBadge variant="subtle" color="success" size="sm">
						<UIcon name="lucide:wifi" class="mr-1" />
						Server Aktif
					</UBadge>
				</div>
			</header>

			<!-- Page Content -->
			<div class="flex-1 overflow-y-auto p-6">
				<slot />
			</div>
		</main>
	</div>
</template>

<script lang="ts" setup>
	const route = useRoute();
	const { user, logout } = useAuth();

	const navItems = [
		{ label: "Dashboard", to: "/admin", icon: "lucide:layout-dashboard" },
		{ label: "Bank Soal", to: "/admin/questions", icon: "lucide:file-question" },
		{ label: "Data Siswa", to: "/admin/students", icon: "lucide:users" },
		{ label: "Ujian", to: "/admin/exams", icon: "lucide:clipboard-list" }
	];

	const pageTitle = computed(() => {
		const current = navItems.find((item) => item.to === route.path);
		return current?.label || "Admin";
	});

	function isActive(to: string): boolean {
		if (to === "/admin") return route.path === "/admin";
		return route.path.startsWith(to);
	}
</script>
