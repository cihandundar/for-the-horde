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
        { name: 'name', label: 'Ad', type: 'text' },
        { name: 'sku', side: true, label: 'Stok kodu', type: 'text' },
        { name: 'brand', side: true, label: 'Marka', type: 'select', options: withCurrent(brands.map((brand) => brand.name), current?.brand), hint: 'Markalar sayfasından yeni marka ekleyebilirsiniz.' },
        { name: 'category', side: true, label: 'Kategori', type: 'select', options: withCurrent(categories.map((category) => category.name), current?.category), hint: 'Kategoriler sayfasından yeni kategori ekleyebilirsiniz.' },
        { name: 'price', side: true, label: 'Fiyat (USD)', type: 'number', step: '0.01', min: 0.01 },
        { name: 'oldPrice', side: true, label: 'Eski fiyat (USD)', type: 'number', step: '0.01', min: 0.01, optional: true, hint: 'İndirimli ürünlerde üstü çizili görünür. İndirim yoksa boş bırakın.' },
        { name: 'stock', side: true, label: 'Stok', type: 'number', step: '1', min: 0 },
        { name: 'description', label: 'Açıklama', type: 'textarea' },
        { name: 'features', label: 'Özellikler', type: 'pairs', hint: 'Her satıra bir tane, örneğin "Renk: Siyah".' },
        { name: 'images', label: 'Görseller', type: 'images' },
        { name: 'featured', side: true, label: 'Popüler ürünlerde göster', type: 'checkbox' },
    ]
}

export const brandFields: Field[] = [
    { name: 'name', label: 'Ad', type: 'text' },
    { name: 'logoUrl', label: 'Logo', type: 'image' },
]

export const categoryFields: Field[] = [{ name: 'name', label: 'Ad', type: 'text' }]

export const blogFields: Field[] = [
    { name: 'title', label: 'Başlık', type: 'text' },
    { name: 'author', side: true, label: 'Yazar', type: 'text' },
    { name: 'content', label: 'İçerik', type: 'textarea', hint: 'Paragraflar arasında boş satır bırakın. Kalın yazı için **metin** yazın.' },
    { name: 'imageUrl', label: 'Kapak görseli', type: 'image' },
    { name: 'tags', side: true, label: 'Etiketler', type: 'tags', hint: 'Virgülle ayırın.' },
]
