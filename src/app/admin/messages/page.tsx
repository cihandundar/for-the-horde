import { redirect } from 'next/navigation'
import React from 'react'
import { DeleteButton, ReadToggle } from '@/components/admin/RowActions'
import { PageHeader, Pager } from '@/components/admin/ui'
import { getAdmin } from '@/lib/admin'
import { formatDate, pageCount, readListParams, type SearchParams } from '@/lib/admin-list'
import prismadb from '@/lib/prismadb'

export default async function AdminMessagesPage({ searchParams }: { searchParams: SearchParams }) {
    if (!(await getAdmin())) redirect('/')

    const { page, paging } = await readListParams(searchParams)
    const [messages, total] = await Promise.all([
        prismadb.contactMessage.findMany({ orderBy: { id: 'desc' }, ...paging }),
        prismadb.contactMessage.count(),
    ])

    return (
        <>
            <PageHeader title="Messages" />
            {messages.length === 0 && <p className="bg-white rounded-lg shadow p-6 text-gray-500">Nothing here yet.</p>}
            <div className="flex flex-col gap-4">
                {messages.map((message) => (
                    <article key={message.id} className={`bg-white rounded-lg shadow p-5 border-l-4 ${message.read ? 'border-gray-200' : 'border-blue-600'}`}>
                        <div className="flex flex-wrap justify-between gap-2 mb-3">
                            <div>
                                <span className="font-bold">{message.name}</span>{' '}
                                <a href={`mailto:${message.email}`} className="text-blue-600 hover:underline">{message.email}</a>
                            </div>
                            <span className="text-gray-500 text-sm">{formatDate(message.createdAt)}</span>
                        </div>
                        <p className="whitespace-pre-line break-words mb-3">{message.message}</p>
                        <div className="flex gap-4 text-sm">
                            <ReadToggle id={message.id} read={message.read} />
                            <DeleteButton path={`messages/${message.id}`} name={`Message from ${message.name}`} />
                        </div>
                    </article>
                ))}
            </div>
            <Pager page={page} totalPages={pageCount(total)} />
        </>
    )
}
