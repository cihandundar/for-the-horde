import Link from 'next/link'
import { redirect } from 'next/navigation'
import React from 'react'
import { PageHeader, Table } from '@/components/admin/ui'
import { getAdmin } from '@/lib/admin'
import { formatDate } from '@/lib/admin-list'
import { formatPrice } from '@/lib/format'
import { orderStatusClass } from '@/lib/order-status'
import prismadb from '@/lib/prismadb'

const LOW_STOCK = 5

export default async function AdminDashboard() {
    if (!(await getAdmin())) redirect('/')

    const [products, users, unread, sales, toShip, recentOrders, lowStock] = await Promise.all([
        prismadb.products.count(),
        prismadb.user.count(),
        prismadb.contactMessage.count({ where: { read: false } }),
        prismadb.order.aggregate({ where: { status: { not: 'cancelled' } }, _sum: { total: true }, _count: true }),
        prismadb.order.count({ where: { status: 'processing' } }),
        prismadb.order.findMany({ orderBy: { date: 'desc' }, take: 5 }),
        prismadb.products.findMany({
            where: { stock: { lte: LOW_STOCK } },
            orderBy: { stock: 'asc' },
            take: 10,
            select: { id: true, name: true, stock: true },
        }),
    ])

    const cards = [
        { label: 'Sales (without cancelled)', value: formatPrice(sales._sum.total), href: '/admin/orders' },
        { label: 'Orders (without cancelled)', value: sales._count, href: '/admin/orders' },
        { label: 'Orders to ship', value: toShip, href: '/admin/orders' },
        { label: 'Unread messages', value: unread, href: '/admin/messages' },
        { label: 'Products', value: products, href: '/admin/products' },
        { label: 'Users', value: users, href: '/admin/users' },
    ]

    return (
        <>
            <PageHeader title="Dashboard" />
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                {cards.map((card) => (
                    <Link key={card.label} href={card.href} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-5">
                        <div className="text-sm text-gray-500">{card.label}</div>
                        <div className="text-2xl font-bold">{card.value}</div>
                    </Link>
                ))}
            </div>

            <div className="grid xl:grid-cols-2 gap-8">
                <section>
                    <h2 className="text-xl font-bold mb-3">Recent orders</h2>
                    <Table columns={['Order', 'Date', 'Total', 'Status']} empty={recentOrders.length === 0}>
                        {recentOrders.map((order) => (
                            <tr key={order.id}>
                                <td>{order.id.slice(-8).toUpperCase()}</td>
                                <td>{formatDate(order.date)}</td>
                                <td>{formatPrice(order.total)}</td>
                                <td><span className={`px-2 py-1 rounded-full text-xs ${orderStatusClass(order.status)}`}>{order.status}</span></td>
                            </tr>
                        ))}
                    </Table>
                </section>
                <section>
                    <h2 className="text-xl font-bold mb-3">Low stock ({LOW_STOCK} or fewer)</h2>
                    <Table columns={['Product', 'Stock']} empty={lowStock.length === 0}>
                        {lowStock.map((product) => (
                            <tr key={product.id}>
                                <td><Link href={`/admin/products/${product.id}`} className="text-blue-600 hover:underline">{product.name}</Link></td>
                                <td>{product.stock}</td>
                            </tr>
                        ))}
                    </Table>
                </section>
            </div>
        </>
    )
}
