import { DEFAULT_SETTINGS, type StoreSettings } from "@/lib/pricing";
import prismadb from "@/lib/prismadb";

export const SETTINGS_ID = "store";

export async function getSettings(): Promise<StoreSettings> {
    const saved = await prismadb.settings.findUnique({ where: { id: SETTINGS_ID } });
    if (!saved) return DEFAULT_SETTINGS;
    return {
        taxPercent: saved.taxPercent,
        shippingOptions: saved.shippingOptions as unknown as StoreSettings["shippingOptions"],
        coupons: saved.coupons as unknown as StoreSettings["coupons"],
    };
}
