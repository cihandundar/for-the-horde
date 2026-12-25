"use client"
import Link from 'next/link'
import React from 'react'
import ProductCard from '@/components/product/ProductCard'
import { useProducts } from '@/components/product/useProducts'

export default function Products(): React.ReactElement {
    const { products, loading, error } = useProducts('limit=8')

    return (
        <section className="py-[75px] bg-white sm:px-0 px-2">
            <div className="container max-w-screen-xl mx-auto">
                <div className="text-center text-4xl font-bold uppercase mb-10">Products</div>
                {loading && <div className='flex justify-center items-center py-10'><span className="loader"></span></div>}
                {error && <p className="text-center text-red-600">Products could not be loaded.</p>}
                {!loading && !error && products.length === 0 && <p className="text-center">No products yet.</p>}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {products.map((product) => <ProductCard key={product.id} product={product} />)}
                </div>

                <div className="text-center mt-16">
                    <Link href="/products" className="inline-block py-5 px-20 bg-blue-400 hover:bg-blue-300 transition-all duration-300 ease-in rounded-lg font-bold shadow-lg">View All</Link>
                </div>
            </div>
        </section>
    )
}
