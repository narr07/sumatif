<template>
	<div>
		<!-- Header -->
		<div class="flex items-center justify-between mb-6">
			<div>
				<h2 class="text-xl font-bold font-heading">
					Bank Soal
				</h2>
				<p class="text-sm text-muted">
					Pilih kelas dan mata pelajaran untuk mengelola soal
				</p>
			</div>
			<div class="flex gap-2">
				<UButton icon="lucide:download" variant="ghost" to="/Template_Soal.xlsx" target="_blank">
					Template Excel
				</UButton>
				<input ref="fileInput" type="file" accept=".xlsx,.csv" class="hidden" @change="handleImport">
				<UButton icon="lucide:upload" variant="outline" :loading="importing" @click="() => fileInput?.click()">
					Import Excel
				</UButton>
				<UButton icon="lucide:plus" @click="openForm()">
					Buat Bank Soal
				</UButton>
			</div>
		</div>

		<!-- List Bank Soal -->
		<div v-if="pending" class="flex justify-center py-12">
			<UIcon name="lucide:loader-2" class="w-8 h-8 animate-spin text-primary" />
		</div>
		<div v-else-if="groups.length === 0" class="text-center py-12 text-muted">
			<UIcon name="lucide:database" class="w-12 h-12 mx-auto mb-3 opacity-50" />
			<p>Belum ada soal yang ditambahkan.</p>
		</div>
		<div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
			<UCard 
				v-for="(group, idx) in groups" 
				:key="idx" 
				class="hover:border-primary cursor-pointer transition-colors"
				@click="goToBank(group.class_level, group.subject)"
			>
				<div class="flex items-start justify-between">
					<div>
						<UBadge variant="subtle" color="primary" class="mb-2">Kelas {{ group.class_level }}</UBadge>
						<h3 class="font-bold text-lg leading-tight mb-1">{{ group.subject }}</h3>
						<p class="text-sm text-muted">{{ group.sum_questions }} soal terdaftar</p>
					</div>
					<div class="flex flex-col gap-1 items-end">
						<UButton variant="ghost" color="neutral" icon="lucide:chevron-right" />
						<div class="flex gap-2" @click.stop>
							<UButton variant="ghost" color="primary" icon="lucide:pencil" size="xs" @click="openEditForm(group)" />
							<UButton variant="ghost" color="error" icon="lucide:trash-2" size="xs" @click="confirmDelete(group)" />
						</div>
					</div>
				</div>
			</UCard>
		</div>

		<!-- Form Buat / Edit Bank -->
		<UModal v-model:open="showForm" :title="editingGroup ? 'Edit Bank Soal' : 'Buat Bank Soal'">
			<template #body>
				<UForm :state="form" class="space-y-4" @submit="handleSave">
					<UFormField label="Kelas" name="class_level">
						<USelect v-model="form.class_level" :items="classOptions" placeholder="Pilih Kelas" />
					</UFormField>
					<UFormField label="Mata Pelajaran" name="subject">
						<USelect v-model="form.subject" :items="subjectOptions" placeholder="Pilih Mata Pelajaran" />
					</UFormField>
					<div class="flex justify-end gap-2 pt-4">
						<UButton variant="ghost" @click="showForm = false">Batal</UButton>
						<UButton type="submit" :loading="saving" :disabled="!form.class_level || !form.subject">
							{{ editingGroup ? 'Simpan' : 'Lanjut' }}
						</UButton>
					</div>
				</UForm>
			</template>
		</UModal>
	</div>
</template>

<script lang="ts" setup>
	definePageMeta({
		layout: "admin",
		middleware: "auth"
	});

	const toast = useToast();
	const router = useRouter();

	const { data, status, refresh } = await useFetch("/api/questions/groups");
	const groups = computed(() => (data.value as any) || []);
	const pending = computed(() => status.value === "pending");

	// SD specific options
	const classOptions = [
		{ label: "Kelas 1", value: "1" },
		{ label: "Kelas 2", value: "2" },
		{ label: "Kelas 3", value: "3" },
		{ label: "Kelas 4", value: "4" },
		{ label: "Kelas 5", value: "5" },
		{ label: "Kelas 6", value: "6" }
	];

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

	function goToBank(classLevel: string, subject: string) {
		router.push({
			path: "/admin/questions/bank",
			query: { class: classLevel, subject }
		});
	}

	// Form Buat/Edit Bank Soal
	const showForm = ref(false);
	const saving = ref(false);
	const editingGroup = ref<any>(null);
	const form = reactive({ class_level: "", subject: "" });

	function openForm() {
		editingGroup.value = null;
		form.class_level = "";
		form.subject = "";
		showForm.value = true;
	}

	function openEditForm(group: any) {
		editingGroup.value = group;
		form.class_level = group.class_level;
		form.subject = group.subject;
		showForm.value = true;
	}

	async function handleSave() {
		if (editingGroup.value) {
			saving.value = true;
			try {
				await $fetch("/api/questions/groups", {
					method: "PUT",
					body: {
						old_class_level: editingGroup.value.class_level,
						old_subject: editingGroup.value.subject,
						new_class_level: form.class_level,
						new_subject: form.subject
					}
				});
				toast.add({ title: "Bank soal berhasil diperbarui", color: "success" });
				showForm.value = false;
				refresh();
			} catch (err: any) {
				toast.add({ title: "Gagal memperbarui", description: err?.data?.message, color: "error" });
			} finally {
				saving.value = false;
			}
		} else {
			showForm.value = false;
			goToBank(form.class_level, form.subject);
		}
	}

	async function confirmDelete(group: any) {
		// eslint-disable-next-line no-alert
		if (!confirm(`Hapus seluruh soal untuk ${group.subject} Kelas ${group.class_level}? Data yang dihapus tidak dapat dikembalikan.`)) return;
		try {
			await $fetch("/api/questions/groups", {
				method: "DELETE",
				body: {
					class_level: group.class_level,
					subject: group.subject
				}
			});
			toast.add({ title: "Bank soal berhasil dihapus", color: "success" });
			refresh();
		} catch (err: any) {
			toast.add({ title: "Gagal menghapus", description: err?.data?.message, color: "error" });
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
			const res = await $fetch("/api/questions/import", {
				method: "POST",
				body: formData
			});
			toast.add({ title: "Import Selesai", description: res.message, color: "success" });
			refresh(); // Refresh total soal
		} catch (err: any) {
			toast.add({ title: "Import Gagal", description: err?.data?.message || err.message, color: "error" });
		} finally {
			importing.value = false;
			if (fileInput.value) fileInput.value.value = "";
		}
	}
</script>
