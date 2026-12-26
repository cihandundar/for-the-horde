import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { isObjectId, serverError } from "@/lib/api";
import { Prisma } from "@/generated/prisma";
import prismadb from "@/lib/prismadb";

/** Checks the role in the database, not in the token, so a removed admin loses access at once. */
export async function getAdmin() {
    const session = await getServerSession(authOptions);
    const email = session?.user?.email;
    if (!email) return null;
    const user = await prismadb.user.findUnique({ where: { email }, select: { id: true, email: true, name: true, role: true } });
    return user?.role === "admin" ? user : null;
}

export type Admin = NonNullable<Awaited<ReturnType<typeof getAdmin>>>;

/** An error whose message is safe to show to the admin. */
export class AdminError extends Error {
    constructor(message: string, public status = 400) {
        super(message);
    }
}

export async function adminRoute(handler: (admin: Admin) => Promise<unknown>) {
    try {
        const admin = await getAdmin();
        if (!admin) return NextResponse.json({ error: "Bu işlem için yetkiniz yok" }, { status: 403 });
        return NextResponse.json((await handler(admin)) ?? { ok: true });
    } catch (error) {
        if (error instanceof AdminError) {
            return NextResponse.json({ error: error.message }, { status: error.status });
        }
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            return NextResponse.json({ error: "Kayıt bulunamadı" }, { status: 404 });
        }
        return serverError("Admin error", error);
    }
}

export type Body = Record<string, unknown>;

export async function readBody(request: Request): Promise<Body> {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new AdminError("Geçersiz istek");
    return body;
}

export function text(body: Body, key: string, label: string, max = 200): string {
    const value = body[key];
    if (typeof value !== "string" || !value.trim()) throw new AdminError(`${label} zorunlu`);
    if (value.trim().length > max) throw new AdminError(`${label} en fazla ${max} karakter olabilir`);
    return value.trim();
}

export function number(value: unknown, label: string, min: number, max: number): number {
    if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max) {
        throw new AdminError(`${label} ${min} ile ${max} arasında bir sayı olmalı`);
    }
    return value;
}

/** Accepts a page on this site or a secure external address. */
export function link(value: unknown, label: string): string {
    if (typeof value !== "string" || value.length > 2000 || !/^(\/(?![/\\])\S*|https:\/\/\S+|mailto:\S+)$/.test(value)) {
        throw new AdminError(`${label} / veya https:// ile başlamalı`);
    }
    return value;
}

export function imageUrl(value: unknown, label: string): string {
    const isUpload = typeof value === "string" && isObjectId(value.replace(/^\/api\/images\//, "")) && value.startsWith("/");
    const isExternal = typeof value === "string" && value.length <= 2000 && /^https:\/\/\S+$/.test(value);
    const isBundled = typeof value === "string" && /^\/images\/[\w-]+\.\w+$/.test(value);
    if (!isUpload && !isExternal && !isBundled) throw new AdminError(`${label} yüklenmiş bir görsel veya https:// adresi olmalı`);
    return value as string;
}
