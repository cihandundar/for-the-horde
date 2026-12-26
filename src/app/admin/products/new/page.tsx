import { redirect } from 'next/navigation'
import React from 'react'
import ResourceForm from '@/components/admin/ResourceForm'
import { PageHeader } from '@/components/admin/ui'
import { getAdmin } from '@/lib/admin'
import { productFields } from '../../fields'

export default async function NewProductsPage() {
    if (!(await getAdmin())) redirect('/')

    return (
        <>
            <PageHeader title="Yeni ürün" back={{ href: '/admin/products', label: 'Ürünler' }} />
            <ResourceForm resource="products" fields={await productFields()} />
        </>
    )
}
