import Cta from '@/components/cta/Cta'
import OurServices from '@/components/our-services/OurServices'
import Blogs from '@/components/blogs/Blogs'
import Brands from '@/components/brands/Brands'
import Hero from '@/components/hero/Hero'
import PopularProducts from '@/components/popular-products/PopularProducts'
import Products from '@/components/products/Products'
import { getContent } from '@/lib/site-content'
import React from 'react'

export default async function HomePage() {
    const { hero, heroSlides } = await getContent()

    return (
        <>
            <Hero hero={hero} slides={heroSlides} />
            <OurServices />
            <PopularProducts />
            <Products />
            <Brands />
            <Blogs />
            <Cta />
        </>
    )
}
