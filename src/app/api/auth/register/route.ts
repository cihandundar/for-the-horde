import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { isUniqueViolation, isValidEmail, serverError } from "@/lib/api";
import prismadb from "@/lib/prismadb";

const alreadyExists = () => NextResponse.json({ error: "Bu e-posta ile kayıtlı bir hesap var" }, { status: 409 });

export async function POST(req: Request) {
    try {
        const body = await req.json().catch(() => null);
        const email = typeof body?.email === "string" ? body.email.trim() : "";
        const password: unknown = body?.password;

        if (!isValidEmail(email)) {
            return NextResponse.json({ error: "Lütfen geçerli bir e-posta yazın" }, { status: 400 });
        }
        // bcrypt silently ignores everything after 72 bytes.
        if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password) > 72) {
            return NextResponse.json({ error: "Şifre 8 ile 72 karakter arasında olmalı" }, { status: 400 });
        }

        const existing = await prismadb.user.findUnique({ where: { email }, select: { id: true } });
        if (existing) return alreadyExists();

        const hashedPassword = await bcrypt.hash(password, 12);
        const user = await prismadb.user.create({
            data: { email, hashedPassword },
            select: { id: true, email: true },
        });

        return NextResponse.json(user, { status: 201 });
    } catch (error) {
        if (isUniqueViolation(error)) return alreadyExists();
        return serverError("Register error", error);
    }
}
