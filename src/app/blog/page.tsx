import React from 'react'
import BlogGrid from '@/components/blogs/BlogGrid'
import Breadcrumb from '@/components/breadcrumb/Breadcrumb'

export default function BlogPage() {
    return (
        <>
            <Breadcrumb />
            <section className="shell py-10 md:py-14">
                <BlogGrid />
            </section>
        </>
    )
}
