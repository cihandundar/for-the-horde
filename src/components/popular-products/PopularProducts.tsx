"use client"
import React from 'react'
import { Navigation, Pagination } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/react'
import SectionHeader from '@/components/layout/SectionHeader'
import ProductCard from '@/components/product/ProductCard'
import ProductGrid from '@/components/product/ProductGrid'
import { useProducts } from '@/components/product/useProducts'

/** Shows the products marked as featured in the admin panel. */
export default function PopularProducts(): React.ReactElement | null {
    const { products, loading, error } = useProducts('featured=true&limit=12')

    if (!loading && !error && products.length === 0) return null

    return (
        <section className="section">
            <div className="shell">
                <SectionHeader title="Popüler ürünler" link={{ href: '/products', label: 'Tüm ürünler' }} />
                {products.length === 0 ? <ProductGrid products={[]} loading={loading} error={error} empty="" /> : (
                    <Swiper
                        className="cardSlider"
                        modules={[Navigation, Pagination]}
                        spaceBetween={16}
                        navigation
                        pagination={{ clickable: true }}
                        breakpoints={{
                            0: { slidesPerView: 1.6 },
                            480: { slidesPerView: 2.3 },
                            768: { slidesPerView: 3 },
                            1024: { slidesPerView: 4 },
                        }}
                    >
                        {products.map((product) => (
                            <SwiperSlide key={product.id} style={{ height: 'auto' }}>
                                <ProductCard product={product} />
                            </SwiperSlide>
                        ))}
                    </Swiper>
                )}
            </div>
        </section>
    )
}
