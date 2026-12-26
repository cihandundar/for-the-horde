"use client"
import React from 'react'
import SectionHeader from '@/components/layout/SectionHeader'
import ProductGrid from '@/components/product/ProductGrid'
import { useProducts } from '@/components/product/useProducts'

export default function Products(): React.ReactElement {
    const { products, loading, error } = useProducts('limit=8')

    return (
        <section className="section bg-white">
            <div className="shell">
                <SectionHeader title="Yeni gelenler" link={{ href: '/products', label: 'Tüm ürünler' }} />
                <ProductGrid products={products} loading={loading} error={error} empty="Henüz ürün yok." />
            </div>
        </section>
    )
}
