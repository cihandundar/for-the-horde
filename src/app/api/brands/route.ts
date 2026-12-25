import { NextResponse } from "next/server";
import { serverError } from "@/lib/api";
import { prisma } from "@/lib/prismadb";

export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const brands = await prisma.brands.findMany();
        return NextResponse.json({ brands });
    } catch (error) {
        return serverError("brands list error", error);
    }
}
