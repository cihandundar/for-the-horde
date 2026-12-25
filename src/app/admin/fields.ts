import type { Field } from '@/components/admin/ResourceForm'
import prismadb from '@/lib/prismadb'

const withCurrent = (names: string[], current?: string) =>
    current && !names.includes(current) ? [current, ...names] : names

export async function productFields(current?: { brand: string; category: string }): Promise<Field[]> {
    const [brands, categories] = await Promise.all([
        prismadb.brands.findMany({ orderBy: { name: 'asc' } }),
        prismadb.categories.findMany({ orderBy: { name: 'asc' } }),
    ])
    return [
        { name: 'name', label: 'Name', type: 'text' },
        { name: 'sku', label: 'SKU', type: 'text' },
        { name: 'brand', label: 'Brand', type: 'select', options: withCurrent(brands.map((brand) => brand.name), current?.brand), hint: 'Brands are added on the Brands page.' },
        { name: 'category', label: 'Category', type: 'select', options: withCurrent(categories.map((category) => category.name), current?.category), hint: 'Categories are added on the Categories page.' },
        { name: 'price', label: 'Price (USD)', type: 'number', step: '0.01', min: 0.01 },
        { name: 'stock', label: 'Stock', type: 'number', step: '1', min: 0 },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'features', label: 'Features', type: 'pairs', hint: 'One per line, for example "Color: Black".' },
        { name: 'images', label: 'Images', type: 'images' },
        { name: 'featured', label: 'Show in Popular Products', type: 'checkbox' },
    ]
}

export const brandFields: Field[] = [
    { name: 'name', label: 'Name', type: 'text' },
    { name: 'logoUrl', label: 'Logo', type: 'image' },
]

export const categoryFields: Field[] = [{ name: 'name', label: 'Name', type: 'text' }]

export const blogFields: Field[] = [
    { name: 'title', label: 'Title', type: 'text' },
    { name: 'author', label: 'Author', type: 'text' },
    { name: 'content', label: 'Content', type: 'textarea' },
    { name: 'imageUrl', label: 'Cover image', type: 'image' },
    { name: 'tags', label: 'Tags', type: 'tags', hint: 'Separate with commas.' },
]
