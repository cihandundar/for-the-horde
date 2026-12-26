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

    return (
        <section className="section !py-6">
            <div className="shell">
                <SectionHeader title="Markalar" />
                <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
                    {brands.map((brand) => (
                        <li key={brand.name}>
                            <Link href={`/products?${new URLSearchParams({ brand: brand.name })}`} className="panel h-full p-4 flex items-center justify-center gap-3 hover:border-ink">
                                <img src={brand.logoUrl} alt="" loading="lazy" className="h-8 w-12 object-contain" />
                                <span className="font-bold">{brand.name}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
