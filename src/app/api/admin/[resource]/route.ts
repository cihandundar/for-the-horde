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
        return create(await readBody(request));
    });
}
