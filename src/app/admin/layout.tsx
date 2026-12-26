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

    const [orders, messages] = await Promise.all([
        prismadb.order.count({ where: { status: 'processing' } }),
        prismadb.contactMessage.count({ where: { read: false } }),
    ])

    return <AdminShell email={admin.email} counts={{ '/admin/orders': orders, '/admin/messages': messages }}>{children}</AdminShell>
}
