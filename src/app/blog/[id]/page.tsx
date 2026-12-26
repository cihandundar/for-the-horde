import Breadcrumb from '@/components/breadcrumb/Breadcrumb'
import RichText from '@/components/content/RichText'
import React from 'react'
import { notFound } from 'next/navigation'
import { getBlogById } from '@/lib/prismadb'

interface Props {
    params: Promise<{ id: string }>
}

export default async function BlogDetail({ params }: Props) {
    const { id } = await params;
    const blog = await getBlogById(id);

    if (!blog) notFound();

    return (
        <>
            <Breadcrumb title={blog.title} compact />
            <article className="shell py-10 md:py-16">
                <div className="max-w-3xl mx-auto">
                    <h1 className="heading text-3xl md:text-[2.75rem] break-words">{blog.title}</h1>
                    <p className="text-muted mt-4">Yazan: {blog.author}</p>
                    <img src={blog.imageUrl} alt="" className="w-full aspect-[16/9] object-cover rounded-2xl bg-surface mt-8" />
                    <RichText text={blog.content} className="text-lg leading-relaxed mt-8" />
                    {blog.tags.length > 0 && <p className="text-muted border-t border-line mt-10 pt-5">Etiketler: {blog.tags.join(', ')}</p>}
                </div>
            </article>
        </>
    )
}
