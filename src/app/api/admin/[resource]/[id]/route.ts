import { revalidatePath } from "next/cache";
import { NextRequest } from "next/server";
import { AdminError, adminRoute, readBody } from "@/lib/admin";
import { adminResources } from "@/lib/admin-resources";
import { isObjectId } from "@/lib/api";

interface Context {
    params: Promise<{ resource: string; id: string }>;
}

async function resolve({ params }: Context, action: "update" | "remove") {
    const { resource, id } = await params;
    // Order ids are Stripe session ids; everything else uses Mongo ObjectIds.
    const validId = resource === "orders" ? /^\w+$/.test(id) : isObjectId(id);
    if (!Object.hasOwn(adminResources, resource) || !adminResources[resource][action] || !validId) {
        throw new AdminError("Bulunamadı", 404);
    }
    return { resource: adminResources[resource], id };
}

export async function PUT(request: NextRequest, context: Context) {
    return adminRoute(async (admin) => {
        const { resource, id } = await resolve(context, "update");
        await resource.update!(id, await readBody(request), admin);
        // The category menu is on every page.
        revalidatePath("/", "layout");
    });
}

export async function DELETE(_request: NextRequest, context: Context) {
    return adminRoute(async () => {
        const { resource, id } = await resolve(context, "remove");
        await resource.remove!(id);
        revalidatePath("/", "layout");
    });
}
