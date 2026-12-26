"use client"
import Link from 'next/link'
import React from 'react'
import { FiArrowRight } from 'react-icons/fi'
import ProductCard from '@/components/product/ProductCard'
import { useProducts } from '@/components/product/useProducts'

/** Products with an old price. Hidden when nothing is on sale. */
export default function Deals(): React.ReactElement | null {
    const { products } = useProducts('sale=true&limit=4')
    if (products.length === 0) return null

    return (
        <section aria-labelledby="deals" className="shell py-4 reveal">
            <div className="rounded-3xl bg-tint-yellow p-4 sm:p-6 grid lg:grid-cols-[13rem_1fr] gap-5 lg:gap-6">
                <div className="flex lg:flex-col max-lg:items-center max-lg:justify-between lg:justify-center gap-4 lg:pl-2">
                    <h2 id="deals" className="heading text-3xl lg:text-[2.5rem] !leading-none">Fırsat ürünleri</h2>
                    <Link href="/products?sale=true" className="btn btn-brand shrink-0 self-center lg:self-start !px-5">Tümü <FiArrowRight aria-hidden /></Link>
                </div>
                <ul className="flex gap-3 md:gap-4 overflow-x-auto snap-x [scrollbar-width:none] max-lg:-mx-4 max-lg:px-4 scroll-px-4">
                    {products.map((product) => (
                        <li key={product.id} className="snap-start shrink-0 basis-[11.5rem] lg:basis-0 lg:grow lg:max-w-[21rem] min-w-0"><ProductCard product={product} /></li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
