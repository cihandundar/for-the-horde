import { NextRequest, NextResponse } from "next/server";
import { serverError } from "@/lib/api";
import { listProducts } from "@/lib/products";

const MAX_LIMIT = 48;

const positiveInt = (value: string | null, fallback: number) => {
    const number = Math.floor(Number(value));
    return number > 0 ? Math.min(number, 1_000_000) : fallback;
};

export async function GET(request: NextRequest) {
    try {
        const params = request.nextUrl.searchParams;
        const result = await listProducts({
            page: positiveInt(params.get("page"), 1),
            limit: Math.min(positiveInt(params.get("limit"), 8), MAX_LIMIT),
            featured: params.get("featured") === "true",
        });
        return NextResponse.json(result);
    } catch (error) {
        return serverError("Product list error", error);
    }
}
