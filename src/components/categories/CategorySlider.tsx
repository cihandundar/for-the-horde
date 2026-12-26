"use client"
import Link from 'next/link'
import React from 'react'
import { FiArrowRight, FiPercent } from 'react-icons/fi'
import { Swiper, SwiperSlide } from 'swiper/react'
import 'swiper/css'
import SectionHeader from '@/components/layout/SectionHeader'
import SliderButtons, { useSlider } from '@/components/layout/SliderButtons'
import type { CategoryTile } from '@/lib/products'

const card = 'group relative isolate flex flex-col justify-end h-72 md:h-96 rounded-3xl overflow-hidden text-white p-5 md:p-6 on-dark'

function Label({ name, text }: { name: string; text: string }) {
    return (
        <span className="flex items-end justify-between gap-3">
            <span className="min-w-0">
                <span className="heading block text-xl md:text-[1.75rem] break-words">{name}</span>
                <span className="block text-sm md:text-base text-white/85 mt-1">{text}</span>
            </span>
            <span aria-hidden className="grid place-items-center w-11 h-11 shrink-0 rounded-full bg-white text-ink text-xl transition-transform duration-300 group-hover:translate-x-1"><FiArrowRight /></span>
        </span>
    )
}

/** Tall photo cards, one per category. */
export default function CategorySlider({ categories }: { categories: CategoryTile[] }) {
    const { swiper, edges, events } = useSlider()

    return (
        <section className="section reveal">
            <div className="shell">
                <SectionHeader title="Kategoriler"><SliderButtons swiper={swiper} edges={edges} name="Kategoriler" /></SectionHeader>
                <Swiper
                    {...events}
                    breakpoints={{
                        0: { slidesPerView: 1.5, spaceBetween: 12 },
                        640: { slidesPerView: 2.4, spaceBetween: 16 },
                        1024: { slidesPerView: Math.min(4, categories.length + 1), spaceBetween: 16 },
                    }}
                >
                    {categories.map(({ name, image, count }) => (
                        <SwiperSlide key={name}>
                            <Link href={`/products?${new URLSearchParams({ category: name })}`} className={`${card} ${image ? '' : 'bg-ink'}`}>
                                {image && <img src={image} alt="" className="absolute inset-0 -z-20 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108" />}
                                <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-black/85 via-black/25 to-transparent" />
                                <Label name={name} text={`${count} ürün`} />
                            </Link>
                        </SwiperSlide>
                    ))}
                    <SwiperSlide>
                        <Link href="/products?sale=true" className={`${card} bg-primary`}>
                            <FiPercent aria-hidden className="absolute -z-10 -right-8 -top-6 text-[15rem] text-white/20 transition-transform duration-700 ease-out group-hover:rotate-12 group-hover:scale-110" />
                            <Label name="İndirimdekiler" text="Fiyatı düşen ürünler" />
                        </Link>
                    </SwiperSlide>
                </Swiper>
            </div>
        </section>
    )
}
