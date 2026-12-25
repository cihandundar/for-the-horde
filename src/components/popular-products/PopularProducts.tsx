"use client"
import React from 'react'
import { Autoplay, Navigation, Pagination } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/react'
import ProductCard from '@/components/product/ProductCard'
import { useProducts } from '@/components/product/useProducts'

/** Shows the products marked as featured in the admin panel. */
export default function PopularProducts(): React.ReactElement | null {
    const { products, loading, error } = useProducts('featured=true&limit=12')

    if (!loading && !error && products.length === 0) return null

    return (
        <section className="py-[75px] bg-white sm:px-0 px-2">
            <div className="container max-w-screen-xl mx-auto">
                <div className="text-center text-4xl font-bold uppercase">Popular Products</div>
                {loading && <div className='flex justify-center items-center py-10'><span className="loader"></span></div>}
                {error && <p className="text-center text-red-600 mt-5">Products could not be loaded.</p>}

                {products.length > 0 && (
                    <Swiper
                        modules={[Autoplay, Navigation, Pagination]}
                        spaceBetween={20}
                        autoplay={{ delay: 2500, disableOnInteraction: false }}
                        rewind
                        watchOverflow
                        navigation
                        pagination={{ clickable: true }}
                        breakpoints={{
                            0: { slidesPerView: 1 },
                            640: { slidesPerView: 2 },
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
