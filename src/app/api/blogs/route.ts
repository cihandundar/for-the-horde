import { NextResponse } from "next/server";
import { serverError } from "@/lib/api";
import { prisma } from "@/lib/prismadb";

export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const blogs = await prisma.blogs.findMany({ orderBy: { id: "desc" } });
        return NextResponse.json({ blogs });
    } catch (error) {
        return serverError("blogs list error", error);
    }
}
