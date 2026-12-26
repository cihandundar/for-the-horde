import Link from 'next/link'
import { redirect } from 'next/navigation'
import React from 'react'
import { FiAward, FiBox, FiEdit3, FiImage, FiMail, FiPercent, FiShoppingCart, FiTag, FiTrendingUp, FiTruck } from 'react-icons/fi'
import SalesChart, { type DaySales } from '@/components/admin/SalesChart'
import { Card, LOW_STOCK, PageHeader, StatusBadge, StockBadge, Table } from '@/components/admin/ui'
import { getAdmin } from '@/lib/admin'
import { formatDate, TIME_ZONE } from '@/lib/admin-list'
import { formatPrice } from '@/lib/format'
import prismadb from '@/lib/prismadb'

interface Item {
    name: string
    quantity: number
    amount: number
}

const DAYS = 30
const DAY_MS = 24 * 60 * 60 * 1000

const dayLabel = (date: Date) => date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', timeZone: TIME_ZONE })

function Change({ current, previous }: { current: number; previous: number }) {
    if (previous === 0) return <>Önceki 30 günde satış yok</>
    const percent = Math.round(((current - previous) / previous) * 100)
    return <><b className={percent < 0 ? 'text-bad' : 'text-good'}>{percent < 0 ? '−' : '+'}%{Math.abs(percent)}</b> önceki 30 güne göre</>
}

export default async function AdminDashboard() {
    const admin = await getAdmin()
    if (!admin) redirect('/')

    const now = Date.now()
    const periodStart = now - DAYS * DAY_MS
    const [orders, toShip, unread, users, recentOrders, lowStock] = await Promise.all([
        prismadb.order.findMany({
            where: { status: { not: 'cancelled' }, date: { gte: new Date(now - 2 * DAYS * DAY_MS) } },
            select: { date: true, total: true, items: true },
        }),
        prismadb.order.count({ where: { status: 'processing' } }),
        prismadb.contactMessage.count({ where: { read: false } }),
        prismadb.user.count(),
        prismadb.order.findMany({ orderBy: { date: 'desc' }, take: 6 }),
        prismadb.products.findMany({
            where: { stock: { lte: LOW_STOCK } },
            orderBy: { stock: 'asc' },
            take: 6,
            select: { id: true, name: true, stock: true },
        }),
    ])

    const current = orders.filter((order) => order.date.getTime() > periodStart)
    const previous = orders.filter((order) => order.date.getTime() <= periodStart)
    const sum = (list: typeof orders) => list.reduce((total, order) => total + order.total, 0)

    const days = new Map<string, DaySales>()
    for (let i = DAYS - 1; i >= 0; i--) {
        const label = dayLabel(new Date(now - i * DAY_MS))
        days.set(label, { label, total: 0, orders: 0 })
    }
    for (const order of current) {
        const day = days.get(dayLabel(order.date))
        if (day) {
            day.total += order.total
            day.orders++
        }
    }

    // Best sellers, by the product names saved in the orders.
    const sold = new Map<string, { quantity: number; amount: number }>()
    for (const order of current) {
        for (const item of Array.isArray(order.items) ? (order.items as unknown as Item[]) : []) {
            const entry = sold.get(item.name) ?? { quantity: 0, amount: 0 }
            sold.set(item.name, { quantity: entry.quantity + item.quantity, amount: entry.amount + item.amount })
        }
    }
    const best = [...sold].sort((a, b) => b[1].amount - a[1].amount).slice(0, 5)

    const cards = [
        { icon: FiTrendingUp, label: 'Satış, son 30 gün', value: formatPrice(sum(current)), note: <Change current={sum(current)} previous={sum(previous)} />, href: '/admin/orders' },
        { icon: FiShoppingCart, label: 'Sipariş, son 30 gün', value: current.length, note: `Ortalama ${formatPrice(current.length ? sum(current) / current.length : 0)}`, href: '/admin/orders' },
        { icon: FiTruck, label: 'Kargo bekleyen', value: toShip, note: toShip ? 'Siparişleri hazırla' : 'Bekleyen sipariş yok', href: '/admin/orders?status=processing' },
        { icon: FiMail, label: 'Okunmamış mesaj', value: unread, note: `${users} kayıtlı kullanıcı`, href: '/admin/messages?filter=unread' },
    ]
    const actions = [
        { icon: FiBox, label: 'Yeni ürün', href: '/admin/products/new' },
        { icon: FiEdit3, label: 'Yeni blog yazısı', href: '/admin/blogs/new' },
        { icon: FiTag, label: 'Yeni kategori', href: '/admin/categories/new' },
        { icon: FiAward, label: 'Yeni marka', href: '/admin/brands/new' },
        { icon: FiImage, label: 'Bannerları düzenle', href: '/admin/content' },
        { icon: FiPercent, label: 'Kargo ve kuponlar', href: '/admin/settings' },
    ]

    return (
        <>
            <PageHeader title={admin.name ? `Merhaba, ${admin.name}` : 'Genel bakış'} />
            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
                {cards.map(({ icon: Icon, ...card }) => (
                    <Link key={card.label} href={card.href} className="panel p-5 hover:border-primary transition-colors">
                        <div className="flex items-center justify-between gap-3 text-sm text-muted">
                            {card.label}
                            <span aria-hidden className="grid place-items-center w-9 h-9 rounded-lg bg-primary/15 text-primary text-lg"><Icon /></span>
                        </div>
                        <div className="text-[1.75rem] leading-tight font-bold mt-2">{card.value}</div>
                        <div className="text-xs text-muted mt-1.5">{card.note}</div>
                    </Link>
                ))}
            </div>

            <div className="grid xl:grid-cols-[minmax(0,1fr)_20rem] gap-5 mb-5">
                <Card title="Günlük satış" text="Son 30 gün, iptal edilen siparişler hariç">
                    <div className="pt-3"><SalesChart days={[...days.values()]} /></div>
                </Card>
                <Card title="Hızlı işlemler">
                    <ul className="grid sm:grid-cols-2 xl:grid-cols-1 gap-2">
                        {actions.map(({ icon: Icon, label, href }) => (
                            <li key={href}><Link href={href} className="flex items-center gap-3 px-3.5 min-h-11 rounded-lg border border-line font-semibold text-sm hover:bg-surface hover:border-line-strong"><Icon aria-hidden className="text-lg text-primary" /> {label}</Link></li>
                        ))}
                    </ul>
                </Card>
            </div>

            <div className="grid xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-5 items-start">
                <Card title="Son siparişler" action={{ href: '/admin/orders', label: 'Tümünü gör' }} flush>
                    <Table bare columns={['Sipariş', 'Tarih', 'Durum', 'Tutar']} empty={recentOrders.length === 0} emptyText="Henüz sipariş yok.">
                        {recentOrders.map((order) => (
                            <tr key={order.id}>
                                <td><Link href={`/admin/orders?${new URLSearchParams({ q: order.id })}`} className="font-semibold hover:underline">{order.id.slice(-8).toUpperCase()}</Link></td>
                                <td className="whitespace-nowrap text-muted">{formatDate(order.date)}</td>
                                <td><StatusBadge status={order.status} /></td>
                                <td className="tabular-nums font-semibold">{formatPrice(order.total)}</td>
                            </tr>
                        ))}
                    </Table>
                </Card>
                <div className="grid gap-5 min-w-0">
                    <Card title="En çok satanlar" text="Son 30 gün" flush>
                        <Table bare columns={['Ürün', 'Adet', 'Satış']} empty={best.length === 0} emptyText="Son 30 günde satış yok.">
                            {best.map(([name, item]) => (
                                <tr key={name}>
                                    <td className="font-semibold">{name}</td>
                                    <td className="tabular-nums text-muted">{item.quantity}</td>
                                    <td className="tabular-nums whitespace-nowrap">{formatPrice(item.amount)}</td>
                                </tr>
                            ))}
                        </Table>
                    </Card>
                    <Card title="Azalan stok" action={{ href: '/admin/products?stock=low', label: 'Tümünü gör' }} flush>
                        <Table bare columns={['Ürün', 'Stok']} empty={lowStock.length === 0} emptyText="Tüm ürünlerde yeterli stok var.">
                            {lowStock.map((product) => (
                                <tr key={product.id}>
                                    <td><Link href={`/admin/products/${product.id}`} className="font-semibold hover:underline">{product.name}</Link></td>
                                    <td><StockBadge stock={product.stock} /></td>
                                </tr>
                            ))}
                        </Table>
                    </Card>
                </div>
            </div>
        </>
    )
}
