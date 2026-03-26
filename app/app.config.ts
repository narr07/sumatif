export default defineAppConfig({
	app: {
		name: "Sumatif CBT",
		description: "Sistem Ujian Berbasis Komputer Offline"
	},
	ui: {
		colors: {
			primary: "blue",
			neutral: "slate"
		},
		button: {
			slots: {
				base: "cursor-pointer"
			}
		},
		formField: {
			slots: {
				root: "w-full"
			}
		},
		input: {
			slots: {
				root: "w-full"
			}
		},
		textarea: {
			slots: {
				root: "w-full",
				base: "resize-none"
			}
		}
	}
});
