"use client"
import React from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import 'swiper/css'
import SectionHeader from '@/components/layout/SectionHeader'
import SliderButtons, { useSlider } from '@/components/layout/SliderButtons'
import ProductCard from './ProductCard'
import ProductGrid from './ProductGrid'
import { useProducts } from './useProducts'

/** A titled row of products that slides sideways. Hidden when there are none. */
export default function ProductSlider({ title, query, columns = 4 }: { title: string; query: string; columns?: number }) {
    const { products, loading, error } = useProducts(query)
    const { swiper, edges, events } = useSlider()

    if (!loading && !error && products.length === 0) return null

    return (
        <section className="section reveal">
            <div className="shell">
                <SectionHeader title={title} link={{ href: '/products', label: 'Tüm ürünler' }}>
                    <SliderButtons swiper={swiper} edges={edges} name={title} />
                </SectionHeader>
                {products.length === 0 ? <ProductGrid products={[]} loading={loading} error={error} empty="" /> : (
                    <Swiper
                        {...events}
                        className="cardSlider"
                        breakpoints={{
                            0: { slidesPerView: 1.7, spaceBetween: 12 },
                            480: { slidesPerView: 2.3, spaceBetween: 12 },
                            768: { slidesPerView: 3, spaceBetween: 16 },
                            1024: { slidesPerView: 4, spaceBetween: 16 },
                            1280: { slidesPerView: columns, spaceBetween: 16 },
                        }}
                    >
                        {products.map((product) => (
                            <SwiperSlide key={product.id} style={{ height: 'auto' }}><ProductCard product={product} /></SwiperSlide>
                        ))}
                    </Swiper>
                )}
            </div>
        </section>
    )
}
