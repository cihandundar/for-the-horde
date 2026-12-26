import React from 'react'
import SectionHeader from '@/components/layout/SectionHeader'
import BlogGrid from './BlogGrid'

export default function Blogs(): React.ReactElement {
    return (
        <section className="section reveal">
            <div className="shell">
                <SectionHeader title="Blog'dan" link={{ href: '/blog', label: 'Tüm yazılar' }} />
                <BlogGrid limit={4} />
            </div>
        </section>
    )
}
