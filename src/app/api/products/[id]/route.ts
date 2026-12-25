import { NextRequest, NextResponse } from "next/server";
import { serverError } from "@/lib/api";
import { getProduct } from "@/lib/products";

export async function GET(
    _req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const product = await getProduct((await params).id);
        if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });
        return NextResponse.json({ product });
    } catch (error) {
        return serverError("Product detail error", error);
    }
}
