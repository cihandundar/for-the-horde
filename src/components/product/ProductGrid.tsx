import React from 'react'
import type { Product } from '@/types/product'
import ProductCard from './ProductCard'

export default function ProductGrid({ products, loading, error, empty, columns = 'lg:grid-cols-4' }: {
    products: Product[]
    loading: boolean
    error: boolean
    empty: string
    /** Column classes for large screens. */
    columns?: string
}) {
    if (error) return <p className="panel p-8 text-center">Ürünler yüklenemedi. Lütfen birazdan tekrar deneyin.</p>
    if (!loading && products.length === 0) return <p className="panel p-8 text-center text-muted">{empty}</p>

    return (
        <div aria-busy={loading} className={`grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 ${columns}`}>
            {loading
                ? Array.from({ length: 8 }, (_, index) => (
                    <div key={index} className="panel p-3 animate-pulse">
                        <div className="aspect-square rounded-lg bg-surface" />
                        <div className="h-4 w-1/3 bg-surface rounded mt-4" />
                        <div className="h-5 w-3/4 bg-surface rounded mt-2" />
                        <div className="h-11 bg-surface rounded-lg mt-6" />
                    </div>
                ))
                : products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
    )
}
