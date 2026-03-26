<template>
	<div>
		<!-- Header -->
		<div class="flex items-center justify-between mb-6">
			<div>
				<h2 class="text-xl font-bold font-heading">
					Data Siswa
				</h2>
				<p class="text-sm text-muted">
					Kelola data peserta ujian
				</p>
			</div>
			<div class="flex gap-2">
				<UButton icon="lucide:arrow-left" variant="outline" to="/admin/students">
					Kembali
				</UButton>
				<UButton icon="lucide:download" variant="ghost" to="/Template_Siswa.xlsx" target="_blank">
					Template
				</UButton>
				<input ref="fileInput" type="file" accept=".xlsx,.csv" class="hidden" @change="handleImport">
				<UButton icon="lucide:upload" variant="outline" :loading="importing" @click="() => fileInput?.click()">
					Import Excel
				</UButton>
				<UButton icon="lucide:user-plus" @click="openForm()">
					Tambah Siswa
				</UButton>
			</div>
		</div>

		<!-- Filters -->
		<div class="flex flex-wrap gap-3 mb-4 items-center">
			<UBadge size="lg" variant="subtle" color="primary">Kelas {{ activeClass }}</UBadge>
			<div class="flex-1"></div>
			<UInput
				v-model="filters.search"
				placeholder="Cari siswa..."
				icon="lucide:search"
				class="w-64"
			/>
		</div>

		<!-- Table -->
		<UCard>
			<UTable :data="students" :columns="columns" :loading="status === 'pending'">
				<template #is_active-cell="{ row }">
					<UBadge :color="row.original.is_active ? 'success' : 'neutral'" variant="subtle" size="sm">
						{{ row.original.is_active ? 'Aktif' : 'Nonaktif' }}
					</UBadge>
				</template>
				<template #actions-cell="{ row }">
					<div class="flex gap-1">
						<UButton variant="ghost" size="xs" icon="lucide:pencil" @click="openForm(row.original)" />
						<UButton variant="ghost" size="xs" icon="lucide:key" color="warning" @click="resetPassword(row.original)" />
						<UButton variant="ghost" size="xs" color="error" icon="lucide:trash-2" @click="confirmDelete(row.original)" />
					</div>
				</template>
			</UTable>

			<div v-if="totalPages > 1" class="flex justify-center mt-4">
				<UPagination v-model="currentPage" :total="total" :items-per-page="20" />
			</div>
		</UCard>

		<!-- Slideover Form -->
		<USlideover v-model:open="showForm" :title="editingStudent ? 'Edit Siswa' : 'Tambah Siswa'">
			<template #body>
				<UForm :state="form" :schema="studentSchema" class="space-y-4" @submit="handleSave">
					<UFormField label="NIS / NISN" name="nis">
						<UInput v-model="form.nis" placeholder="cth: 2024001" />
					</UFormField>
					<UFormField label="Nama Lengkap" name="name">
						<UInput v-model="form.name" placeholder="cth: Ahmad Dimas" />
					</UFormField>
					<UFormField label="Kelas" name="class_name">
						<UInput v-model="form.class_name" disabled />
					</UFormField>
					<UFormField label="Username" name="username">
						<UInput v-model="form.username" placeholder="cth: dimas2024" />
					</UFormField>
					<UFormField v-if="!editingStudent" label="Password" name="password">
						<UInput v-model="form.password" type="password" placeholder="Minimal 4 karakter" />
					</UFormField>

					<div class="flex gap-2 pt-4">
						<UButton type="submit" :loading="saving" block>
							{{ editingStudent ? 'Simpan Perubahan' : 'Tambah Siswa' }}
						</UButton>
					</div>
				</UForm>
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

	const route = useRoute();
	const activeClass = computed(() => (route.query.class as string) || "");

	const filters = reactive({
		search: ""
	});
	const currentPage = ref(1);
	const debouncedSearch = refDebounced(toRef(filters, "search"), 300);

	const queryParams = computed(() => ({
		page: currentPage.value,
		limit: 20,
		search: debouncedSearch.value,
		class_name: activeClass.value
	}));

	const { data: response, status, refresh } = await useFetch("/api/students", {
		query: queryParams,
		watch: [queryParams]
	});

	const students = computed(() => response.value?.data || []);
	const total = computed(() => response.value?.total || 0);
	const totalPages = computed(() => response.value?.totalPages || 1);

	const columns = [
		{ accessorKey: "nis", header: "NIS" },
		{ accessorKey: "name", header: "Nama" },
		{ accessorKey: "class_name", header: "Kelas" },
		{ accessorKey: "username", header: "Username" },
		{ accessorKey: "is_active", header: "Status" },
		{ accessorKey: "actions", header: "" }
	];

	// Form
	const showForm = ref(false);
	const saving = ref(false);
	const editingStudent = ref<any>(null);

	const studentSchema = z.object({
		nis: z.string().min(1, "NIS wajib diisi"),
		name: z.string().min(1, "Nama wajib diisi"),
		class_name: z.string().min(1, "Kelas wajib diisi"),
		username: z.string().min(1, "Username wajib diisi")
	});

	const form = reactive({
		nis: "",
		name: "",
		class_name: "",
		username: "",
		password: ""
	});

	function openForm(student?: any) {
		if (student) {
			editingStudent.value = student;
			Object.assign(form, {
				nis: student.nis,
				name: student.name,
				class_name: student.class_name,
				username: student.username,
				password: ""
			});
		} else {
			editingStudent.value = null;
			Object.assign(form, {
				nis: "",
				name: "",
				class_name: activeClass.value,
				username: "",
				password: ""
			});
		}
		showForm.value = true;
	}

	async function handleSave() {
		saving.value = true;
		try {
			if (editingStudent.value) {
				const updateData: any = {
					nis: form.nis,
					name: form.name,
					class_name: form.class_name,
					username: form.username
				};
				if (form.password) {
					updateData.password = form.password;
				}
				await $fetch(`/api/students/${editingStudent.value.id}`, { method: "PUT", body: updateData });
				toast.add({ title: "Siswa berhasil diperbarui", icon: "lucide:check", color: "success" });
			} else {
				await $fetch("/api/students", { method: "POST", body: form });
				toast.add({ title: "Siswa berhasil ditambahkan", icon: "lucide:check", color: "success" });
			}
			showForm.value = false;
			await refresh();
		} catch (err: any) {
			toast.add({ title: "Gagal menyimpan", description: err?.data?.message, icon: "lucide:alert-circle", color: "error" });
		} finally {
			saving.value = false;
		}
	}

	async function resetPassword(student: any) {
		// eslint-disable-next-line no-alert
		const newPassword = prompt(`Reset password untuk ${student.name}? Masukkan password baru:`);
		if (!newPassword) return;
		try {
			await $fetch(`/api/students/${student.id}`, { method: "PUT", body: { password: newPassword } });
			toast.add({ title: "Password berhasil direset", icon: "lucide:key", color: "success" });
		} catch (err: any) {
			toast.add({ title: "Gagal reset password", description: err?.data?.message, icon: "lucide:alert-circle", color: "error" });
		}
	}

	async function deleteStudent(id: string) {
		try {
			await $fetch(`/api/students/${id}`, { method: "DELETE" });
			toast.add({ title: "Siswa berhasil dihapus", icon: "lucide:trash-2", color: "success" });
			await refresh();
		} catch (err: any) {
			toast.add({ title: "Gagal menghapus", description: err?.data?.message, icon: "lucide:alert-circle", color: "error" });
		}
	}

	function confirmDelete(student: any) {
		// eslint-disable-next-line no-alert
		if (confirm(`Hapus siswa ${student.name}? Semua data ujiannya akan hilang.`)) {
			deleteStudent(student.id);
		}
	}

	// ==========================================
	// Import Excel
	// ==========================================
	const fileInput = ref<HTMLInputElement | null>(null);
	const importing = ref(false);

	async function handleImport(event: Event) {
		const target = event.target as HTMLInputElement;
		if (!target.files || target.files.length === 0) return;

		const file = target.files[0];
		if (!file) return;

		importing.value = true;
		const formData = new FormData();
		formData.append("file", file);

		try {
			const res = await $fetch("/api/students/import", {
				method: "POST",
				body: formData
			});
			toast.add({ title: "Import Selesai", description: res.message, color: "success" });
			refresh();
		} catch (err: any) {
			toast.add({ title: "Import Gagal", description: err?.data?.message || err.message, color: "error" });
		} finally {
			importing.value = false;
			if (fileInput.value) fileInput.value.value = ""; // Reset input
		}
	}
</script>
