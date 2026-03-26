<template>
	<div class="min-h-screen flex-center bg-default">
		<div class="w-full max-w-md px-6">
			<!-- Logo & Branding -->
			<div class="text-center mb-8">
				<div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-(--ui-color-primary-500) mb-4">
					<UIcon name="lucide:graduation-cap" class="text-white text-3xl" />
				</div>
				<h1 class="text-2xl font-bold font-heading text-default">
					Sumatif CBT
				</h1>
				<p class="text-sm text-muted mt-1">
					Sistem Ujian Berbasis Komputer
				</p>
			</div>

			<!-- Login Card -->
			<UCard class="shadow-xl">
				<template #header>
					<div class="text-center">
						<h2 class="text-lg font-semibold">
							Login Admin
						</h2>
					</div>
				</template>

				<UForm :state="form" :schema="loginSchema" class="space-y-4" @submit="handleLogin">
					<UFormField label="Username" name="username">
						<UInput
							v-model="form.username"
							placeholder="Masukkan username"
							icon="lucide:user"
							size="lg"
							autofocus
						/>
					</UFormField>

					<UFormField label="Password" name="password">
						<UInput
							v-model="form.password"
							type="password"
							placeholder="Masukkan password"
							icon="lucide:lock"
							size="lg"
						/>
					</UFormField>

					<UButton
						type="submit"
						block
						size="lg"
						:loading="loading"
						class="mt-6"
					>
						Masuk
					</UButton>
				</UForm>

				<UAlert
					v-if="error"
					color="error"
					variant="subtle"
					icon="lucide:alert-circle"
					:title="error"
					class="mt-4"
				/>
			</UCard>

			<p class="text-center text-xs text-dimmed mt-6">
				Powered by Sumatif CBT &middot; Offline CBT System
			</p>
		</div>
	</div>
</template>

<script lang="ts" setup>
	definePageMeta({
		layout: "blank"
	});

	const { login } = useAuth();
	const toast = useToast();

	const loading = ref(false);
	const error = ref("");

	const loginSchema = z.object({
		username: z.string().min(1, "Username wajib diisi"),
		password: z.string().min(1, "Password wajib diisi")
	});

	const form = reactive({
		username: "",
		password: ""
	});

	async function handleLogin() {
		loading.value = true;
		error.value = "";

		try {
			await login(form.username, form.password);
			toast.add({
				title: "Login berhasil",
				description: "Selamat datang di Sumatif CBT",
				icon: "lucide:check-circle",
				color: "success"
			});
			await navigateTo("/admin");
		} catch (err: any) {
			error.value = err?.data?.message || "Terjadi kesalahan saat login";
		} finally {
			loading.value = false;
		}
	}
</script>
