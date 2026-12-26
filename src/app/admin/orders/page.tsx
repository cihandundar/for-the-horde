import { redirect } from 'next/navigation'
import React from 'react'
import { FiChevronDown } from 'react-icons/fi'
import { SelectField } from '@/components/admin/RowActions'
import { Empty, PageHeader, Pager, Search, StatusBadge, Tabs, Toolbar } from '@/components/admin/ui'
import { getAdmin } from '@/lib/admin'
import { contains, formatDate, pageCount, readListParams, type SearchParams } from '@/lib/admin-list'
import { formatPrice } from '@/lib/format'
import { ORDER_STATUSES, orderStatusLabel } from '@/lib/order-status'
import prismadb from '@/lib/prismadb'

interface Item {
    name: string
    quantity: number
    amount: number
}

export default async function AdminOrdersPage({ searchParams }: { searchParams: SearchParams }) {
    if (!(await getAdmin())) redirect('/')

    const { q, page, paging } = await readListParams(searchParams)
    const { status: requested } = await searchParams
    const status = ORDER_STATUSES.find((value) => value === requested)

    // A search looks at the order number and the customer's e-mail.
    const matching = q ? await prismadb.user.findMany({ where: { email: contains(q) }, select: { id: true }, take: 200 }) : []
    const search = q ? { OR: [{ id: contains(q) }, { userId: { in: matching.map((user) => user.id) } }] } : {}

    const [orders, groups] = await Promise.all([
        prismadb.order.findMany({ where: { ...search, ...(status && { status }) }, orderBy: { date: 'desc' }, ...paging }),
        prismadb.order.groupBy({ by: ['status'], where: search, _count: true }),
    ])
    const users = await prismadb.user.findMany({
        where: { id: { in: orders.map((order) => order.userId) } },
        select: { id: true, email: true },
    })
    const emails = new Map(users.map((user) => [user.id, user.email]))
    const count = (value?: string) => groups.reduce((sum, group) => (!value || group.status === value ? sum + group._count : sum), 0)
    const tabHref = (value: string) => {
        const params = new URLSearchParams({ ...(value && { status: value }), ...(q && { q }) }).toString()
        return `/admin/orders${params && `?${params}`}`
    }

    return (
        <>
            <PageHeader title="Siparişler" text="Siparişi iptal etmek para iadesi yapmaz ve stoğu geri eklemez. İadeyi Stripe panelinden yapın, stoğu ürün sayfasından güncelleyin." />
            <Toolbar>
                <Tabs tabs={[
                    { label: 'Tümü', href: tabHref(''), count: count(), active: !status },
                    ...ORDER_STATUSES.map((value) => ({ label: orderStatusLabel(value), href: tabHref(value), count: count(value), active: status === value })),
                ]} />
                <Search placeholder="Sipariş no veya e-posta ara" value={q} hidden={{ status: status ?? '' }} />
            </Toolbar>

            {orders.length === 0 ? <Empty>Sipariş bulunamadı.</Empty> : (
                <div className="panel divide-y divide-line overflow-hidden">
                    {orders.map((order) => {
                        const items = Array.isArray(order.items) ? (order.items as unknown as Item[]) : []
                        const number = order.id.slice(-8).toUpperCase()
                        return (
                            <details key={order.id} className="group">
                                <summary className="list-none [&::-webkit-details-marker]:hidden grid grid-cols-[1fr_auto_auto] md:grid-cols-[130px_1fr_auto_120px_auto] items-center gap-x-5 gap-y-1 px-4 md:px-5 py-4 hover:bg-surface/50">
                                    <span className="font-semibold">{number}</span>
                                    <span className="min-w-0 max-md:row-start-2 max-md:col-span-3">
                                        <span className="block truncate">{emails.get(order.userId) ?? 'Bilinmeyen müşteri'}</span>
                                        <span className="block text-sm text-muted">{formatDate(order.date)}</span>
                                    </span>
                                    <StatusBadge status={order.status} />
                                    <span className="font-semibold tabular-nums text-right max-md:row-start-3 max-md:col-start-1 max-md:text-left">{formatPrice(order.total)}</span>
                                    <FiChevronDown aria-hidden className="text-xl text-muted transition-transform group-open:rotate-180 max-md:row-start-1 max-md:col-start-3" />
                                </summary>
                                <div className="grid md:grid-cols-[1.4fr_1fr_auto] gap-6 px-4 md:px-5 pt-2 pb-6">
                                    <div>
                                        <h3 className="text-sm text-muted mb-1">Ürünler</h3>
                                        <ul>
                                            {items.map((item, index) => (
                                                <li key={index} className="flex justify-between gap-4 py-1.5 border-b border-line last:border-0">
                                                    <span>{item.quantity} × {item.name}</span>
                                                    <span className="tabular-nums">{formatPrice(item.amount)}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div>
                                        <h3 className="text-sm text-muted mb-1">Teslimat adresi</h3>
                                        <div className="whitespace-pre-line">{order.shippingAddress ?? 'Adres kaydı yok'}</div>
                                    </div>
                                    <div>
                                        <h3 className="text-sm text-muted mb-1">Durum</h3>
                                        <SelectField
                                            path={`orders/${order.id}`}
                                            field="status"
                                            label={`${number} siparişinin durumu`}
                                            value={order.status}
                                            options={ORDER_STATUSES.map((value) => [value, orderStatusLabel(value)])}
                                        />
                                    </div>
                                    <div className="md:col-span-3 text-sm text-muted break-all">Stripe oturumu: {order.id}</div>
                                </div>
                            </details>
                        )
                    })}
                </div>
            )}
            <Pager page={page} totalPages={pageCount(count(status))} params={{ q, status: status ?? '' }} />
        </>
    )
}
