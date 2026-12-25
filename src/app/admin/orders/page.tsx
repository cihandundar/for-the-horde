import { redirect } from 'next/navigation'
import React from 'react'
import { SelectField } from '@/components/admin/RowActions'
import { PageHeader, Pager } from '@/components/admin/ui'
import { getAdmin } from '@/lib/admin'
import { formatDate, pageCount, readListParams, type SearchParams } from '@/lib/admin-list'
import { formatPrice } from '@/lib/format'
import { ORDER_STATUSES } from '@/lib/order-status'
import prismadb from '@/lib/prismadb'

interface Item {
    name: string
    quantity: number
    amount: number
}

export default async function AdminOrdersPage({ searchParams }: { searchParams: SearchParams }) {
    if (!(await getAdmin())) redirect('/')

    const { page, paging } = await readListParams(searchParams)
    const [orders, total] = await Promise.all([
        prismadb.order.findMany({ orderBy: { date: 'desc' }, ...paging }),
        prismadb.order.count(),
    ])
    const users = await prismadb.user.findMany({
        where: { id: { in: orders.map((order) => order.userId) } },
        select: { id: true, email: true },
    })
    const emails = new Map(users.map((user) => [user.id, user.email]))

    return (
        <>
            <PageHeader title="Orders" />
            <p className="mb-4 text-sm text-gray-600">
                Setting an order to &quot;cancelled&quot; does not refund the customer or restore stock. Refund the payment in the Stripe dashboard and update the stock on the product.
            </p>
            {orders.length === 0 && <p className="bg-white rounded-lg shadow p-6 text-gray-500">Nothing here yet.</p>}
            <div className="flex flex-col gap-4">
                {orders.map((order) => {
                    const items = Array.isArray(order.items) ? (order.items as unknown as Item[]) : []
                    return (
                        <article key={order.id} className="bg-white rounded-lg shadow p-5">
                            <div className="flex flex-wrap justify-between gap-3 mb-4">
                                <div>
                                    <div className="font-bold">{order.id.slice(-8).toUpperCase()}</div>
                                    <div className="text-sm text-gray-500">{formatDate(order.date)}</div>
                                    <div className="text-sm">{emails.get(order.userId) ?? 'Unknown customer'}</div>
                                </div>
                                <div className="flex flex-col items-end gap-2">
                                    <div className="text-xl font-bold">{formatPrice(order.total)}</div>
                                    <SelectField
                                        path={`orders/${order.id}`}
                                        field="status"
                                        label={`Status of order ${order.id.slice(-8).toUpperCase()}`}
                                        value={order.status}
                                        options={ORDER_STATUSES}
                                    />
                                </div>
                            </div>
                            <div className="grid md:grid-cols-2 gap-4 text-sm">
                                <ul>
                                    {items.map((item, index) => (
                                        <li key={index} className="flex justify-between gap-3 py-1">
                                            <span>{item.quantity} × {item.name}</span>
                                            <span>{formatPrice(item.amount)}</span>
                                        </li>
                                    ))}
                                </ul>
                                <div>
                                    <div className="text-gray-500">Ship to</div>
                                    <div className="whitespace-pre-line">{order.shippingAddress ?? 'No address recorded'}</div>
                                </div>
                            </div>
                            <div className="text-xs text-gray-400 mt-3 break-all">Stripe session: {order.id}</div>
                        </article>
                    )
                })}
            </div>
            <Pager page={page} totalPages={pageCount(total)} />
        </>
    )
}
