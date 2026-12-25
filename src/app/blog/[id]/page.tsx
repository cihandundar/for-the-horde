import Breadcrumb from '@/components/breadcrumb/Breadcrumb'
import React from 'react'
import { notFound } from 'next/navigation'
import { CiUser } from 'react-icons/ci'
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
            <Breadcrumb title={blog.title} />
            <article className="py-[75px] bg-white px-4">
                <div className="max-w-screen-md mx-auto flex flex-col gap-6">
                    <img src={blog.imageUrl} alt={blog.title} className="w-full max-h-[400px] object-cover rounded-lg" />
                    <div className="flex items-center gap-2 text-gray-600">
                        <CiUser />
                        <span>{blog.author}</span>
                    </div>
                    <p className="text-lg whitespace-pre-line">{blog.content}</p>
                    <div className="flex flex-wrap gap-2">
                        {blog.tags.map((tag) => (
                            <span key={tag} className="bg-gray-200 rounded-lg px-3 py-2 text-sm">{tag}</span>
                        ))}
                    </div>
                </div>
            </article>
        </>
    )
}
