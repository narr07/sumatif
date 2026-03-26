<template>
	<div>
		<!-- Header -->
		<div class="flex items-center justify-between mb-6">
			<div>
				<h2 class="text-xl font-bold font-heading">
					Ujian
				</h2>
				<p class="text-sm text-muted">
					Kelola sesi ujian dan pengaturannya
				</p>
			</div>
			<UButton icon="lucide:clipboard-plus" @click="openForm()">
				Buat Ujian
			</UButton>
		</div>

		<!-- Filter -->
		<div class="flex gap-3 mb-4">
			<USelect
				v-model="filters.status"
				:items="statusFilterOptions"
				placeholder="Semua Status"
				class="w-40"
			/>
			<UButton
				v-if="filters.status"
				variant="ghost"
				icon="lucide:x"
				@click="filters.status = undefined"
			>
				Reset
			</UButton>
		</div>

		<!-- Table -->
		<UCard>
			<UTable :data="exams" :columns="columns" :loading="fetchStatus === 'pending'">
				<template #status-cell="{ row }">
					<UBadge :color="statusColor(row.original.status)" variant="subtle" size="sm">
						{{ statusLabel(row.original.status) }}
					</UBadge>
				</template>
				<template #token-cell="{ row }">
					<code class="text-xs bg-elevated px-2 py-1 rounded font-mono">
						{{ row.original.token }}
					</code>
				</template>
				<template #duration_minutes-cell="{ row }">
					{{ row.original.duration_minutes }} menit
				</template>
				<template #actions-cell="{ row }">
					<div class="flex gap-1">
						<UButton
							v-if="row.original.status === 'draft'"
							variant="ghost"
							size="xs"
							color="success"
							icon="lucide:play"
							@click="toggleStatus(row.original, 'active')"
						/>
						<UButton
							v-if="row.original.status === 'active'"
							variant="ghost"
							size="xs"
							color="warning"
							icon="lucide:square"
							@click="toggleStatus(row.original, 'finished')"
						/>
						<UButton
							variant="ghost"
							size="xs"
							color="info"
							icon="lucide:monitor"
							@click="openMonitor(row.original)"
						/>
						<UButton variant="ghost" size="xs" icon="lucide:pencil" @click="openForm(row.original)" />
						<UButton variant="ghost" size="xs" color="error" icon="lucide:trash-2" @click="confirmDelete(row.original)" />
					</div>
				</template>
			</UTable>

			<div v-if="totalPages > 1" class="flex justify-center mt-4">
				<UPagination v-model="currentPage" :total="total" :items-per-page="20" />
			</div>
		</UCard>

		<!-- Slideover Form -->
		<USlideover v-model:open="showForm" :title="editingExam ? 'Edit Ujian' : 'Buat Ujian Baru'">
			<template #body>
				<UForm :state="form" :schema="examSchema" class="space-y-4" @submit="handleSave">
					<UFormField label="Judul Ujian" name="title">
						<UInput v-model="form.title" placeholder="cth: UTS Matematika XII" />
					</UFormField>
					<div class="grid grid-cols-2 gap-3">
						<UFormField label="Mata Pelajaran" name="subject">
							<USelect v-model="form.subject" :items="subjectOptions" placeholder="Pilih Mata Pelajaran" />
						</UFormField>
						<UFormField label="Kelas Target" name="class_target">
							<USelect v-model="form.class_target" :items="classOptions" placeholder="Pilih Kelas Target" />
						</UFormField>
					</div>
					<div class="grid grid-cols-2 gap-3">
						<UFormField label="Durasi (menit)" name="duration_minutes">
							<UInput v-model.number="form.duration_minutes" type="number" :min="1" />
						</UFormField>
						<UFormField label="Token Ujian" name="token">
							<UInput v-model="form.token" placeholder="Otomatis jika kosong" />
						</UFormField>
					</div>
					<div class="grid grid-cols-2 gap-3">
						<UFormField label="Waktu Mulai" name="start_time">
							<UInput v-model="form.start_time" type="datetime-local" />
						</UFormField>
						<UFormField label="Waktu Selesai" name="end_time">
							<UInput v-model="form.end_time" type="datetime-local" />
						</UFormField>
					</div>
					<div class="flex gap-4">
						<UCheckbox v-model="form.randomize_questions" label="Acak urutan soal" />
						<UCheckbox v-model="form.randomize_options" label="Acak pilihan jawaban" />
					</div>

					<div class="flex gap-2 pt-4">
						<UButton type="submit" :loading="saving" block>
							{{ editingExam ? 'Simpan Perubahan' : 'Buat Ujian' }}
						</UButton>
					</div>
				</UForm>
			</template>
		</USlideover>
		<!-- Monitor Slideover -->
		<USlideover v-model:open="showMonitor" :title="`Pantau Ujian: ${monitoringExam?.title || ''}`" ui="{ width: 'w-screen max-w-2xl' }">
			<template #body>
				<div class="flex justify-between items-center mb-4">
					<p class="text-sm text-muted">
						Daftar siswa di kelas {{ monitoringExam?.class_target }}
					</p>
					<div class="flex gap-2">
						<UButton size="xs" variant="outline" icon="lucide:download" :to="`/api/exams/${monitoringExam?.id}/export`" target="_blank">
							Ekspor Excel
						</UButton>
						<UButton size="xs" icon="lucide:refresh-cw" :loading="loadingMonitor" @click="fetchMonitorData">
							Refresh
						</UButton>
					</div>
				</div>
				<UTable :data="monitorStudents" :columns="monitorColumns" :loading="loadingMonitor">
					<template #status-cell="{ row }">
						<UBadge
							:color="row.original.status === 'belum_login' ? 'neutral' : row.original.status === 'logged_in' ? 'warning' : row.original.status === 'in_progress' ? 'primary' : 'success'"
							variant="subtle"
							size="sm"
						>
							{{ row.original.status.replace('_', ' ') }}
						</UBadge>
					</template>
					<template #isOnline-cell="{ row }">
						<div class="w-2.5 h-2.5 rounded-full" :class="row.original.isOnline ? 'bg-success' : 'bg-neutral'" />
					</template>
				</UTable>
			</template>
		</USlideover>
	</div>
</template>

<script lang="ts" setup>
	definePageMeta({
		layout: "admin",
		middleware: "auth"
	});

	const toast = useToast();

	const filters = reactive({ status: undefined as string | undefined });
	const currentPage = ref(1);

	const { data: classGroups } = await useFetch("/api/students/groups");
	const classOptions = computed(() => {
		if (!classGroups.value) return [];
		return (classGroups.value as any[]).map((g) => ({
			label: g.class_name,
			value: g.class_name
		}));
	});

	const subjectOptions = [
		{ label: "Pendidikan Agama", value: "Pendidikan Agama" },
		{ label: "PPKn", value: "PPKn" },
		{ label: "Bahasa Indonesia", value: "Bahasa Indonesia" },
		{ label: "Matematika", value: "Matematika" },
		{ label: "IPA", value: "IPA" },
		{ label: "IPS", value: "IPS" },
		{ label: "SBdP", value: "SBdP" },
		{ label: "PJOK", value: "PJOK" },
		{ label: "Bahasa Inggris", value: "Bahasa Inggris" },
		{ label: "Muatan Lokal", value: "Muatan Lokal" }
	];

	const statusFilterOptions = [
		{ label: "Draft", value: "draft" },
		{ label: "Aktif", value: "active" },
		{ label: "Selesai", value: "finished" },
		{ label: "Dibatalkan", value: "cancelled" }
	];

	function statusColor(s: string) {
		const map: Record<string, string> = {
			draft: "neutral",
			active: "success",
			finished: "info",
			cancelled: "error"
		};
		return (map[s] || "neutral") as any;
	}

	function statusLabel(s: string) {
		const map: Record<string, string> = {
			draft: "Draft",
			active: "Aktif",
			finished: "Selesai",
			cancelled: "Dibatalkan"
		};
		return map[s] || s;
	}

	const queryParams = computed(() => ({
		page: currentPage.value,
		limit: 20,
		status: filters.status || ""
	}));

	const { data: response, status: fetchStatus, refresh } = await useFetch("/api/exams", {
		query: queryParams,
		watch: [queryParams]
	});

	const exams = computed(() => response.value?.data || []);
	const total = computed(() => response.value?.total || 0);
	const totalPages = computed(() => response.value?.totalPages || 1);

	const columns = [
		{ accessorKey: "id", header: "ID" },
		{ accessorKey: "title", header: "Judul" },
		{ accessorKey: "subject", header: "Mapel" },
		{ accessorKey: "class_target", header: "Kelas" },
		{ accessorKey: "duration_minutes", header: "Durasi" },
		{ accessorKey: "token", header: "Token" },
		{ accessorKey: "status", header: "Status" },
		{ accessorKey: "actions", header: "" }
	];

	// Form
	const showForm = ref(false);
	const saving = ref(false);
	const editingExam = ref<any>(null);

	const examSchema = z.object({
		title: z.string().min(1, "Judul wajib diisi"),
		subject: z.string().min(1, "Mapel wajib diisi"),
		class_target: z.string().min(1, "Kelas wajib diisi"),
		duration_minutes: z.number().min(1, "Durasi minimal 1 menit")
	});

	const form = reactive({
		title: "",
		subject: "",
		class_target: "",
		duration_minutes: 60,
		token: "",
		start_time: "",
		end_time: "",
		randomize_questions: false,
		randomize_options: false
	});

	function openForm(exam?: any) {
		if (exam) {
			editingExam.value = exam;
			Object.assign(form, {
				title: exam.title,
				subject: exam.subject,
				class_target: exam.class_target,
				duration_minutes: exam.duration_minutes,
				token: exam.token,
				start_time: exam.start_time || "",
				end_time: exam.end_time || "",
				randomize_questions: !!exam.randomize_questions,
				randomize_options: !!exam.randomize_options
			});
		} else {
			editingExam.value = null;
			Object.assign(form, {
				title: "",
				subject: "",
				class_target: "",
				duration_minutes: 60,
				token: "",
				start_time: "",
				end_time: "",
				randomize_questions: false,
				randomize_options: false
			});
		}
		showForm.value = true;
	}

	async function handleSave() {
		saving.value = true;
		try {
			if (editingExam.value) {
				await $fetch(`/api/exams/${editingExam.value.id}`, { method: "PUT", body: form });
				toast.add({ title: "Ujian berhasil diperbarui", icon: "lucide:check", color: "success" });
			} else {
				await $fetch("/api/exams", { method: "POST", body: form });
				toast.add({ title: "Ujian berhasil dibuat", icon: "lucide:check", color: "success" });
			}
			showForm.value = false;
			await refresh();
		} catch (err: any) {
			toast.add({ title: "Gagal menyimpan", description: err?.data?.message, icon: "lucide:alert-circle", color: "error" });
		} finally {
			saving.value = false;
		}
	}

	async function toggleStatus(exam: any, newStatus: string) {
		try {
			await $fetch(`/api/exams/${exam.id}`, { method: "PUT", body: { status: newStatus } });
			toast.add({ title: `Ujian ${statusLabel(newStatus).toLowerCase()}`, icon: "lucide:check", color: "success" });
			await refresh();
		} catch (err: any) {
			toast.add({ title: "Gagal mengubah status", description: err?.data?.message, icon: "lucide:alert-circle", color: "error" });
		}
	}

	async function confirmDelete(exam: any) {
		// eslint-disable-next-line no-alert
		if (!confirm(`Hapus ujian "${exam.title}"?`)) return;
		try {
			await $fetch(`/api/exams/${exam.id}`, { method: "DELETE" });
			toast.add({ title: "Ujian berhasil dihapus", icon: "lucide:trash-2", color: "success" });
			await refresh();
		} catch (err: any) {
			toast.add({ title: "Gagal menghapus", description: err?.data?.message, icon: "lucide:alert-circle", color: "error" });
		}
	}

	// Monitor
	const showMonitor = ref(false);
	const loadingMonitor = ref(false);
	const monitoringExam = ref<any>(null);
	const monitorStudents = ref<any[]>([]);

	const monitorColumns = [
		{ accessorKey: "name", header: "Siswa" },
		{ accessorKey: "nis", header: "NIS" },
		{ accessorKey: "status", header: "Status" },
		{ accessorKey: "isOnline", header: "Online" },
		{ accessorKey: "correct", header: "Benar", cell: ({ row }: any) => row.original.correct ?? '-' },
		{ accessorKey: "wrong", header: "Salah", cell: ({ row }: any) => row.original.wrong ?? '-' },
		{ accessorKey: "score", header: "Nilai", cell: ({ row }: any) => row.original.score ?? '-' }
	];

	async function openMonitor(exam: any) {
		monitoringExam.value = exam;
		showMonitor.value = true;
		await fetchMonitorData();
	}

	async function fetchMonitorData() {
		if (!monitoringExam.value) return;
		loadingMonitor.value = true;
		try {
			const res = await $fetch(`/api/exams/${monitoringExam.value.id}/monitor`);
			monitorStudents.value = res as any[];
		} catch (err: any) {
			toast.add({ title: "Gagal", description: err?.data?.message, color: "error" });
		} finally {
			loadingMonitor.value = false;
		}
	}
</script>
