const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024;

/** Reads the "file" field of a multipart request, or returns the reason it was refused. */
export async function readImageUpload(req: Request): Promise<{ file: File } | { error: string }> {
    const formData = await req.formData().catch(() => null);
    const file = formData?.get("file");

    if (!(file instanceof File)) return { error: "No file provided" };
    if (!ALLOWED_TYPES.includes(file.type)) return { error: "Only JPG, PNG, GIF and WebP images are allowed" };
    if (file.size > MAX_SIZE) return { error: "File size must be less than 5MB" };
    return { file };
}
