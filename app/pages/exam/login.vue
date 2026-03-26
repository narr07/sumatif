<template>
	<div class="min-h-screen flex items-center justify-center bg-default p-4">
		<div class="w-full max-w-md">
			<!-- Logo -->
			<div class="text-center mb-8">
				<div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary mb-4">
					<UIcon name="lucide:file-text" class="text-3xl text-white" />
				</div>
				<h1 class="text-2xl font-bold font-heading">
					Sumatif CBT
				</h1>
				<p class="text-sm text-muted mt-1">
					Masuk untuk mengerjakan ujian
				</p>
			</div>

			<!-- Login Form -->
			<UCard>
				<template #header>
					<h3 class="text-lg font-semibold text-center">
						Login Siswa
					</h3>
				</template>

				<UForm :state="form" :schema="loginSchema" class="space-y-4" @submit="handleLogin">
					<UFormField label="Token Ujian" name="token">
						<UInput
							v-model="form.token"
							placeholder="Masukkan token dari guru"
							icon="lucide:key"
							size="lg"
						/>
					</UFormField>

					<UFormField label="Username / NIS" name="username">
						<UInput
							v-model="form.username"
							placeholder="Masukkan username"
							icon="lucide:user"
							size="lg"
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

					<UButton type="submit" :loading="loading" block size="lg" class="mt-2">
						Masuk Ujian
					</UButton>
				</UForm>

				<p v-if="error" class="text-sm text-error text-center mt-4">
					{{ error }}
				</p>
			</UCard>

			<p class="text-center text-xs text-muted mt-6">
				Powered by Sumatif CBT · Offline CBT System
			</p>
		</div>
	</div>
</template>

<script lang="ts" setup>
	definePageMeta({
		layout: "blank"
	});

	const router = useRouter();

	const loginSchema = z.object({
		token: z.string().min(1, "Token ujian wajib diisi"),
		username: z.string().min(1, "Username wajib diisi"),
		password: z.string().min(1, "Password wajib diisi")
	});

	const form = reactive({
		token: "",
		username: "",
		password: ""
	});

	const loading = ref(false);
	const error = ref("");

	async function handleLogin() {
		loading.value = true;
		error.value = "";
		try {
			const result = await $fetch("/api/student/login", {
				method: "POST",
				body: form
			});

			if (result.success) {
				// Redirect to exam page
				await router.push(`/exam/${result.exam.id}`);
			}
		} catch (err: any) {
			error.value = err?.data?.message || "Gagal masuk, coba lagi";
		} finally {
			loading.value = false;
		}
	}
</script>
