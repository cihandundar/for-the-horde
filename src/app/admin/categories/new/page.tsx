import { redirect } from 'next/navigation'
import React from 'react'
import ResourceForm from '@/components/admin/ResourceForm'
import { PageHeader } from '@/components/admin/ui'
import { getAdmin } from '@/lib/admin'
import { categoryFields } from '../../fields'

export default async function NewCategoriesPage() {
    if (!(await getAdmin())) redirect('/')

    return (
        <>
            <PageHeader title="Yeni kategori" back={{ href: '/admin/categories', label: 'Kategoriler' }} />
            <ResourceForm resource="categories" fields={categoryFields} />
        </>
    )
}
