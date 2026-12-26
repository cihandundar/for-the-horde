"use client"
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { signOut } from 'next-auth/react'
import React, { createContext, useContext, useEffect, useState } from 'react'
import type { IconType } from 'react-icons'
import { FiAward, FiBox, FiEdit3, FiExternalLink, FiFileText, FiGrid, FiLogOut, FiMail, FiMenu, FiSettings, FiShoppingCart, FiTag, FiUsers, FiX } from 'react-icons/fi'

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
        title: 'İçerik',
        links: [['Blog yazıları', '/admin/blogs', FiEdit3], ['Site içeriği', '/admin/content', FiFileText], ['Ayarlar', '/admin/settings', FiSettings]],
    },
]

const OpenMenu = createContext<() => void>(() => {})

/** Opens the side menu on small screens. Lives in the header of each page. */
export function MenuButton() {
    return <button className="lg:hidden grid place-items-center w-11 h-11 -ml-2 rounded-lg text-xl hover:bg-surface" aria-label="Menüyü aç" onClick={useContext(OpenMenu)}><FiMenu aria-hidden /></button>
}

export default function AdminShell({ email, name, counts, alerts, children }: {
    email: string
    name: string
    /** The number of records shown next to a menu link, by address. */
    counts: Record<string, number>
    /** Like counts, for records that wait for the admin. */
    alerts: Record<string, number>
    children: React.ReactNode
}) {
    const pathname = usePathname()
    const router = useRouter()
    const [open, setOpen] = useState(false)

    useEffect(() => setOpen(false), [pathname])

    useEffect(() => {
        if (!open) return
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
        document.addEventListener('keydown', onKey)
        document.documentElement.style.overflow = 'hidden'
        return () => {
            document.removeEventListener('keydown', onKey)
            document.documentElement.style.overflow = ''
        }
    }, [open])

    const logout = async () => {
        await signOut({ redirect: false })
        router.push('/')
    }

    const item = 'flex items-center gap-3 w-full px-3 min-h-10 rounded-lg text-[0.90625rem]'

    return (
        <div className="admin min-h-screen lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
            <div aria-hidden className={`fixed inset-0 z-30 bg-black/60 lg:hidden transition-opacity duration-300 ${open ? '' : 'opacity-0 pointer-events-none'}`} onClick={() => setOpen(false)} />
            <aside className={`bg-side border-r border-line z-40 w-[256px] h-dvh overflow-y-auto flex flex-col fixed lg:sticky top-0 left-0 transition-[translate,visibility] duration-300 ease-out ${open ? 'shadow-2xl' : 'max-lg:-translate-x-full max-lg:invisible'}`}>
                <div className="flex items-center justify-between px-5 pt-5 pb-3 shrink-0">
                    <Link href="/admin" className="flex items-center gap-3">
                        <Image src="/images/logo-gold.png" alt="" width={38} height={38} />
                        <span>
                            <span className="wordmark block text-base text-primary">Warcraft</span>
                            <span className="block text-xs text-muted mt-0.5">Yönetim paneli</span>
                        </span>
                    </Link>
                    <button className="lg:hidden grid place-items-center w-11 h-11 -mr-3 text-xl" aria-label="Menüyü kapat" onClick={() => setOpen(false)}><FiX aria-hidden /></button>
                </div>
                <nav aria-label="Yönetim menüsü" className="px-3 pb-4 flex flex-col gap-4">
                    {GROUPS.map((group, index) => (
                        <div key={index}>
                            {group.title && <div className="px-3 mb-1 text-xs font-semibold text-muted">{group.title}</div>}
                            {group.links.map(([label, href, Icon]) => {
                                const active = href === '/admin' ? pathname === href : pathname.startsWith(href)
                                return (
                                    <Link
                                        key={href}
                                        href={href}
                                        aria-current={active ? 'page' : undefined}
                                        className={`${item} ${active ? 'bg-primary/15 text-ink font-semibold' : 'text-ink-soft hover:bg-surface hover:text-ink'}`}
                                    >
                                        <Icon aria-hidden className={`text-lg shrink-0 ${active ? 'text-primary' : 'text-muted'}`} />
                                        {label}
                                        {alerts[href] > 0
                                            ? <span className="ml-auto min-w-6 px-1.5 rounded-full bg-primary text-on-primary text-xs font-bold leading-5 text-center tabular-nums">{alerts[href]}</span>
                                            : counts[href] !== undefined && <span className="ml-auto text-xs text-muted tabular-nums">{counts[href]}</span>}
                                    </Link>
                                )
                            })}
                        </div>
                    ))}
                </nav>
                <div className="mt-auto p-3 border-t border-line shrink-0">
                    <div className="flex items-center gap-3 px-3 py-2">
                        <span aria-hidden className="grid place-items-center w-9 h-9 shrink-0 rounded-full bg-surface text-primary font-bold">{(name || email).charAt(0).toLocaleUpperCase('tr')}</span>
                        <span className="min-w-0 text-sm leading-tight">
                            <span className="block font-semibold truncate">{name || 'Yönetici'}</span>
                            <span className="block text-xs text-muted truncate">{email}</span>
                        </span>
                    </div>
                    <Link href="/home" className={`${item} text-ink-soft hover:bg-surface`}><FiExternalLink aria-hidden className="text-lg text-muted" /> Mağazayı gör</Link>
                    <button onClick={logout} className={`${item} text-ink-soft hover:bg-surface`}><FiLogOut aria-hidden className="text-lg text-muted" /> Çıkış yap</button>
                </div>
            </aside>

            <OpenMenu value={() => setOpen(true)}>
                <main className="min-w-0 px-4 md:px-8 pb-16 [&>*]:max-w-[1320px] [&>header]:max-w-none">{children}</main>
            </OpenMenu>
        </div>
    )
}
