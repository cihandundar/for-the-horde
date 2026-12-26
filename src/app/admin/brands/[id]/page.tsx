import { notFound, redirect } from 'next/navigation'
import React from 'react'
import ResourceForm from '@/components/admin/ResourceForm'
import { PageHeader } from '@/components/admin/ui'
import { getAdmin } from '@/lib/admin'
import { isObjectId } from '@/lib/api'
import prismadb from '@/lib/prismadb'
import { brandFields } from '../../fields'

export default async function EditBrandsPage({ params }: { params: Promise<{ id: string }> }) {
    if (!(await getAdmin())) redirect('/')

    const { id } = await params
    const record = isObjectId(id) ? await prismadb.brands.findUnique({ where: { id } }) : null
    if (!record) notFound()

    return (
        <>
            <PageHeader title="Markayı düzenle" back={{ href: '/admin/brands', label: 'Markalar' }} />
            <ResourceForm resource="brands" id={id} fields={brandFields} initial={{ ...record }} />
        </>
    )
}
