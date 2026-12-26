import Link from 'next/link'
import React from 'react'
import { FiArrowRight } from 'react-icons/fi'
import SectionHeader from '@/components/layout/SectionHeader'
import ProductImage from '@/components/product/ProductImage'
import { getCategoryTiles } from '@/lib/products'

export default async function Categories(): Promise<React.ReactElement | null> {
    const categories = await getCategoryTiles()
    if (categories.length === 0) return null

    return (
        <section className="shell section !pb-0">
            <SectionHeader title="Kategoriler" />
            <ul className="grid grid-cols-2 sm:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-3 md:gap-4">
                {categories.map(({ name, image }) => (
                    <li key={name}>
                        <Link href={`/products?${new URLSearchParams({ category: name })}`} className="group panel h-full p-2.5 flex max-sm:flex-col sm:items-center gap-3 font-bold hover:border-ink">
                            <ProductImage src={image} alt="" className="aspect-square w-full sm:w-20 shrink-0 rounded-lg" />
                            <span className="min-w-0 break-words max-sm:px-1">{name}</span>
                            <FiArrowRight aria-hidden className="ml-auto mr-2 text-lg text-muted transition-transform group-hover:translate-x-1 max-sm:hidden" />
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    )
}
