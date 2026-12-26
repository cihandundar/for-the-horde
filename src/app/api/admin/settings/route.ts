import { NextRequest } from "next/server";
import { AdminError, adminRoute, number, readBody, text, type Body } from "@/lib/admin";
import prismadb from "@/lib/prismadb";
import { SETTINGS_ID } from "@/lib/settings";

const list = (value: unknown, label: string, max: number): Body[] => {
    if (!Array.isArray(value) || value.length > max || value.some((item) => !item || typeof item !== "object")) {
        throw new AdminError(`${label}: en fazla ${max} kayıt olabilir`);
    }
    return value;
};

const requireUnique = (values: string[], message: string) => {
    if (new Set(values).size !== values.length) throw new AdminError(message);
};

export async function PUT(request: NextRequest) {
    return adminRoute(async () => {
        const body = await readBody(request);

        const shippingOptions = list(body.shippingOptions, "Kargo yöntemleri", 10).map((option) => ({
            id: typeof option.id === "string" && /^[\w-]{1,50}$/.test(option.id) ? option.id : crypto.randomUUID(),
            name: text(option, "name", "Kargo yöntemi adı", 100),
            price: Math.round(number(option.price, "Kargo ücreti", 0, 10_000) * 100) / 100,
        }));
        if (shippingOptions.length === 0) throw new AdminError("En az bir kargo yöntemi ekleyin");
        requireUnique(shippingOptions.map((option) => option.id), "Kargo yöntemleri birbirinden farklı olmalı");

        const coupons = list(body.coupons, "Kuponlar", 12).map((coupon) => {
            const code = text(coupon, "code", "Kupon kodu", 30).toUpperCase();
            if (!/^[A-Z0-9_-]+$/.test(code)) throw new AdminError("Kupon kodunda yalnızca İngilizce harf, rakam, - ve _ olabilir");
            return { code, percent: number(coupon.percent, "Kupon indirimi", 1, 90) };
        });
        requireUnique(coupons.map((coupon) => coupon.code), "Kupon kodları birbirinden farklı olmalı");

        const data = { taxPercent: number(body.taxPercent, "Vergi", 0, 100), shippingOptions, coupons };
        await prismadb.settings.upsert({ where: { id: SETTINGS_ID }, create: { id: SETTINGS_ID, ...data }, update: data });
    });
}
