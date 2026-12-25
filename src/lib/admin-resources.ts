import { AdminError, imageUrl, number, text, type Admin, type Body } from "@/lib/admin";
import { ORDER_STATUSES } from "@/lib/order-status";
import prismadb from "@/lib/prismadb";

interface Resource {
    create?: (body: Body) => Promise<{ id: string }>;
    update?: (id: string, body: Body, admin: Admin) => Promise<unknown>;
    remove?: (id: string) => Promise<unknown>;
}

const sameText = (value: string) => ({ equals: value, mode: "insensitive" as const });

function features(value: unknown): Record<string, string> {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new AdminError("Invalid features");
    const entries = Object.entries(value);
    if (entries.length > 50) throw new AdminError("A product can have at most 50 features");
    return Object.fromEntries(entries.map(([key, item]) => {
        if (!key.trim() || typeof item !== "string" || !item.trim()) throw new AdminError("Every feature needs a name and a value");
        return [key.trim().slice(0, 100), item.trim().slice(0, 500)];
    }));
}

async function productData(body: Body, id?: string) {
    const name = text(body, "name", "Name");
    const sku = text(body, "sku", "SKU", 100);
    const brand = text(body, "brand", "Brand");
    const category = text(body, "category", "Category");
    const price = Math.round(number(body.price, "Price", 0.01, 999_999) * 100) / 100;
    const stock = number(body.stock, "Stock", 0, 1_000_000);
    if (!Number.isInteger(stock)) throw new AdminError("Stock must be a whole number");
    if (!Array.isArray(body.images) || body.images.length === 0) throw new AdminError("Add at least one image");
    if (body.images.length > 10) throw new AdminError("A product can have at most 10 images");

    const [current, brandRecord, categoryRecord, sameSku] = await Promise.all([
        id ? prismadb.products.findUnique({ where: { id } }) : null,
        prismadb.brands.findFirst({ where: { name: brand } }),
        prismadb.categories.findFirst({ where: { name: category } }),
        prismadb.products.findFirst({ where: { sku: sameText(sku), ...(id && { id: { not: id } }) } }),
    ]);
    // Products created before the panel may use a brand or category that has no record of its own.
    if (!brandRecord && current?.brand !== brand) throw new AdminError("Select an existing brand");
    if (!categoryRecord && current?.category !== category) throw new AdminError("Select an existing category");
    if (sameSku) throw new AdminError("Another product already uses this SKU", 409);

    return {
        name,
        sku,
        brand,
        category,
        categoryId: categoryRecord?.id ?? current?.categoryId ?? "",
        price,
        currency: "USD",
        stock,
        description: text(body, "description", "Description", 5000),
        images: body.images.map((url) => imageUrl(url, "Image")),
        features: features(body.features ?? {}),
        featured: body.featured === true,
    };
}

async function brandData(body: Body, id?: string) {
    const name = text(body, "name", "Name");
    const duplicate = await prismadb.brands.findFirst({ where: { name: sameText(name), ...(id && { id: { not: id } }) } });
    if (duplicate) throw new AdminError("This brand already exists", 409);
    return { name, logoUrl: imageUrl(body.logoUrl, "Logo") };
}

async function categoryData(body: Body, id?: string) {
    const name = text(body, "name", "Name");
    const duplicate = await prismadb.categories.findFirst({ where: { name: sameText(name), ...(id && { id: { not: id } }) } });
    if (duplicate) throw new AdminError("This category already exists", 409);
    return { name };
}

function blogData(body: Body) {
    const tags = Array.isArray(body.tags) ? body.tags : [];
    if (tags.length > 20 || tags.some((tag) => typeof tag !== "string" || tag.length > 50)) throw new AdminError("Invalid tags");
    return {
        title: text(body, "title", "Title"),
        author: text(body, "author", "Author"),
        content: text(body, "content", "Content", 50_000),
        imageUrl: imageUrl(body.imageUrl, "Image"),
        tags: tags.map((tag: string) => tag.trim()).filter(Boolean),
    };
}

export const adminResources: Record<string, Resource> = {
    products: {
        create: async (body) =>
            prismadb.products.create({
                data: { ...(await productData(body)), createdAt: new Date().toISOString() },
                select: { id: true },
            }),
        update: async (id, body) =>
            prismadb.products.update({ where: { id }, data: await productData(body, id), select: { id: true } }),
        remove: (id) => prismadb.products.delete({ where: { id }, select: { id: true } }),
    },

    // Products store the brand and category by name, so renaming one updates its products too.
    brands: {
        create: async (body) => prismadb.brands.create({ data: await brandData(body), select: { id: true } }),
        update: async (id, body) => {
            const data = await brandData(body, id);
            const current = await prismadb.brands.findUniqueOrThrow({ where: { id } });
            await prismadb.$transaction([
                prismadb.brands.update({ where: { id }, data }),
                prismadb.products.updateMany({ where: { brand: current.name }, data: { brand: data.name } }),
            ]);
        },
        remove: async (id) => {
            const { name } = await prismadb.brands.findUniqueOrThrow({ where: { id } });
            const used = await prismadb.products.count({ where: { brand: name } });
            if (used) throw new AdminError(`${used} product(s) use this brand. Change them first.`, 409);
            await prismadb.brands.delete({ where: { id } });
        },
    },

    categories: {
        create: async (body) => prismadb.categories.create({ data: await categoryData(body), select: { id: true } }),
        update: async (id, body) => {
            const data = await categoryData(body, id);
            const current = await prismadb.categories.findUniqueOrThrow({ where: { id } });
            await prismadb.$transaction([
                prismadb.categories.update({ where: { id }, data }),
                prismadb.products.updateMany({ where: { category: current.name }, data: { category: data.name, categoryId: id } }),
            ]);
        },
        remove: async (id) => {
            const { name } = await prismadb.categories.findUniqueOrThrow({ where: { id } });
            const used = await prismadb.products.count({ where: { category: name } });
            if (used) throw new AdminError(`${used} product(s) use this category. Change them first.`, 409);
            await prismadb.categories.delete({ where: { id } });
        },
    },

    blogs: {
        create: async (body) => prismadb.blogs.create({ data: blogData(body), select: { id: true } }),
        update: async (id, body) => prismadb.blogs.update({ where: { id }, data: blogData(body), select: { id: true } }),
        remove: (id) => prismadb.blogs.delete({ where: { id }, select: { id: true } }),
    },

    orders: {
        update: async (id, body) => {
            const status = ORDER_STATUSES.find((value) => value === body.status);
            if (!status) throw new AdminError("Invalid status");
            return prismadb.order.update({ where: { id }, data: { status }, select: { id: true } });
        },
    },

    messages: {
        update: async (id, body) => {
            if (typeof body.read !== "boolean") throw new AdminError("Invalid request");
            return prismadb.contactMessage.update({ where: { id }, data: { read: body.read }, select: { id: true } });
        },
        remove: (id) => prismadb.contactMessage.delete({ where: { id }, select: { id: true } }),
    },

    users: {
        update: async (id, body, admin) => {
            if (body.role !== "user" && body.role !== "admin") throw new AdminError("Invalid role");
            // Also guarantees that at least one admin always remains.
            if (id === admin.id) throw new AdminError("You cannot change your own role");
            return prismadb.user.update({ where: { id }, data: { role: body.role }, select: { id: true } });
        },
    },
};
