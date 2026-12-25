import { NextResponse } from "next/server";
import { serverError } from "@/lib/api";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET() {
    try {
        return NextResponse.json(await getSettings());
    } catch (error) {
        return serverError("Settings error", error);
    }
}
