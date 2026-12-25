import { NextRequest } from "next/server";
import { AdminError, adminRoute } from "@/lib/admin";
import prismadb from "@/lib/prismadb";
import { readImageUpload } from "@/lib/upload";

export async function POST(request: NextRequest) {
    return adminRoute(async () => {
        const upload = await readImageUpload(request);
        if ("error" in upload) throw new AdminError(upload.error);

        const image = await prismadb.image.create({
            data: { type: upload.file.type, data: new Uint8Array(await upload.file.arrayBuffer()) },
            select: { id: true },
        });
        return { imageUrl: `/api/images/${image.id}` };
    });
}
