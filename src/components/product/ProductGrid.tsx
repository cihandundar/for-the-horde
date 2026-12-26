import React from 'react'
import type { Product } from '@/types/product'
import ProductCard from './ProductCard'

export default function ProductGrid({ products, loading, error, empty }: {
    products: Product[]
    loading: boolean
    error: boolean
    empty: string
}) {
    if (error) return <p className="panel p-8 text-center">Ürünler yüklenemedi. Lütfen birazdan tekrar deneyin.</p>
    if (!loading && products.length === 0) return <p className="panel p-8 text-center text-muted">{empty}</p>

    return (
        <div aria-busy={loading} className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
            {loading
                ? Array.from({ length: 4 }, (_, index) => (
                    <div key={index} className="animate-pulse">
                        <div className="aspect-square rounded-xl bg-surface" />
                        <div className="h-4 w-1/3 bg-surface rounded mt-4" />
                        <div className="h-5 w-3/4 bg-surface rounded mt-2" />
                        <div className="h-11 bg-surface rounded mt-4" />
                    </div>
                ))
                : products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
    )
}
