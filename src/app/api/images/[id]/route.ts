import { NextRequest, NextResponse } from "next/server";
import { isObjectId, serverError } from "@/lib/api";
import prismadb from "@/lib/prismadb";

export async function GET(
    _req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const image = isObjectId(id) ? await prismadb.image.findUnique({ where: { id } }) : null;
        if (!image) return NextResponse.json({ error: "Görsel bulunamadı" }, { status: 404 });

        return new NextResponse(new Uint8Array(image.data), {
            headers: {
                "Content-Type": image.type,
                "X-Content-Type-Options": "nosniff",
                // An uploaded image never changes; a new upload gets a new id.
                "Cache-Control": "public, max-age=31536000, immutable",
            },
        });
    } catch (error) {
        return serverError("Image error", error);
    }
}
