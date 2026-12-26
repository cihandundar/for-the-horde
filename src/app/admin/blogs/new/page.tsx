import { redirect } from 'next/navigation'
import React from 'react'
import ResourceForm from '@/components/admin/ResourceForm'
import { PageHeader } from '@/components/admin/ui'
import { getAdmin } from '@/lib/admin'
import { blogFields } from '../../fields'

export default async function NewBlogsPage() {
    if (!(await getAdmin())) redirect('/')

    return (
        <>
            <PageHeader title="Yeni blog yazısı" back={{ href: '/admin/blogs', label: 'Blog yazıları' }} />
            <ResourceForm resource="blogs" fields={blogFields} />
        </>
    )
}
