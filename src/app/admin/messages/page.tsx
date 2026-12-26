import { redirect } from 'next/navigation'
import React from 'react'
import { FiCornerUpLeft } from 'react-icons/fi'
import { DeleteButton, ReadToggle } from '@/components/admin/RowActions'
import { Badge, Empty, PageHeader, Pager, rowAction, Tabs, Toolbar } from '@/components/admin/ui'
import { getAdmin } from '@/lib/admin'
import { formatDate, pageCount, readListParams, type SearchParams } from '@/lib/admin-list'
import prismadb from '@/lib/prismadb'

export default async function AdminMessagesPage({ searchParams }: { searchParams: SearchParams }) {
    if (!(await getAdmin())) redirect('/')

    const { page, paging } = await readListParams(searchParams)
    const unreadOnly = (await searchParams).filter === 'unread'
    const [messages, total, unread] = await Promise.all([
        prismadb.contactMessage.findMany({ where: unreadOnly ? { read: false } : {}, orderBy: { id: 'desc' }, ...paging }),
        prismadb.contactMessage.count(),
        prismadb.contactMessage.count({ where: { read: false } }),
    ])

    return (
        <>
            <PageHeader title="Mesajlar" />
            <Toolbar>
                <Tabs tabs={[
                    { label: 'Tümü', href: '/admin/messages', count: total, active: !unreadOnly },
                    { label: 'Okunmamış', href: '/admin/messages?filter=unread', count: unread, active: unreadOnly },
                ]} />
            </Toolbar>
            {messages.length === 0 ? <Empty>Mesaj yok.</Empty> : (
                <div className="panel divide-y divide-line">
                    {messages.map((message) => (
                        <article key={message.id} className="p-5">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                <h2 className={message.read ? 'font-medium text-ink-soft' : 'font-bold'}>
                                    {message.name}
                                    {!message.read && <span className="ml-2 align-middle"><Badge tone="warn">Yeni</Badge></span>}
                                </h2>
                                <span className="text-sm text-muted">{formatDate(message.createdAt)}</span>
                            </div>
                            <div className="text-sm text-muted break-all">{message.email}</div>
                            <p className="whitespace-pre-line break-words mt-3 max-w-[75ch]">{message.message}</p>
                            <div className="flex flex-wrap gap-1 mt-3 -ml-2.5">
                                <a href={`mailto:${message.email}`} className={rowAction}><FiCornerUpLeft aria-hidden /> Yanıtla</a>
                                <ReadToggle id={message.id} read={message.read} />
                                <DeleteButton path={`messages/${message.id}`} name={`${message.name} mesajı`} />
                            </div>
                        </article>
                    ))}
                </div>
            )}
            <Pager page={page} totalPages={pageCount(unreadOnly ? unread : total)} params={{ filter: unreadOnly ? 'unread' : '' }} />
        </>
    )
}
