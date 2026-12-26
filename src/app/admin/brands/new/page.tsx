import { redirect } from 'next/navigation'
import React from 'react'
import ResourceForm from '@/components/admin/ResourceForm'
import { PageHeader } from '@/components/admin/ui'
import { getAdmin } from '@/lib/admin'
import { brandFields } from '../../fields'

export default async function NewBrandsPage() {
    if (!(await getAdmin())) redirect('/')

    return (
        <>
            <PageHeader title="Yeni marka" backHref="/admin/brands" />
            <ResourceForm resource="brands" fields={brandFields} />
        </>
    )
}
