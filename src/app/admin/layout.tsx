import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import React from 'react'
import AdminShell from '@/components/admin/AdminShell'
import { getAdmin } from '@/lib/admin'
import prismadb from '@/lib/prismadb'

export const metadata: Metadata = { title: 'Yönetim | Warcraft', robots: { index: false } }

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    const admin = await getAdmin()
    if (!admin) redirect('/')

    const [toShip, unread, users, products, categories, brands, blogs] = await Promise.all([
        prismadb.order.count({ where: { status: 'processing' } }),
        prismadb.contactMessage.count({ where: { read: false } }),
        prismadb.user.count(),
        prismadb.products.count(),
        prismadb.categories.count(),
        prismadb.brands.count(),
        prismadb.blogs.count(),
    ])

    return (
        <AdminShell
            email={admin.email}
            name={admin.name ?? ''}
            alerts={{ '/admin/orders': toShip, '/admin/messages': unread }}
            counts={{ '/admin/users': users, '/admin/products': products, '/admin/categories': categories, '/admin/brands': brands, '/admin/blogs': blogs }}
        >
            {children}
        </AdminShell>
    )
}
