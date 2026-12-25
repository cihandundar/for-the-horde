"use client"
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import React, { Suspense } from 'react'
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa'
import Breadcrumb from '@/components/breadcrumb/Breadcrumb'
import ProductCard from '@/components/product/ProductCard'
import { useProducts } from '@/components/product/useProducts'

function ProductList() {
    const currentPage = Math.max(1, Math.floor(Number(useSearchParams().get('page'))) || 1)
    const { products, totalPages, loading, error } = useProducts(`page=${currentPage}&limit=8`)

    return (
        <>
            {loading && <div className='flex justify-center items-center py-10'><span className="loader"></span></div>}
            {error && <p className='text-center text-red-600'>Products could not be loaded.</p>}
            {!loading && !error && products.length === 0 && <p className="text-center">No products found.</p>}

            {!loading && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {products.map((product) => <ProductCard key={product.id} product={product} />)}
                </div>
            )}

            {totalPages > 1 && (
                <div className="flex justify-center items-center flex-wrap mt-10 gap-2">
                    <Link
                        href={`/products?page=${currentPage - 1}`}
                        aria-label="Previous page"
                        className={`p-2 rounded-full border hover:bg-blue-100 transition ${currentPage <= 1 ? "opacity-30 pointer-events-none" : "text-blue-600"}`}
                    >
                        <FaChevronLeft className="w-4 h-4" />
                    </Link>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <Link
                            key={page}
                            href={`/products?page=${page}`}
                            className={`px-4 py-2 rounded border text-sm transition ${page === currentPage
                                ? "bg-blue-600 text-white pointer-events-none"
                                : "bg-white text-gray-700 hover:bg-gray-200"}`}
                        >
                            {page}
                        </Link>
                    ))}
                    <Link
                        href={`/products?page=${currentPage + 1}`}
                        aria-label="Next page"
                        className={`p-2 rounded-full border hover:bg-blue-100 transition ${currentPage >= totalPages ? "opacity-30 pointer-events-none" : "text-blue-600"}`}
                    >
                        <FaChevronRight className="w-4 h-4" />
                    </Link>
                </div>
            )}
        </>
    )
}

export default function ProductsPage(): React.ReactElement {
    return (
        <>
            <Breadcrumb />
            <section className='py-[75px] bg-white sm:px-0 px-2'>
                <div className="container max-w-screen-xl mx-auto">
                    {/* useSearchParams needs a Suspense boundary for static rendering. */}
                    <Suspense fallback={null}>
                        <ProductList />
                    </Suspense>
                </div>
            </section>
        </>
    )
}
