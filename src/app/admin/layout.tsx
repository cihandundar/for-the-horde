import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import React from 'react'
import AdminNav from '@/components/admin/AdminNav'
import { getAdmin } from '@/lib/admin'

export const metadata: Metadata = { title: 'Admin | Warcraft', robots: { index: false } }

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    const admin = await getAdmin()
    if (!admin) redirect('/')

    return (
        <div className="flex flex-col md:flex-row min-h-screen bg-gray-100">
            <AdminNav email={admin.email} />
            <main className="flex-1 min-w-0 p-4 md:p-8">{children}</main>
        </div>
    )
}
