"use client"
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import React, { Suspense, useEffect, useState } from 'react'
import { FiChevronLeft, FiChevronRight, FiSearch, FiX } from 'react-icons/fi'
import Breadcrumb from '@/components/breadcrumb/Breadcrumb'
import ProductGrid from '@/components/product/ProductGrid'
import { useProducts } from '@/components/product/useProducts'

/** Pages to link to: the first, the last and those around the current one. */
const visiblePages = (current: number, total: number) =>
    Array.from({ length: total }, (_, i) => i + 1).filter((page) => page === 1 || page === total || Math.abs(page - current) <= 1)

function ProductList() {
    const router = useRouter()
    const params = useSearchParams()
    const [categories, setCategories] = useState<string[]>([])

    const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1)
    const q = params.get('q') ?? ''
    const category = params.get('category') ?? ''
    const sort = params.get('sort') ?? 'newest'

    // Builds an address that keeps the other filters. Changing a filter goes back to page 1.
    const href = (changes: Record<string, string>) => {
        const next = new URLSearchParams(params.toString())
        next.delete('page')
        Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
        const query = next.toString()
        return query ? `/products?${query}` : '/products'
    }

    const query = new URLSearchParams({ page: String(page), limit: '12', sort, ...(q && { q }), ...(category && { category }) })
    const { products, total, totalPages, loading, error } = useProducts(query.toString())

    useEffect(() => {
        fetch('/api/categories')
            .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`Status ${response.status}`))))
            .then((data) => setCategories(data.categories.map((item: { name: string }) => item.name)))
            .catch((err) => console.error('Error fetching categories:', err))
    }, [])

    const search = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        router.push(href({ q: String(new FormData(e.currentTarget).get('q') ?? '').trim() }))
    }

    const chip = (active: boolean) =>
        `inline-flex items-center min-h-11 px-4 rounded-lg border font-medium whitespace-nowrap ${active ? 'bg-ink border-ink text-white' : 'border-line hover:border-ink'}`

    return (
        <>
            <div className="flex flex-col gap-5 mb-10">
                <div className="flex flex-col sm:flex-row gap-3">
                    <form onSubmit={search} role="search" className="relative flex-1">
                        <FiSearch aria-hidden className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                        <input key={q} name="q" type="search" defaultValue={q} placeholder="Ürün, marka veya kategori ara" aria-label="Ürün ara" className="field !pl-10" />
                    </form>
                    <select value={sort} onChange={(e) => router.push(href({ sort: e.target.value }))} aria-label="Ürünleri sırala" className="field sm:!w-56">
                        <option value="newest">En yeniler</option>
                        <option value="price-asc">Fiyat: artan</option>
                        <option value="price-desc">Fiyat: azalan</option>
                    </select>
                </div>
                {categories.length > 0 && (
                    <nav aria-label="Kategoriler" className="flex gap-2 overflow-x-auto p-1 -m-1">
                        <Link href={href({ category: '' })} className={chip(!category)}>Tümü</Link>
                        {categories.map((name) => (
                            <Link key={name} href={href({ category: name })} aria-current={category === name || undefined} className={chip(category === name)}>{name}</Link>
                        ))}
                    </nav>
                )}
                <div className="flex flex-wrap items-center gap-4 text-muted min-h-6" aria-live="polite">
                    {!loading && !error && <span>{q && `“${q}” için `}{total} ürün</span>}
                    {(q || category) && (
                        <Link href="/products" className="inline-flex items-center gap-1 text-ink font-medium hover:underline"><FiX aria-hidden /> Filtreleri temizle</Link>
                    )}
                </div>
            </div>

            <ProductGrid products={products} loading={loading} error={error} empty="Eşleşen ürün yok. Başka bir kelime veya kategori deneyin." />

            {!loading && totalPages > 1 && (
                <nav aria-label="Sayfalar" className="flex justify-center items-center flex-wrap mt-14 gap-2">
                    {page > 1 && <Link href={href({ page: String(page - 1) })} aria-label="Önceki sayfa" className="btn btn-outline !px-3"><FiChevronLeft aria-hidden /></Link>}
                    {visiblePages(page, totalPages).map((number, index, all) => (
                        <React.Fragment key={number}>
                            {index > 0 && number - all[index - 1] > 1 && <span aria-hidden className="px-1">…</span>}
                            <Link
                                href={href({ page: String(number) })}
                                aria-current={number === page ? 'page' : undefined}
                                className={`btn !px-4 tabular-nums ${number === page ? 'btn-ink' : 'btn-outline'}`}
                            >
                                {number}
                            </Link>
                        </React.Fragment>
                    ))}
                    {page < totalPages && <Link href={href({ page: String(page + 1) })} aria-label="Sonraki sayfa" className="btn btn-outline !px-3"><FiChevronRight aria-hidden /></Link>}
                </nav>
            )}
        </>
    )
}

export default function ProductsPage(): React.ReactElement {
    return (
        <>
            <Breadcrumb />
            <section className="shell py-10 md:py-14">
                {/* useSearchParams needs a Suspense boundary for static rendering. */}
                <Suspense fallback={null}>
                    <ProductList />
                </Suspense>
            </section>
        </>
    )
}
