"use client"
import React, { useEffect } from 'react'
import Link from 'next/link'
import { useDispatch, useSelector } from 'react-redux'
import SectionHeader from '@/components/layout/SectionHeader'
import { fetchBrand } from '@/redux/features/brandSlice'
import { AppDispatch, RootState } from '@/redux/store'

export default function Brands(): React.ReactElement | null {
    const dispatch = useDispatch<AppDispatch>()
    const brands = useSelector((state: RootState) => state.brands.brands)

    useEffect(() => {
        dispatch(fetchBrand())
    }, [dispatch])

    if (brands.length === 0) return null

    // Short lists are repeated so that one half of the strip is wider than the screen.
    const row = Array.from({ length: Math.ceil(12 / brands.length) }, () => brands).flat()

    return (
        <section className="section !py-6 reveal">
            <div className="shell"><SectionHeader title="Markalar" /></div>
            <div className="marquee">
                {[0, 1].map((half) => (
                    <ul key={half} aria-hidden={half === 1}>
                        {row.map((brand, index) => {
                            const copy = half === 1 || index >= brands.length
                            return (
                                <li key={index} aria-hidden={copy}>
                                    <Link href={`/products?${new URLSearchParams({ brand: brand.name })}`} tabIndex={copy ? -1 : undefined} className="flex items-center justify-center gap-3 h-20 px-8 rounded-2xl bg-white text-lg font-bold whitespace-nowrap transition-colors hover:text-brand">
                                        <img src={brand.logoUrl} alt="" className="h-8 max-w-20 object-contain" onError={(e) => { e.currentTarget.style.display = "none" }} />
                                        {brand.name}
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>
                ))}
            </div>
        </section>
    )
}
