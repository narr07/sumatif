import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

export default defineEventHandler(async (event) => {
	const formData = await readMultipartFormData(event);
	if (!formData || formData.length === 0) {
		throw createError({ statusCode: 400, message: "Tidak ada file yang diunggah" });
	}

	const file = formData.find((f) => f.name === "file");
	if (!file || !file.data || !file.filename) {
		throw createError({ statusCode: 400, message: "File wajib dikirim" });
	}

	const ext = file.filename.split(".").pop() || "png";
	const newName = `${Date.now()}-${Math.floor(Math.random() * 1000)}.${ext}`;
	const uploadDir = join(process.cwd(), "public", "uploads");

	try {
		await mkdir(uploadDir, { recursive: true });
		await writeFile(join(uploadDir, newName), file.data);
	} catch (e) {
		throw createError({ statusCode: 500, message: "Gagal menyimpan file" });
	}

	return {
		success: true,
		url: `/uploads/${newName}`
	};
});
