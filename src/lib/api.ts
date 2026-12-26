import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma";

/** Logs the real error on the server and returns a generic message to the client. */
export function serverError(context: string, error: unknown) {
    console.error(`${context}:`, error);
    return NextResponse.json({ error: "Sunucu hatası. Lütfen tekrar deneyin." }, { status: 500 });
}

export const isObjectId = (id: unknown): id is string =>
    typeof id === "string" && /^[a-f\d]{24}$/i.test(id);

/** Prisma turns case-insensitive filters into a MongoDB regular expression without escaping the text. */
export const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const isUniqueViolation = (error: unknown) =>
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";

/** Two transactions touched the same document; the operation can be retried. */
export const isWriteConflict = (error: unknown) =>
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034";

export const isValidEmail = (value: unknown): value is string =>
    typeof value === "string" && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
