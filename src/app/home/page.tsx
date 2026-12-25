import Blogs from '@/components/blogs/Blogs'
import Brands from '@/components/brands/Brands'
import Hero from '@/components/hero/Hero'
import PopularProducts from '@/components/popular-products/PopularProducts'
import Products from '@/components/products/Products'
import { getContent } from '@/lib/site-content'
import React from 'react'

export default async function HomePage() {
    const { heroSlides } = await getContent()

    return (
        <>
            {heroSlides.length > 0 && <Hero slides={heroSlides} />}
            <Brands />
            <Products />
            <PopularProducts />
            <Blogs />
        </>
    )
}
