"use client"
import { usePathname } from 'next/navigation'
import React from 'react'

/** Hides the store header and footer inside the admin panel, which has its own navigation. */
export default function StoreOnly({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    return pathname === '/admin' || pathname.startsWith('/admin/') ? null : <>{children}</>
}
