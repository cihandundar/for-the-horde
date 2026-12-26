import { notFound, redirect } from 'next/navigation'
import React from 'react'
import ResourceForm from '@/components/admin/ResourceForm'
import { PageHeader } from '@/components/admin/ui'
import { getAdmin } from '@/lib/admin'
import { isObjectId } from '@/lib/api'
import prismadb from '@/lib/prismadb'
import { categoryFields } from '../../fields'

export default async function EditCategoriesPage({ params }: { params: Promise<{ id: string }> }) {
    if (!(await getAdmin())) redirect('/')

    const { id } = await params
    const record = isObjectId(id) ? await prismadb.categories.findUnique({ where: { id } }) : null
    if (!record) notFound()

    return (
        <>
            <PageHeader title="Kategoriyi düzenle" back={{ href: '/admin/categories', label: 'Kategoriler' }} />
            <ResourceForm resource="categories" id={id} fields={categoryFields} initial={{ ...record }} />
        </>
    )
}
