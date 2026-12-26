"use client"
import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchBlogs } from '@/redux/features/blogSlice'
import { AppDispatch, RootState } from '@/redux/store'
import BlogCard from './BlogCard'

export default function BlogGrid({ limit }: { limit?: number }) {
    const dispatch = useDispatch<AppDispatch>()
    const { blogs, loading, error } = useSelector((state: RootState) => state.blogs)

    useEffect(() => {
        dispatch(fetchBlogs())
    }, [dispatch])

    if (loading) return <div className="flex justify-center py-10"><span className="loader" role="status" aria-label="Yazılar yükleniyor" /></div>
    if (error) return <p className="panel p-8 text-center">Yazılar yüklenemedi. Lütfen birazdan tekrar deneyin.</p>
    if (blogs.length === 0) return <p className="panel p-8 text-center text-muted">Henüz yazı yok.</p>

    return (
        <div className={`grid sm:grid-cols-2 gap-x-6 gap-y-10 ${limit ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
            {blogs.slice(0, limit).map((blog) => <BlogCard key={blog.id} blog={blog} />)}
        </div>
    )
}
