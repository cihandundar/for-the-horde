"use client"
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import React, { Suspense, useRef } from 'react'
import { FiChevronLeft, FiChevronRight, FiSliders, FiX } from 'react-icons/fi'
import Breadcrumb from '@/components/breadcrumb/Breadcrumb'
import Filters from '@/components/product/Filters'
import ProductGrid from '@/components/product/ProductGrid'
import { useProducts } from '@/components/product/useProducts'

/** Pages to link to: the first, the last and those around the current one. */
const visiblePages = (current: number, total: number) =>
    Array.from({ length: total }, (_, i) => i + 1).filter((page) => page === 1 || page === total || Math.abs(page - current) <= 1)

const FILTERS = ['q', 'category', 'brand', 'min', 'max', 'stock', 'sale']

function ProductList() {
    const router = useRouter()
    const params = useSearchParams()
    const dialog = useRef<HTMLDialogElement>(null)

    const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1)
    const q = params.get('q') ?? ''
    const category = params.get('category') ?? ''
    const sort = params.get('sort') ?? 'newest'

    // Builds an address that keeps the other filters. Changing a filter goes back to page 1.
    const href = (change: (next: URLSearchParams) => void) => {
        const next = new URLSearchParams(params.toString())
        next.delete('page')
        change(next)
        const query = next.toString()
        return query ? `/products?${query}` : '/products'
    }
    const pageHref = (number: number) => href((next) => next.set('page', String(number)))

    const query = new URLSearchParams(params.toString())
    query.set('page', String(page))
    query.set('limit', '12')
    const { products, total, totalPages, loading, error } = useProducts(query.toString())

    // Each active filter, with the address that removes it.
    const active = [...params.entries()].filter(([key]) => FILTERS.includes(key)).map(([key, value]) => ({
        key: `${key}-${value}`,
        label: { q: `“${value}”`, min: `En az $${value}`, max: `En çok $${value}`, stock: 'Stokta olanlar', sale: 'İndirimdekiler' }[key] ?? value,
        href: href((next) => {
            const others = next.getAll(key).filter((item) => item !== value)
            next.delete(key)
            others.forEach((item) => next.append(key, item))
        }),
    }))
    const title = category || (params.get('sale') === 'true' ? 'İndirimdekiler' : q ? `“${q}” için sonuçlar` : 'Tüm ürünler')

    return (
        <>
            <Breadcrumb title={title} />
            <section className="shell py-6 md:py-8 grid lg:grid-cols-[15rem_1fr] gap-8 items-start">
                <aside aria-label="Filtreler" className="max-lg:hidden panel p-5 sticky top-40 max-h-[calc(100dvh-11rem)] overflow-y-auto">
                    <Filters params={params} href={href} />
                </aside>

                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3 mb-4">
                        <button onClick={() => dialog.current?.showModal()} className="btn btn-outline !px-4 lg:hidden"><FiSliders aria-hidden /> Filtrele{active.length > 0 && ` (${active.length})`}</button>
                        <span className="text-muted max-lg:order-last max-lg:w-full" aria-live="polite">{!loading && !error && `${total} ürün`}</span>
                        <select value={sort} onChange={(e) => router.push(href((next) => next.set('sort', e.target.value)))} aria-label="Ürünleri sırala" className="field ml-auto !w-auto">
                            <option value="newest">En yeniler</option>
                            <option value="price-asc">Fiyat: artan</option>
                            <option value="price-desc">Fiyat: azalan</option>
                        </select>
                    </div>
                    {active.length > 0 && (
                        <ul className="flex flex-wrap items-center gap-2 mb-5">
                            {active.map((filter) => (
                                <li key={filter.key}>
                                    <Link href={filter.href} scroll={false} aria-label={`${filter.label} filtresini kaldır`} className="inline-flex items-center gap-1.5 min-h-9 px-3 rounded-full bg-surface font-semibold text-sm hover:bg-line">{filter.label} <FiX aria-hidden /></Link>
                                </li>
                            ))}
                            <li><Link href="/products" className="inline-flex items-center min-h-9 px-2 text-sm font-semibold underline underline-offset-4">Tümünü temizle</Link></li>
                        </ul>
                    )}

                    <ProductGrid products={products} loading={loading} error={error} columns="xl:grid-cols-4" empty="Bu filtrelere uyan ürün yok. Bir filtreyi kaldırmayı deneyin." />

                    {!loading && totalPages > 1 && (
                        <nav aria-label="Sayfalar" className="flex justify-center items-center flex-wrap mt-10 gap-2">
                            {page > 1 && <Link href={pageHref(page - 1)} aria-label="Önceki sayfa" className="btn btn-outline !px-3"><FiChevronLeft aria-hidden /></Link>}
                            {visiblePages(page, totalPages).map((number, index, all) => (
                                <React.Fragment key={number}>
                                    {index > 0 && number - all[index - 1] > 1 && <span aria-hidden className="px-1">…</span>}
                                    <Link
                                        href={pageHref(number)}
                                        aria-current={number === page ? 'page' : undefined}
                                        className={`btn !px-4 tabular-nums ${number === page ? 'btn-ink' : 'btn-outline'}`}
                                    >
                                        {number}
                                    </Link>
                                </React.Fragment>
                            ))}
                            {page < totalPages && <Link href={pageHref(page + 1)} aria-label="Sonraki sayfa" className="btn btn-outline !px-3"><FiChevronRight aria-hidden /></Link>}
                        </nav>
                    )}
                </div>
            </section>

            <dialog ref={dialog} aria-label="Filtreler" className="drawer" onClick={(e) => e.target === dialog.current && dialog.current?.close()}>
                <div className="h-full flex flex-col">
                    <div className="flex items-center justify-between px-5 h-16 border-b border-line shrink-0">
                        <h2 className="font-bold text-lg">Filtreler</h2>
                        <button onClick={() => dialog.current?.close()} aria-label="Filtreleri kapat" className="grid place-items-center w-11 h-11 -mr-2.5 text-xl"><FiX aria-hidden /></button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-5"><Filters params={params} href={href} /></div>
                    <div className="p-5 border-t border-line shrink-0"><button onClick={() => dialog.current?.close()} className="btn btn-brand w-full">{loading ? 'Sonuçları göster' : `${total} ürünü göster`}</button></div>
                </div>
            </dialog>
        </>
    )
}

export default function ProductsPage(): React.ReactElement {
    return (
        // useSearchParams needs a Suspense boundary for static rendering.
        <Suspense fallback={<div className="min-h-screen" />}>
            <ProductList />
        </Suspense>
    )
}
