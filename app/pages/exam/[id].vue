<template>
	<div class="min-h-screen bg-default">
		<!-- Loading -->
		<div v-if="!examData" class="flex items-center justify-center min-h-screen">
			<div class="text-center">
				<UIcon name="lucide:loader-2" class="text-4xl text-primary animate-spin" />
				<p class="mt-4 text-muted">
					Memuat soal ujian...
				</p>
			</div>
		</div>

		<!-- Exam Interface -->
		<div v-else class="flex flex-col h-screen">
			<!-- Top Bar -->
			<div class="flex flex-wrap items-center justify-between px-3 md:px-4 py-2 md:py-3 bg-elevated border-b border-default shadow-sm gap-y-2">
				<div class="flex items-center gap-2 md:gap-3 w-full md:w-auto overflow-hidden">
					<UButton
						class="md:hidden shrink-0"
						icon="lucide:grid"
						variant="soft"
						size="sm"
						@click="showMobileNav = true"
					/>
					<UIcon name="lucide:file-text" class="text-primary text-xl shrink-0 hidden sm:block" />
					<div class="truncate">
						<h1 class="font-bold text-sm leading-tight truncate">
							{{ examData.exam.title }}
						</h1>
						<p class="text-xs text-muted truncate">
							{{ examData.exam.subject }}
						</p>
					</div>
					<div class="md:hidden flex-1"></div>
					<!-- Timer for Mobile (moved up for space) -->
					<div
						class="flex md:hidden items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-sm font-bold shrink-0"
						:class="timerUrgent ? 'bg-error/10 text-error animate-pulse' : 'bg-primary/10 text-primary'"
					>
						<UIcon name="lucide:clock" />
						{{ formattedTime }}
					</div>
				</div>

				<!-- Desktop Layout parts -->
				<div class="hidden md:flex flex-1 justify-center">
					<!-- Timer for Desktop -->
					<div
						class="flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-lg font-bold"
						:class="timerUrgent ? 'bg-error/10 text-error animate-pulse' : 'bg-primary/10 text-primary'"
					>
						<UIcon name="lucide:clock" />
						{{ formattedTime }}
					</div>
				</div>

				<div class="flex justify-end w-full md:w-auto">
					<UButton
						color="error"
						variant="soft"
						icon="lucide:send"
						:loading="submitting"
						class="w-full md:w-auto mt-2 md:mt-0"
						@click="confirmSubmit"
					>
						Kumpulkan Jawaban
					</UButton>
				</div>
			</div>

			<div class="flex flex-1 overflow-hidden">
				<!-- Question Panel -->
				<div class="flex-1 overflow-y-auto p-6">
					<div v-if="currentQuestion" class="max-w-3xl mx-auto">
						<!-- Question Header -->
						<div class="flex items-center justify-between mb-4">
							<h2 class="text-lg font-bold">
								Soal {{ currentQuestionIndex + 1 }} dari {{ examData.questions.length }}
							</h2>
							<UButton
								:variant="currentQuestion.is_marked_doubt ? 'solid' : 'outline'"
								:color="currentQuestion.is_marked_doubt ? 'warning' : 'neutral'"
								size="sm"
								icon="lucide:flag"
								@click="toggleDoubt"
							>
								{{ currentQuestion.is_marked_doubt ? 'Ditandai Ragu' : 'Tandai Ragu' }}
							</UButton>
						</div>

						<!-- Question Text -->
						<UCard class="mb-6">
							<div class="flex flex-col gap-4">
								<img v-if="currentQuestion.image_path" :src="currentQuestion.image_path" class="max-w-full max-h-96 object-contain rounded-md" alt="Gambar Soal">
								<div class="prose max-w-none dark:prose-invert prose-p:my-1 prose-img:rounded-md prose-img:max-h-96 prose-img:object-contain" v-html="currentQuestion.question_text" />
							</div>
						</UCard>

						<!-- Options -->
						<div class="space-y-3">
							<button
								v-for="opt in optionList"
								:key="opt.key"
								class="w-full flex items-start gap-3 p-4 rounded-xl border-2 transition-all text-left"
								:class="currentQuestion.answer === opt.key
									? 'border-primary bg-primary/5 shadow-sm'
									: 'border-default bg-elevated hover:border-primary/50'"
								@click="selectAnswer(opt.key)"
							>
								<span
									class="shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
									:class="currentQuestion.answer === opt.key
										? 'bg-primary text-white'
										: 'bg-default text-muted'"
								>
									{{ opt.key }}
								</span>
								<span class="pt-1">{{ opt.text }}</span>
							</button>
						</div>

						<!-- Navigation -->
						<div class="flex justify-between mt-8">
							<UButton
								variant="outline"
								icon="lucide:chevron-left"
								:disabled="currentQuestionIndex === 0"
								@click="currentQuestionIndex--"
							>
								Sebelumnya
							</UButton>
							<UButton
								trailing-icon="lucide:chevron-right"
								:disabled="currentQuestionIndex === examData.questions.length - 1"
								@click="currentQuestionIndex++"
							>
								Selanjutnya
							</UButton>
						</div>
					</div>
				</div>

				<!-- Question Navigator Sidebar -->
				<div class="w-60 bg-elevated border-l border-default p-4 overflow-y-auto hidden md:block">
					<h3 class="text-sm font-semibold text-muted mb-3">
						Navigasi Soal
					</h3>
					<div class="grid grid-cols-5 gap-2">
						<button
							v-for="(q, idx) in examData.questions"
							:key="q.id"
							class="w-10 h-10 rounded-lg text-sm font-bold flex items-center justify-center border-2 transition-all"
							:class="questionNavClass(q, idx)"
							@click="currentQuestionIndex = idx"
						>
							{{ idx + 1 }}
						</button>
					</div>

					<div class="mt-6 space-y-2 text-xs">
						<div class="flex items-center gap-2">
							<span class="w-4 h-4 rounded bg-primary" />
							<span>Sudah dijawab ({{ answeredCount }})</span>
						</div>
						<div class="flex items-center gap-2">
							<span class="w-4 h-4 rounded bg-warning" />
							<span>Ragu-ragu ({{ doubtCount }})</span>
						</div>
						<div class="flex items-center gap-2">
							<span class="w-4 h-4 rounded border-2 border-default" />
							<span>Belum dijawab ({{ unansweredCount }})</span>
						</div>
					</div>
				</div>
			</div>

			<!-- Mobile Navigator Slideover -->
			<USlideover v-model:open="showMobileNav" title="Navigasi Soal" side="left">
				<template #body>
					<div class="grid grid-cols-6 gap-2">
						<button
							v-for="(q, idx) in examData.questions"
							:key="q.id"
							class="w-10 h-10 rounded-lg text-sm font-bold flex items-center justify-center border-2 transition-all p-0 m-0"
							:class="questionNavClass(q, idx)"
							@click="currentQuestionIndex = idx; showMobileNav = false"
						>
							{{ idx + 1 }}
						</button>
					</div>
					<div class="mt-8 space-y-3 text-sm">
						<div class="flex items-center gap-3">
							<span class="w-5 h-5 rounded bg-primary" />
							<span>Sudah dijawab ({{ answeredCount }})</span>
						</div>
						<div class="flex items-center gap-3">
							<span class="w-5 h-5 rounded bg-warning" />
							<span>Ragu-ragu ({{ doubtCount }})</span>
						</div>
						<div class="flex items-center gap-3">
							<span class="w-5 h-5 rounded border-2 border-default" />
							<span>Belum dijawab ({{ unansweredCount }})</span>
						</div>
					</div>
				</template>
			</USlideover>
		</div>

		<!-- Result Modal -->
		<UModal v-model:open="showResult" :dismissible="false">
			<template #content>
				<div class="p-8 text-center">
					<div class="inline-flex items-center justify-center w-20 h-20 rounded-full bg-success/10 mb-4">
						<UIcon name="lucide:check-circle" class="text-5xl text-success" />
					</div>
					<h2 class="text-2xl font-bold mb-2">
						Ujian Selesai!
					</h2>
					<p class="text-muted mb-6">
						Jawaban kamu telah berhasil dikumpulkan
					</p>

					<div v-if="resultData" class="grid grid-cols-2 gap-4 mb-6 text-left">
						<UCard>
							<div class="text-center">
								<p class="text-3xl font-bold text-primary">
									{{ resultData.finalScore }}
								</p>
								<p class="text-xs text-muted">
									Nilai Akhir
								</p>
							</div>
						</UCard>
						<UCard>
							<div class="text-center">
								<p class="text-3xl font-bold text-success">
									{{ resultData.totalCorrect }}/{{ resultData.totalQuestions }}
								</p>
								<p class="text-xs text-muted">
									Benar
								</p>
							</div>
						</UCard>
					</div>

					<UButton block size="lg" @click="navigateTo('/exam/login')">
						Kembali ke Login
					</UButton>
				</div>
			</template>
		</UModal>
	</div>
</template>

<script lang="ts" setup>
	definePageMeta({
		layout: "blank"
	});

	const route = useRoute();
	const toast = useToast();
	const examId = Number(route.params.id);

	// Exam state
	const examData = ref<any>(null);
	const currentQuestionIndex = ref(0);
	const remainingSeconds = ref(0);
	const submitting = ref(false);
	const showResult = ref(false);
	const showMobileNav = ref(false);
	const resultData = ref<any>(null);
	let timerInterval: ReturnType<typeof setInterval> | null = null;

	// Load exam data
	try {
		const data = await $fetch(`/api/student/exam/${examId}`);
		examData.value = data;
		remainingSeconds.value = data.remainingSeconds;
		startTimer();
	} catch (err: any) {
		toast.add({ title: "Error", description: err?.data?.message || "Gagal memuat ujian", color: "error" });
		navigateTo("/exam/login");
	}

	// Timer
	function startTimer() {
		timerInterval = setInterval(() => {
			if (remainingSeconds.value <= 0) {
				clearInterval(timerInterval!);
				autoSubmit();
				return;
			}
			remainingSeconds.value--;
		}, 1000);
	}

	const timerUrgent = computed(() => remainingSeconds.value < 300); // < 5 min

	const formattedTime = computed(() => {
		const h = Math.floor(remainingSeconds.value / 3600);
		const m = Math.floor((remainingSeconds.value % 3600) / 60);
		const s = remainingSeconds.value % 60;
		if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
		return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
	});

	// Current question
	const currentQuestion = computed(() => {
		if (!examData.value) return null;
		return examData.value.questions[currentQuestionIndex.value];
	});

	const optionList = computed(() => {
		const q = currentQuestion.value;
		if (!q) return [];
		const opts = [
			{ key: "A", text: q.option_a },
			{ key: "B", text: q.option_b },
			{ key: "C", text: q.option_c },
			{ key: "D", text: q.option_d }
		];
		return opts;
	});

	// Stats
	const answeredCount = computed(() => examData.value?.questions.filter((q: any) => q.answer).length || 0);
	const doubtCount = computed(() => examData.value?.questions.filter((q: any) => q.is_marked_doubt).length || 0);
	const unansweredCount = computed(() => (examData.value?.questions.length || 0) - answeredCount.value);

	// Select answer
	async function selectAnswer(key: string) {
		if (!currentQuestion.value) return;
		currentQuestion.value.answer = key;

		// Auto-save to server
		try {
			await $fetch(`/api/student/exam/${examId}/answer`, {
				method: "POST",
				body: {
					question_id: currentQuestion.value.id,
					selected_answer: key,
					is_marked_doubt: currentQuestion.value.is_marked_doubt
				}
			});
		} catch {
			// Silent fail — will retry on submit
		}
	}

	// Toggle doubt mark
	async function toggleDoubt() {
		if (!currentQuestion.value) return;
		currentQuestion.value.is_marked_doubt = !currentQuestion.value.is_marked_doubt;

		try {
			await $fetch(`/api/student/exam/${examId}/answer`, {
				method: "POST",
				body: {
					question_id: currentQuestion.value.id,
					selected_answer: currentQuestion.value.answer,
					is_marked_doubt: currentQuestion.value.is_marked_doubt
				}
			});
		} catch {
			// Silent fail
		}
	}

	// Navigation class helper
	function questionNavClass(q: any, idx: number) {
		if (idx === currentQuestionIndex.value) return "border-primary bg-primary text-white";
		if (q.is_marked_doubt) return "border-warning bg-warning/10 text-warning";
		if (q.answer) return "border-primary/50 bg-primary/10 text-primary";
		return "border-default bg-default text-muted";
	}

	// Submit
	async function confirmSubmit() {
		// eslint-disable-next-line no-alert
		if (!confirm(`Kumpulkan ujian? ${unansweredCount.value} soal belum dijawab.`)) return;
		await submitExam();
	}

	async function autoSubmit() {
		toast.add({ title: "Waktu habis!", description: "Ujian dikumpulkan otomatis", icon: "lucide:clock", color: "warning" });
		await submitExam();
	}

	async function submitExam() {
		submitting.value = true;
		try {
			const result = await $fetch(`/api/student/exam/${examId}/submit`, { method: "POST" });
			resultData.value = result.result;
			showResult.value = true;
			if (timerInterval) clearInterval(timerInterval);
		} catch (err: any) {
			toast.add({ title: "Gagal submit", description: err?.data?.message, color: "error" });
		} finally {
			submitting.value = false;
		}
	}

	// ==========================================
	// Anti-cheat measures
	// ==========================================
	function preventContextMenu(e: Event) {
		e.preventDefault();
	}
	function preventCopy(e: Event) {
		e.preventDefault();
	}
	function preventKeyShortcuts(e: KeyboardEvent) {
		// Block: Ctrl/Cmd + C, V, X, A, S, T, N, W, P, U, Shift+I (DevTools)
		if (e.ctrlKey || e.metaKey) {
			const blocked = ["c", "v", "x", "a", "s", "t", "n", "w", "p", "u"];
			if (blocked.includes(e.key.toLowerCase())) {
				e.preventDefault();
				return;
			}
			// Block Ctrl+Shift+I/J/C (DevTools)
			if (e.shiftKey && ["i", "j", "c"].includes(e.key.toLowerCase())) {
				e.preventDefault();
				return;
			}
		}
		// Block F12
		if (e.key === "F12") {
			e.preventDefault();
		}
	}
	function handleVisibilityChange() {
		if (document.hidden && examData.value && !showResult.value) {
			toast.add({
				title: "⚠️ Peringatan!",
				description: "Anda terdeteksi meninggalkan halaman ujian. Tindakan ini dicatat.",
				icon: "lucide:alert-triangle",
				color: "warning"
			});
		}
	}

	onMounted(() => {
		document.addEventListener("contextmenu", preventContextMenu);
		document.addEventListener("copy", preventCopy);
		document.addEventListener("cut", preventCopy);
		document.addEventListener("paste", preventCopy);
		document.addEventListener("keydown", preventKeyShortcuts);
		document.addEventListener("visibilitychange", handleVisibilityChange);
		// Disable text selection via CSS
		document.body.style.userSelect = "none";
		document.body.style.webkitUserSelect = "none";
	});

	// Cleanup
	onUnmounted(() => {
		if (timerInterval) clearInterval(timerInterval);
		document.removeEventListener("contextmenu", preventContextMenu);
		document.removeEventListener("copy", preventCopy);
		document.removeEventListener("cut", preventCopy);
		document.removeEventListener("paste", preventCopy);
		document.removeEventListener("keydown", preventKeyShortcuts);
		document.removeEventListener("visibilitychange", handleVisibilityChange);
		document.body.style.userSelect = "";
		document.body.style.webkitUserSelect = "";
	});
</script>
