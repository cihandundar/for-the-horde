import Link from 'next/link'
import React from 'react'
import type { Blog } from '@/redux/features/blogSlice'

export default function BlogCard({ blog }: { blog: Blog }) {
    return (
        <Link href={`/blog/${blog.id}`} className="group flex flex-col h-full">
            <img loading="lazy" src={blog.imageUrl} alt="" className="w-full aspect-[3/2] object-cover rounded-xl bg-surface" />
            <h3 className="text-xl font-semibold leading-snug mt-4 group-hover:underline underline-offset-4 decoration-brand decoration-2">{blog.title}</h3>
            <p className="text-muted line-clamp-3 mt-2">{blog.content}</p>
            <div className="text-sm text-muted mt-3">{[blog.author, ...blog.tags.slice(0, 2)].join(' / ')}</div>
        </Link>
    )
}
