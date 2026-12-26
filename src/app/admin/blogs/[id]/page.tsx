import { notFound, redirect } from 'next/navigation'
import React from 'react'
import ResourceForm from '@/components/admin/ResourceForm'
import { PageHeader } from '@/components/admin/ui'
import { getAdmin } from '@/lib/admin'
import { isObjectId } from '@/lib/api'
import prismadb from '@/lib/prismadb'
import { blogFields } from '../../fields'

export default async function EditBlogsPage({ params }: { params: Promise<{ id: string }> }) {
    if (!(await getAdmin())) redirect('/')

    const { id } = await params
    const record = isObjectId(id) ? await prismadb.blogs.findUnique({ where: { id } }) : null
    if (!record) notFound()

    return (
        <>
            <PageHeader title="Blog yazısını düzenle" back={{ href: '/admin/blogs', label: 'Blog yazıları' }} />
            <ResourceForm resource="blogs" id={id} fields={blogFields} initial={{ ...record }} />
        </>
    )
}
