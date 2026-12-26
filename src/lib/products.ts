import { cache } from "react";
import type { Prisma, Products } from "@/generated/prisma";
import { escapeRegex, isObjectId } from "@/lib/api";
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
        oldPrice: record.oldPrice && record.oldPrice > record.price ? record.oldPrice : null,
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

const SORTS: Record<string, Prisma.ProductsOrderByWithRelationInput[]> = {
    newest: [{ id: "desc" }],
    "price-asc": [{ price: "asc" }, { id: "desc" }],
    "price-desc": [{ price: "desc" }, { id: "desc" }],
};

export interface ProductQuery {
    page: number;
    limit: number;
    featured?: boolean;
    q?: string;
    category?: string;
    brands?: string[];
    minPrice?: number;
    maxPrice?: number;
    inStock?: boolean;
    onSale?: boolean;
    sort?: string;
}

export async function listProducts(options: ProductQuery) {
    const where: Prisma.ProductsWhereInput = {
        ...(options.featured && { featured: true }),
        ...(options.category && { category: options.category }),
        ...(options.brands?.length && { brand: { in: options.brands } }),
        ...((options.minPrice || options.maxPrice) && { price: { gte: options.minPrice, lte: options.maxPrice } }),
        ...(options.inStock && { stock: { gt: 0 } }),
        // The panel only saves an old price that is higher than the price.
        ...(options.onSale && { oldPrice: { gt: 0 } }),
        ...(options.q && {
            OR: (["name", "brand", "category"] as const).map((field) => ({
                [field]: { contains: escapeRegex(options.q!), mode: "insensitive" as const },
            })),
        }),
    };
    const [records, total] = await Promise.all([
        prisma.products.findMany({
            where,
            orderBy: options.sort && Object.hasOwn(SORTS, options.sort) ? SORTS[options.sort] : SORTS.newest,
            skip: (options.page - 1) * options.limit,
            take: options.limit,
        }),
        prisma.products.count({ where }),
    ]);
    return { products: records.map(toProduct), total, totalPages: Math.max(1, Math.ceil(total / options.limit)) };
}

/** Other products of the same category, for the product page. */
export async function getRelatedProducts(product: Product): Promise<Product[]> {
    const records = await prisma.products.findMany({
        where: { category: product.category, id: { not: product.id } },
        orderBy: [{ featured: "desc" }, { id: "desc" }],
        take: 4,
    });
    return records.map(toProduct);
}

export interface CategoryTile {
    name: string;
    /** A photo of one of its products. */
    image: string | null;
    /** How many products it has. */
    count: number;
}

/** Categories for the menu and the home page. Empty when the database is unavailable, because the menu is on every page. */
export const getCategoryTiles = cache(async (): Promise<CategoryTile[]> => {
    try {
        const categories = await prisma.categories.findMany({ orderBy: { name: "asc" }, take: 12 });
        const products = await Promise.all(categories.map(({ name }) =>
            prisma.products.findFirst({ where: { category: name }, orderBy: { id: "desc" } })
        ));
        const counts = await Promise.all(categories.map(({ name }) => prisma.products.count({ where: { category: name } })));
        return categories.map(({ name }, index) => ({ name, count: counts[index], image: products[index] ? toProduct(products[index]).images[0] ?? null : null }));
    } catch (error) {
        console.error("Categories could not be loaded:", error instanceof Error ? error.message.trim() : error);
        return [];
    }
});
