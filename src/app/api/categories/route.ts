import { NextResponse } from "next/server";
import { serverError } from "@/lib/api";
import { prisma } from "@/lib/prismadb";

export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const categories = await prisma.categories.findMany({ orderBy: { name: "asc" } });
        return NextResponse.json({ categories });
    } catch (error) {
        return serverError("Category list error", error);
    }
}
