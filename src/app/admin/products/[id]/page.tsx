import { notFound, redirect } from 'next/navigation'
import React from 'react'
import ResourceForm from '@/components/admin/ResourceForm'
import { PageHeader } from '@/components/admin/ui'
import { getAdmin } from '@/lib/admin'
import { getProduct } from '@/lib/products'
import { productFields } from '../../fields'

export default async function EditProductsPage({ params }: { params: Promise<{ id: string }> }) {
    if (!(await getAdmin())) redirect('/')

    const { id } = await params
    const record = await getProduct(id)
    if (!record) notFound()

    return (
        <>
            <PageHeader title="Ürünü düzenle" back={{ href: '/admin/products', label: 'Ürünler' }} />
            <ResourceForm resource="products" id={id} fields={await productFields(record)} initial={{ ...record }} />
        </>
    )
}
