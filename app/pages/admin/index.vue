<template>
	<div>
		<!-- Stats Grid -->
		<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
			<UCard v-for="stat in stats" :key="stat.label">
				<div class="flex items-center gap-4">
					<div
						class="flex items-center justify-center w-12 h-12 rounded-xl"
						:class="stat.bgClass"
					>
						<UIcon :name="stat.icon" class="text-2xl" :class="stat.iconClass" />
					</div>
					<div>
						<p class="text-2xl font-bold">
							{{ stat.value }}
						</p>
						<p class="text-sm text-(--ui-text-muted)">
							{{ stat.label }}
						</p>
					</div>
				</div>
			</UCard>
		</div>

		<!-- Quick Actions -->
		<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
			<UCard>
				<template #header>
					<div class="flex items-center gap-2">
						<UIcon name="lucide:zap" class="text-(--ui-color-primary-500)" />
						<h3 class="font-semibold">
							Aksi Cepat
						</h3>
					</div>
				</template>
				<div class="grid grid-cols-2 gap-3">
					<UButton to="/admin/questions" variant="outline" block icon="lucide:plus">
						Tambah Soal
					</UButton>
					<UButton to="/admin/students" variant="outline" block icon="lucide:user-plus">
						Tambah Siswa
					</UButton>
					<UButton to="/admin/exams" variant="outline" block icon="lucide:clipboard-plus">
						Buat Ujian
					</UButton>
					<UButton variant="outline" block icon="lucide:download" disabled>
						Ekspor Hasil
					</UButton>
				</div>
			</UCard>

			<UCard>
				<template #header>
					<div class="flex items-center gap-2">
						<UIcon name="lucide:server" class="text-(--ui-color-primary-500)" />
						<h3 class="font-semibold">
							Status Server
						</h3>
					</div>
				</template>
				<div class="space-y-3">
					<div class="flex items-center justify-between">
						<span class="text-sm text-(--ui-text-muted)">Status</span>
						<UBadge variant="subtle" color="success">
							Aktif
						</UBadge>
					</div>
					<div class="flex items-center justify-between">
						<span class="text-sm text-(--ui-text-muted)">Database</span>
						<UBadge variant="subtle" color="success">
							Terhubung
						</UBadge>
					</div>
					<div class="flex items-center justify-between">
						<span class="text-sm text-(--ui-text-muted)">URL Akses</span>
						<code class="text-xs bg-(--ui-bg-elevated) px-2 py-1 rounded">http://localhost:3000</code>
					</div>
				</div>
			</UCard>
		</div>
	</div>
</template>

<script lang="ts" setup>
	definePageMeta({
		layout: "admin",
		middleware: "auth"
	});

	// Fetch dashboard stats
	const { data: dashboardStats } = await useFetch("/api/dashboard/stats");

	const stats = computed(() => [
		{
			label: "Total Soal",
			value: dashboardStats.value?.totalQuestions ?? 0,
			icon: "lucide:file-question",
			bgClass: "bg-blue-100 dark:bg-blue-900/30",
			iconClass: "text-blue-600 dark:text-blue-400"
		},
		{
			label: "Total Siswa",
			value: dashboardStats.value?.totalStudents ?? 0,
			icon: "lucide:users",
			bgClass: "bg-emerald-100 dark:bg-emerald-900/30",
			iconClass: "text-emerald-600 dark:text-emerald-400"
		},
		{
			label: "Ujian Aktif",
			value: dashboardStats.value?.activeExams ?? 0,
			icon: "lucide:clipboard-list",
			bgClass: "bg-amber-100 dark:bg-amber-900/30",
			iconClass: "text-amber-600 dark:text-amber-400"
		},
		{
			label: "Peserta Online",
			value: dashboardStats.value?.onlineParticipants ?? 0,
			icon: "lucide:wifi",
			bgClass: "bg-violet-100 dark:bg-violet-900/30",
			iconClass: "text-violet-600 dark:text-violet-400"
		}
	]);
</script>
