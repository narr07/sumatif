<template>
	<div>
		<!-- Header -->
		<div class="flex items-center justify-between mb-6">
			<div>
				<h2 class="text-xl font-bold font-heading">
					Data Kelas & Siswa
				</h2>
				<p class="text-sm text-muted">
					Pilih kelas untuk mengelola data siswa di dalamnya
				</p>
			</div>
			<div class="flex gap-2">
				<UButton icon="lucide:plus" @click="openForm()">
					Buat Kelas Baru
				</UButton>
			</div>
		</div>

		<!-- List Bank Kelas -->
		<div v-if="pending" class="flex justify-center py-12">
			<UIcon name="lucide:loader-2" class="w-8 h-8 animate-spin text-primary" />
		</div>
		<div v-else-if="groups.length === 0" class="text-center py-12 text-muted">
			<UIcon name="lucide:users" class="w-12 h-12 mx-auto mb-3 opacity-50" />
			<p>Belum ada kelas yang terdaftar.</p>
		</div>
		<div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
			<UCard 
				v-for="(group, idx) in groups" 
				:key="idx" 
				class="hover:border-primary cursor-pointer transition-colors"
				@click="goToClass(group.class_name)"
			>
				<div class="flex items-start justify-between">
					<div>
						<h3 class="font-bold text-lg leading-tight mb-1">{{ group.class_name }}</h3>
						<p class="text-sm text-muted">{{ group.sum_students }} siswa terdaftar</p>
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

		<!-- Form Buat / Edit Kelas -->
		<UModal v-model:open="showForm" :title="editingGroup ? 'Edit Kelas' : 'Buat Kelas Baru'">
			<template #body>
				<UForm :state="form" class="space-y-4" @submit="handleSave">
					<UFormField label="Nama Kelas Baru" name="class_name">
						<UInput v-model="form.class_name" placeholder="Misal: Kelas 1A" autofocus />
					</UFormField>
					<div class="flex justify-end gap-2 pt-4">
						<UButton variant="ghost" @click="showForm = false">Batal</UButton>
						<UButton type="submit" :loading="saving" :disabled="!form.class_name">
							{{ editingGroup ? 'Simpan' : 'Lanjut ke Kelas' }}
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

	const router = useRouter();

	const { data, status, refresh } = await useFetch("/api/students/groups");
	const groups = computed(() => (data.value as any) || []);
	const pending = computed(() => status.value === "pending");

	function goToClass(className: string) {
		router.push({
			path: "/admin/students/class",
			query: { class: className }
		});
	}

	// Form Buat / Edit Kelas
	const showForm = ref(false);
	const saving = ref(false);
	const editingGroup = ref<any>(null);
	const form = reactive({ class_name: "" });

	function openForm() {
		editingGroup.value = null;
		form.class_name = "";
		showForm.value = true;
	}

	function openEditForm(group: any) {
		editingGroup.value = group;
		form.class_name = group.class_name;
		showForm.value = true;
	}

	async function handleSave() {
		if (editingGroup.value) {
			saving.value = true;
			try {
				await $fetch("/api/students/groups", {
					method: "PUT",
					body: {
						old_class_name: editingGroup.value.class_name,
						new_class_name: form.class_name
					}
				});
				toast.add({ title: "Nama kelas berhasil diperbarui", color: "success" });
				showForm.value = false;
				refresh();
			} catch (err: any) {
				toast.add({ title: "Gagal memperbarui", description: err?.data?.message, color: "error" });
			} finally {
				saving.value = false;
			}
		} else {
			showForm.value = false;
			goToClass(form.class_name);
		}
	}

	async function confirmDelete(group: any) {
		// eslint-disable-next-line no-alert
		if (!confirm(`Hapus Kelas ${group.class_name}? Seluruh siswa beserta nilai dan riwayat ujiannya akan hilang secara permanen.`)) return;
		try {
			await $fetch("/api/students/groups", {
				method: "DELETE",
				body: {
					class_name: group.class_name
				}
			});
			toast.add({ title: "Kelas berhasil dihapus", color: "success" });
			refresh();
		} catch (err: any) {
			toast.add({ title: "Gagal menghapus", description: err?.data?.message, color: "error" });
		}
	}
</script>
