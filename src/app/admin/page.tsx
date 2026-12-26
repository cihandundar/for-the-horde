import Link from 'next/link'
import { redirect } from 'next/navigation'
import React from 'react'
import SalesChart, { type DaySales } from '@/components/admin/SalesChart'
import { LOW_STOCK, PageHeader, StatusBadge, StockBadge, Table } from '@/components/admin/ui'
import { getAdmin } from '@/lib/admin'
import { formatDate, TIME_ZONE } from '@/lib/admin-list'
import { formatPrice } from '@/lib/format'
import prismadb from '@/lib/prismadb'

const DAYS = 30
const DAY_MS = 24 * 60 * 60 * 1000

const dayLabel = (date: Date) => date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', timeZone: TIME_ZONE })

function Change({ current, previous }: { current: number; previous: number }) {
    if (previous === 0) return <>Önceki 30 günde satış yok</>
    const percent = Math.round(((current - previous) / previous) * 100)
    return <><b className={percent < 0 ? 'text-red-700' : 'text-green-700'}>{percent < 0 ? '−' : '+'}%{Math.abs(percent)}</b> önceki 30 güne göre</>
}

export default async function AdminDashboard() {
    if (!(await getAdmin())) redirect('/')

    const now = Date.now()
    const periodStart = now - DAYS * DAY_MS
    const [orders, toShip, unread, users, recentOrders, lowStock] = await Promise.all([
        prismadb.order.findMany({
            where: { status: { not: 'cancelled' }, date: { gte: new Date(now - 2 * DAYS * DAY_MS) } },
            select: { date: true, total: true },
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

    const cards = [
        { label: 'Satış, son 30 gün', value: formatPrice(sum(current)), note: <Change current={sum(current)} previous={sum(previous)} />, href: '/admin/orders' },
        { label: 'Sipariş, son 30 gün', value: current.length, note: `Ortalama ${formatPrice(current.length ? sum(current) / current.length : 0)}`, href: '/admin/orders' },
        { label: 'Kargo bekleyen', value: toShip, note: toShip ? 'Siparişleri hazırla' : 'Bekleyen sipariş yok', href: '/admin/orders?status=processing' },
        { label: 'Okunmamış mesaj', value: unread, note: `${users} kayıtlı kullanıcı`, href: '/admin/messages' },
    ]
    const heading = (title: string, href: string) => (
        <div className="flex items-baseline justify-between gap-4 mb-3">
            <h2 className="text-lg font-semibold">{title}</h2>
            <Link href={href} className="text-brand font-medium hover:underline">Tümünü gör</Link>
        </div>
    )

    return (
        <>
            <PageHeader title="Genel bakış" />
            <div className="panel grid sm:grid-cols-2 xl:grid-cols-4 mb-6 overflow-hidden bg-line gap-px">
                {cards.map((card) => (
                    <Link key={card.label} href={card.href} className="p-5 bg-white hover:bg-surface">
                        <div className="text-muted">{card.label}</div>
                        <div className="text-3xl font-semibold mt-1">{card.value}</div>
                        <div className="text-sm text-muted mt-1">{card.note}</div>
                    </Link>
                ))}
            </div>

            <section className="panel p-5 md:p-6 mb-8">
                <h2 className="text-lg font-semibold">Günlük satış</h2>
                <p className="text-sm text-muted mb-6">Son 30 gün, iptal edilen siparişler hariç</p>
                <SalesChart days={[...days.values()]} />
            </section>

            <div className="grid xl:grid-cols-[1.6fr_1fr] gap-8">
                <section className="min-w-0">
                    {heading('Son siparişler', '/admin/orders')}
                    <Table columns={['Sipariş', 'Tarih', 'Durum', 'Tutar']} empty={recentOrders.length === 0} emptyText="Henüz sipariş yok.">
                        {recentOrders.map((order) => (
                            <tr key={order.id}>
                                <td className="font-medium">{order.id.slice(-8).toUpperCase()}</td>
                                <td className="whitespace-nowrap text-muted">{formatDate(order.date)}</td>
                                <td><StatusBadge status={order.status} /></td>
                                <td className="tabular-nums font-medium">{formatPrice(order.total)}</td>
                            </tr>
                        ))}
                    </Table>
                </section>
                <section className="min-w-0">
                    {heading('Azalan stok', '/admin/products?stock=low')}
                    <Table columns={['Ürün', 'Stok']} empty={lowStock.length === 0} emptyText="Tüm ürünlerde yeterli stok var.">
                        {lowStock.map((product) => (
                            <tr key={product.id}>
                                <td><Link href={`/admin/products/${product.id}`} className="font-medium hover:underline">{product.name}</Link></td>
                                <td><StockBadge stock={product.stock} /></td>
                            </tr>
                        ))}
                    </Table>
                </section>
            </div>
        </>
    )
}
