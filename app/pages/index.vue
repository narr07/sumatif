<template>
	<div class="min-h-screen flex items-center justify-center bg-default p-4">
		<div class="text-center">
			<div class="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary mb-6">
				<UIcon name="lucide:graduation-cap" class="text-white text-4xl" />
			</div>
			<h1 class="text-3xl font-bold font-heading mb-2">
				Sumatif CBT
			</h1>
			<p class="text-muted mb-8">
				Sistem Ujian Berbasis Komputer Offline
			</p>
			<div class="flex flex-col sm:flex-row gap-3 justify-center">
				<UButton to="/exam/login" size="lg" icon="lucide:file-text">
					Masuk Ujian (Siswa)
				</UButton>
				<UButton to="/login" size="lg" variant="outline" icon="lucide:settings" color="neutral">
					Panel Admin
				</UButton>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
	definePageMeta({
		layout: "blank"
	});
</script>
