import React from 'react'
import Blogs from '@/components/blogs/Blogs'
import Brands from '@/components/brands/Brands'
import Categories from '@/components/categories/Categories'
import Cta from '@/components/cta/Cta'
import Accordion from '@/components/faq/Accordion'
import Hero from '@/components/hero/Hero'
import Deals from '@/components/products/Deals'
import OurServices from '@/components/our-services/OurServices'
import PopularProducts from '@/components/popular-products/PopularProducts'
import Products from '@/components/products/Products'
import { getContent } from '@/lib/site-content'

/** The shop's front page. "/" shows it to visitors and "/home" to signed-in customers. */
export default async function StoreHome() {
    const { heroSlides, banners, services, faq } = await getContent()

    return (
        <main className="bg-surface">
            <h1 className="sr-only">Warcraft: akıllı telefon ve teknoloji mağazası</h1>
            <Hero slides={heroSlides} banners={banners} />
            <Categories />
            <Deals />
            <PopularProducts />
            <Cta />
            <Products />
            <Brands />
            <OurServices services={services} />
            <Blogs />
            {faq.length > 0 && <Accordion items={faq} />}
        </main>
    )
}
