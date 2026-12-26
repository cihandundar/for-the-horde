import Link from 'next/link'
import React from 'react'
import type { Blog } from '@/redux/features/blogSlice'

export default function BlogCard({ blog }: { blog: Blog }) {
    return (
        <Link href={`/blog/${blog.id}`} className="group flex flex-col h-full">
            <span className="block aspect-[3/2] rounded-2xl overflow-hidden bg-surface"><img loading="lazy" src={blog.imageUrl} alt="" className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" /></span>
            <h3 className="text-lg font-bold leading-snug mt-4 group-hover:underline underline-offset-4 decoration-brand decoration-2">{blog.title}</h3>
            <p className="text-muted line-clamp-2 mt-2">{blog.content.replaceAll('**', '')}</p>
            <div className="text-sm text-muted mt-3">{[blog.author, ...blog.tags.slice(0, 2)].join(' / ')}</div>
        </Link>
    )
}
