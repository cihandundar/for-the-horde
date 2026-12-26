"use client"
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { signOut } from 'next-auth/react'
import React, { useEffect, useState } from 'react'
import type { IconType } from 'react-icons'
import { FiBox, FiEdit3, FiExternalLink, FiFileText, FiGrid, FiLogOut, FiMail, FiMenu, FiSettings, FiShoppingCart, FiTag, FiUsers, FiAward, FiX } from 'react-icons/fi'

const GROUPS: { title?: string; links: [label: string, href: string, icon: IconType][] }[] = [
    { links: [['Genel bakış', '/admin', FiGrid]] },
    {
        title: 'Satış',
        links: [['Siparişler', '/admin/orders', FiShoppingCart], ['Kullanıcılar', '/admin/users', FiUsers], ['Mesajlar', '/admin/messages', FiMail]],
    },
    {
        title: 'Katalog',
        links: [['Ürünler', '/admin/products', FiBox], ['Kategoriler', '/admin/categories', FiTag], ['Markalar', '/admin/brands', FiAward]],
    },
    {
        title: 'Site',
        links: [['Blog', '/admin/blogs', FiEdit3], ['Site içeriği', '/admin/content', FiFileText], ['Ayarlar', '/admin/settings', FiSettings]],
    },
]

export default function AdminShell({ email, counts, children }: {
    email: string
    /** Numbers shown next to a menu link, by address. */
    counts: Record<string, number>
    children: React.ReactNode
}) {
    const pathname = usePathname()
    const router = useRouter()
    const [open, setOpen] = useState(false)

    useEffect(() => setOpen(false), [pathname])

    const logout = async () => {
        await signOut({ redirect: false })
        router.push('/')
    }

    return (
        <div className="min-h-screen bg-surface lg:grid lg:grid-cols-[248px_1fr]">
            {open && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}
            <aside className={`bg-ink text-white z-40 w-[248px] h-dvh overflow-y-auto flex flex-col fixed lg:sticky top-0 left-0 ${open ? '' : 'max-lg:hidden'}`}>
                <div className="flex items-center justify-between h-16 px-5 border-b border-white/10 shrink-0">
                    <Link href="/admin" className="flex items-center gap-2.5">
                        <Image src="/images/logo-gold.png" alt="" width={36} height={36} />
                        <span className="heading text-lg text-gold">Warcraft</span>
                    </Link>
                    <button className="lg:hidden grid place-items-center w-11 h-11 -mr-3 text-xl" aria-label="Menüyü kapat" onClick={() => setOpen(false)}><FiX aria-hidden /></button>
                </div>
                <nav aria-label="Yönetim menüsü" className="p-3 flex flex-col gap-5">
                    {GROUPS.map((group, index) => (
                        <div key={index}>
                            {group.title && <div className="px-3 mb-1.5 text-sm text-white/60">{group.title}</div>}
                            {group.links.map(([label, href, Icon]) => {
                                const active = href === '/admin' ? pathname === href : pathname.startsWith(href)
                                return (
                                    <Link
                                        key={href}
                                        href={href}
                                        aria-current={active ? 'page' : undefined}
                                        className={`flex items-center gap-3 px-3 min-h-10 rounded-lg ${active ? 'bg-ink-soft text-gold font-medium' : 'text-white/85 hover:bg-ink-soft hover:text-white'}`}
                                    >
                                        <Icon aria-hidden className="text-lg shrink-0" />
                                        {label}
                                        {counts[href] > 0 && (
                                            <span className="ml-auto min-w-6 px-1.5 rounded-full bg-gold text-ink text-xs font-bold leading-5 text-center tabular-nums">{counts[href]}</span>
                                        )}
                                    </Link>
                                )
                            })}
                        </div>
                    ))}
                </nav>
            </aside>

            <div className="min-w-0">
                <header className="sticky top-0 z-20 h-16 bg-white border-b border-line flex items-center gap-2 px-4 md:px-8">
                    <button className="lg:hidden grid place-items-center w-11 h-11 -ml-2 rounded-lg text-xl hover:bg-surface" aria-label="Menüyü aç" aria-expanded={open} onClick={() => setOpen(true)}><FiMenu aria-hidden /></button>
                    <Link href="/home" className="inline-flex items-center gap-2 font-medium px-2 min-h-11 hover:text-brand"><FiExternalLink aria-hidden /> Mağazayı gör</Link>
                    <span className="ml-auto text-sm text-muted truncate max-sm:hidden">{email}</span>
                    <button onClick={logout} className="max-sm:ml-auto inline-flex items-center gap-2 px-3 min-h-11 rounded-lg font-medium hover:bg-surface whitespace-nowrap"><FiLogOut aria-hidden /> Çıkış yap</button>
                </header>
                <main className="p-4 md:p-8 max-w-[1440px]">{children}</main>
            </div>
        </div>
    )
}
