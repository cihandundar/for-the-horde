"use client"
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'
import LogoutButton from '@/components/logout/LogoutButton'

const LINKS = [
    ['Dashboard', '/admin'],
    ['Products', '/admin/products'],
    ['Categories', '/admin/categories'],
    ['Brands', '/admin/brands'],
    ['Blog', '/admin/blogs'],
    ['Orders', '/admin/orders'],
    ['Messages', '/admin/messages'],
    ['Users', '/admin/users'],
    ['Site content', '/admin/content'],
    ['Settings', '/admin/settings'],
]

export default function AdminNav({ email }: { email: string }) {
    const pathname = usePathname()

    return (
        <aside className="bg-gray-900 text-white md:w-60 md:min-h-screen shrink-0 p-4 flex flex-col gap-4">
            <Link href="/admin" className="text-2xl font-bold px-3">Warcraft Admin</Link>
            <nav className="flex md:flex-col flex-wrap gap-1">
                {LINKS.map(([label, href]) => {
                    const active = href === '/admin' ? pathname === href : pathname.startsWith(href)
                    return (
                        <Link
                            key={href}
                            href={href}
                            aria-current={active ? 'page' : undefined}
                            className={`px-3 py-2 rounded-lg ${active ? 'bg-blue-600' : 'hover:bg-gray-800'}`}
                        >
                            {label}
                        </Link>
                    )
                })}
            </nav>
            <div className="md:mt-auto flex flex-col gap-2 text-sm">
                <Link href="/home" className="px-3 hover:underline">View store</Link>
                <span className="px-3 text-gray-400 break-all">{email}</span>
                <LogoutButton />
            </div>
        </aside>
    )
}
