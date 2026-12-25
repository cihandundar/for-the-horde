import { NextRequest } from "next/server";
import { AdminError, adminRoute, number, readBody, text, type Body } from "@/lib/admin";
import prismadb from "@/lib/prismadb";
import { SETTINGS_ID } from "@/lib/settings";

const list = (value: unknown, label: string, max: number): Body[] => {
    if (!Array.isArray(value) || value.length > max || value.some((item) => !item || typeof item !== "object")) {
        throw new AdminError(`${label}: at most ${max} entries`);
    }
    return value;
};

const requireUnique = (values: string[], message: string) => {
    if (new Set(values).size !== values.length) throw new AdminError(message);
};

export async function PUT(request: NextRequest) {
    return adminRoute(async () => {
        const body = await readBody(request);

        const shippingOptions = list(body.shippingOptions, "Shipping methods", 10).map((option) => ({
            id: typeof option.id === "string" && /^[\w-]{1,50}$/.test(option.id) ? option.id : crypto.randomUUID(),
            name: text(option, "name", "Shipping method name", 100),
            price: Math.round(number(option.price, "Shipping price", 0, 10_000) * 100) / 100,
        }));
        if (shippingOptions.length === 0) throw new AdminError("Add at least one shipping method");
        requireUnique(shippingOptions.map((option) => option.id), "Shipping methods must be unique");

        const coupons = list(body.coupons, "Coupons", 12).map((coupon) => {
            const code = text(coupon, "code", "Coupon code", 30).toUpperCase();
            if (!/^[A-Z0-9_-]+$/.test(code)) throw new AdminError("Coupon codes can only contain letters, numbers, - and _");
            return { code, percent: number(coupon.percent, "Coupon discount", 1, 90) };
        });
        requireUnique(coupons.map((coupon) => coupon.code), "Coupon codes must be unique");

        const data = { taxPercent: number(body.taxPercent, "Tax", 0, 100), shippingOptions, coupons };
        await prismadb.settings.upsert({ where: { id: SETTINGS_ID }, create: { id: SETTINGS_ID, ...data }, update: data });
    });
}
