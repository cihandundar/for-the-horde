const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024;

/** Reads the "file" field of a multipart request, or returns the reason it was refused. */
export async function readImageUpload(req: Request): Promise<{ file: File } | { error: string }> {
    const formData = await req.formData().catch(() => null);
    const file = formData?.get("file");

    if (!(file instanceof File)) return { error: "Dosya seçilmedi" };
    if (!ALLOWED_TYPES.includes(file.type)) return { error: "Yalnızca JPG, PNG, GIF ve WebP görseller yüklenebilir" };
    if (file.size > MAX_SIZE) return { error: "Dosya 5 MB'tan küçük olmalı" };
    return { file };
}
