import { revalidatePath } from "next/cache";
import { NextRequest } from "next/server";
import { AdminError, adminRoute, readBody } from "@/lib/admin";
import { adminResources } from "@/lib/admin-resources";

interface Context {
    params: Promise<{ resource: string }>;
}

export async function POST(request: NextRequest, { params }: Context) {
    return adminRoute(async () => {
        const { resource } = await params;
        const create = Object.hasOwn(adminResources, resource) ? adminResources[resource].create : undefined;
        if (!create) throw new AdminError("Bulunamadı", 404);
        const record = await create(await readBody(request));
        // The category menu is on every page.
        revalidatePath("/", "layout");
        return record;
    });
}
