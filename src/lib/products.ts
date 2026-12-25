import type { Prisma, Products } from "@/generated/prisma";
import { isObjectId } from "@/lib/api";
import { prisma } from "@/lib/prismadb";
import type { Product } from "@/types/product";

const asObject = (value: Prisma.JsonValue | null) =>
    value && typeof value === "object" && !Array.isArray(value) ? value : {};

/** Turns a database record, whose JSON fields can hold anything, into the shape the UI expects. */
export function toProduct(record: Products): Product {
    const ratings = asObject(record.ratings);
    const count = Number(ratings.count) || 0;
    return {
        id: record.id,
        name: record.name,
        brand: record.brand,
        category: record.category,
        sku: record.sku,
        price: record.price,
        stock: record.stock,
        description: record.description,
        images: Array.isArray(record.images) ? record.images.filter((url) => typeof url === "string") : [],
        features: Object.fromEntries(
            Object.entries(asObject(record.features)).map(([key, value]) => [key, String(value ?? "")])
        ),
        rating: count > 0 ? { average: Number(ratings.average) || 0, count } : null,
        featured: record.featured,
    };
}

export async function getProduct(id: string): Promise<Product | null> {
    if (!isObjectId(id)) return null;
    const record = await prisma.products.findUnique({ where: { id } });
    return record && toProduct(record);
}

export async function listProducts(options: { page: number; limit: number; featured?: boolean }) {
    const where = options.featured ? { featured: true } : {};
    const [records, total] = await Promise.all([
        prisma.products.findMany({
            where,
            orderBy: { id: "desc" },
            skip: (options.page - 1) * options.limit,
            take: options.limit,
        }),
        prisma.products.count({ where }),
    ]);
    return { products: records.map(toProduct), totalPages: Math.max(1, Math.ceil(total / options.limit)) };
}
