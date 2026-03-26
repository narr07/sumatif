<template>
	<div>
		<!-- Header -->
		<div class="flex items-center justify-between mb-6">
			<div>
				<h2 class="text-xl font-bold font-heading">
					Bank Soal
				</h2>
				<p class="text-sm text-muted">
					Kelola seluruh soal ujian
				</p>
			</div>
			<div class="flex gap-2">
				<UButton icon="lucide:arrow-left" variant="outline" to="/admin/questions">
					Kembali
				</UButton>
				<UButton icon="lucide:download" variant="ghost" to="/Template_Soal.xlsx" target="_blank">
					Template
				</UButton>
				<input ref="fileInput" type="file" accept=".xlsx,.csv" class="hidden" @change="handleImport">
				<UButton icon="lucide:upload" variant="outline" :loading="importing" @click="() => fileInput?.click()">
					Import Excel
				</UButton>
				<UButton icon="lucide:plus" @click="openForm()">
					Tambah Soal
				</UButton>
			</div>
		</div>

		<!-- Filters -->
		<div class="flex flex-wrap gap-3 mb-4 items-center">
			<UBadge size="lg" variant="subtle" color="primary">Kelas {{ activeClass }}</UBadge>
			<UBadge size="lg" variant="subtle" color="primary">{{ activeSubject }}</UBadge>
			
			<div class="flex-1"></div>
			
			<UInput
				v-model="filters.search"
				placeholder="Cari soal..."
				icon="lucide:search"
				class="w-64"
			/>
			<UButton
				v-if="hasFilters"
				variant="ghost"
				icon="lucide:x"
				@click="clearFilters"
			>
				Reset
			</UButton>
		</div>

		<!-- Table -->
		<UCard>
			<UTable :data="questions" :columns="columns" :loading="status === 'pending'">
				<template #question_text-cell="{ row }">
					<div class="max-w-xs truncate">
						<img v-if="row.original.image_path" :src="row.original.image_path" class="w-8 h-8 rounded shrink-0 inline mr-2 object-cover">
						{{ row.original.question_text }}
					</div>
				</template>
				<template #correct_answer-cell="{ row }">
					<UBadge variant="outline" size="sm">
						{{ row.original.correct_answer }}
					</UBadge>
				</template>
				<template #actions-cell="{ row }">
					<div class="flex gap-1">
						<UButton
							variant="ghost"
							size="xs"
							icon="lucide:pencil"
							@click="openForm(row.original)"
						/>
						<UButton
							variant="ghost"
							size="xs"
							color="error"
							icon="lucide:trash-2"
							@click="confirmDelete(row.original)"
						/>
					</div>
				</template>
			</UTable>

			<!-- Pagination -->
			<div v-if="totalPages > 1" class="flex justify-center mt-4">
				<UPagination v-model="currentPage" :total="total" :items-per-page="20" />
			</div>
		</UCard>

		<!-- Slideover Form -->
		<USlideover v-model:open="showForm" :title="editingQuestion ? 'Edit Soal' : 'Tambah Soal'">
			<template #body>
				<UForm :state="form" :schema="questionSchema" class="space-y-4" @submit="handleSave">
					<div class="grid grid-cols-2 gap-3">
						<UFormField label="Mata Pelajaran" name="subject">
							<UInput v-model="form.subject" disabled />
						</UFormField>
						<UFormField label="Kelas" name="class_level">
							<UInput v-model="form.class_level" disabled />
						</UFormField>
					</div>

					<UFormField label="Pertanyaan" name="question_text">
						<div class="border rounded-md overflow-hidden">
							<UEditor v-slot="{ editor }" v-model="form.question_text" class="min-h-[150px]">
								<UEditorToolbar 
									:editor="editor" 
									:items="[
										{ kind: 'mark', mark: 'bold', icon: 'lucide:bold' },
										{ kind: 'mark', mark: 'italic', icon: 'lucide:italic' },
										{ kind: 'bulletList', icon: 'lucide:list' },
										{ kind: 'orderedList', icon: 'lucide:list-ordered' },
										{ kind: 'image', icon: 'lucide:image' }
									]" 
								/>
							</UEditor>
						</div>
					</UFormField>

					<UFormField label="Upload Gambar ke Server" name="image_path" help="URL gambar bisa Anda salin dan gunakan di dalam editor teks (insert image) di atas">
						<div class="flex gap-2 w-full">
							<UInput v-model="form.image_path" class="flex-1" placeholder="Setelah upload, salin URL ini" />
							<input ref="imageUploader" type="file" accept="image/*" class="hidden" @change="uploadImage">
							<UButton variant="soft" icon="lucide:image" @click="() => imageUploader?.click()">
								Upload
							</UButton>
						</div>
					</UFormField>

					<UFormField label="Opsi A" name="option_a">
						<UInput v-model="form.option_a" />
					</UFormField>
					<UFormField label="Opsi B" name="option_b">
						<UInput v-model="form.option_b" />
					</UFormField>
					<UFormField label="Opsi C" name="option_c">
						<UInput v-model="form.option_c" />
					</UFormField>
					<UFormField label="Opsi D" name="option_d">
						<UInput v-model="form.option_d" />
					</UFormField>

					<div class="grid grid-cols-2 gap-3">
						<UFormField label="Kunci Jawaban" name="correct_answer">
							<USelect v-model="form.correct_answer" :items="answerOptions" />
						</UFormField>
						<UFormField label="Bobot" name="score_weight">
							<UInput v-model.number="form.score_weight" type="number" :min="0" :step="0.5" />
						</UFormField>
					</div>

					<div class="flex gap-2 pt-4">
						<UButton type="submit" :loading="saving" block>
							{{ editingQuestion ? 'Simpan Perubahan' : 'Tambah Soal' }}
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
	const activeSubject = computed(() => (route.query.subject as string) || "");

	const filters = reactive({
		search: ""
	});

	const currentPage = ref(1);
	const hasFilters = computed(() => !!filters.search);

	function clearFilters() {
		filters.search = "";
	}

	const debouncedSearch = refDebounced(toRef(filters, "search"), 300);

	// Fetch questions
	const queryParams = computed(() => ({
		page: currentPage.value,
		limit: 20,
		search: debouncedSearch.value,
		subject: activeSubject.value,
		class_level: activeClass.value
	}));

	const { data: response, status, refresh } = await useFetch("/api/questions", {
		query: queryParams,
		watch: [queryParams]
	});

	const questions = computed(() => response.value?.data || []);
	const total = computed(() => response.value?.total || 0);
	const totalPages = computed(() => response.value?.totalPages || 1);

	// Table columns
	const columns = [
		{ accessorKey: "id", header: "ID" },
		{ accessorKey: "subject", header: "Mapel" },
		{ accessorKey: "class_level", header: "Kelas" },
		{
			accessorKey: "question_text",
			header: "Soal",
			cell: ({ row }: any) => {
				const text = (row.original.question_text || "").replace(/<[^>]*>?/gm, '');
				return text.length > 80 ? text.substring(0, 80) + "..." : text;
			}
		},
		{ accessorKey: "correct_answer", header: "Kunci" },
		{ accessorKey: "actions", header: "" }
	];

	// Form options (these always have a value selected)
	const answerOptions = ["A", "B", "C", "D"];

	// Form
	const showForm = ref(false);
	const saving = ref(false);
	const editingQuestion = ref<any>(null);

	const questionSchema = z.object({
		subject: z.string().min(1, "Wajib diisi"),
		class_level: z.string().min(1, "Wajib diisi"),
		question_text: z.string().min(1, "Wajib diisi"),
		option_a: z.string().min(1, "Wajib diisi"),
		option_b: z.string().min(1, "Wajib diisi"),
		option_c: z.string().min(1, "Wajib diisi"),
		option_d: z.string().min(1, "Wajib diisi"),
		correct_answer: z.enum(["A", "B", "C", "D"])
	});

	const form = reactive({
		subject: "",
		class_level: "",
		question_text: "",
		option_a: "",
		option_b: "",
		option_c: "",
		option_d: "",
		correct_answer: "A",
		score_weight: 1
	});

	const imageUploader = ref<HTMLInputElement | null>(null);
	async function uploadImage(e: Event) {
		const target = e.target as HTMLInputElement;
		if (!target.files || !target.files[0]) return;
		const fd = new FormData();
		fd.append("file", target.files[0]);
		try {
			const res = await $fetch("/api/upload", { method: "POST", body: fd });
			form.image_path = res.url;
			toast.add({ title: "Gambar terunggah", color: "success" });
		} catch (err: any) {
			toast.add({ title: "Gagal upload gambar", description: err.message, color: "error" });
		}
	}

	function openForm(question?: any) {
		if (question) {
			editingQuestion.value = question;
			Object.assign(form, {
				subject: question.subject,
				class_level: question.class_level,
				question_text: question.question_text,
				option_a: question.option_a,
				option_b: question.option_b,
				option_c: question.option_c,
				option_d: question.option_d,
				correct_answer: question.correct_answer,
				score_weight: question.score_weight
			});
		} else {
			editingQuestion.value = null;
			Object.assign(form, {
				subject: activeSubject.value,
				class_level: activeClass.value,
				question_text: "",
				option_a: "",
				option_b: "",
				option_c: "",
				option_d: "",
				correct_answer: "A",
				score_weight: 1
			});
		}
		showForm.value = true;
	}

	async function handleSave() {
		saving.value = true;
		try {
			if (editingQuestion.value) {
				await $fetch(`/api/questions/${editingQuestion.value.id}`, {
					method: "PUT",
					body: form
				});
				toast.add({ title: "Soal berhasil diperbarui", icon: "lucide:check", color: "success" });
			} else {
				await $fetch("/api/questions", { method: "POST", body: form });
				toast.add({ title: "Soal berhasil ditambahkan", icon: "lucide:check", color: "success" });
			}
			showForm.value = false;
			await refresh();
		} catch (err: any) {
			toast.add({ title: "Gagal menyimpan", description: err?.data?.message, icon: "lucide:alert-circle", color: "error" });
		} finally {
			saving.value = false;
		}
	}

	async function confirmDelete(question: any) {
		// eslint-disable-next-line no-alert
		if (!confirm(`Hapus soal ID #${question.id}?`)) return;
		try {
			await $fetch(`/api/questions/${question.id}`, { method: "DELETE" });
			toast.add({ title: "Soal berhasil dihapus", icon: "lucide:trash-2", color: "success" });
			await refresh();
		} catch (err: any) {
			toast.add({ title: "Gagal menghapus", description: err?.data?.message, icon: "lucide:alert-circle", color: "error" });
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
			refresh();
		} catch (err: any) {
			toast.add({ title: "Import Gagal", description: err?.data?.message || err.message, color: "error" });
		} finally {
			importing.value = false;
			if (fileInput.value) fileInput.value.value = ""; // Reset input
		}
	}
</script>
