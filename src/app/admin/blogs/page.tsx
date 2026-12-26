import { redirect } from 'next/navigation'
import React from 'react'
import { DeleteButton, EditLink, ViewLink } from '@/components/admin/RowActions'
import { PageHeader, Pager, RowEnd, Search, Table, Thumb, Toolbar } from '@/components/admin/ui'
import { getAdmin } from '@/lib/admin'
import { contains, pageCount, readListParams, type SearchParams } from '@/lib/admin-list'
import prismadb from '@/lib/prismadb'

export default async function AdminBlogsPage({ searchParams }: { searchParams: SearchParams }) {
    if (!(await getAdmin())) redirect('/')

    const { q, page, paging } = await readListParams(searchParams)
    const where = q ? { OR: [{ title: contains(q) }, { author: contains(q) }] } : {}
    const [records, total] = await Promise.all([
        prismadb.blogs.findMany({ where, orderBy: { id: 'desc' }, ...paging }),
        prismadb.blogs.count({ where }),
    ])

    return (
        <>
            <PageHeader title="Blog yazıları" newHref="/admin/blogs/new" newLabel="Yeni yazı" />
            <Toolbar><Search placeholder="Başlık veya yazar ara" value={q} /></Toolbar>
            <Table columns={['', 'Başlık', 'Yazar', 'Etiketler', '']} empty={records.length === 0}>
                {records.map((record) => (
                    <tr key={record.id}>
                        <td className="w-20"><Thumb src={record.imageUrl} /></td>
                        <td className="font-medium">{record.title}</td>
                        <td className="whitespace-nowrap">{record.author}</td>
                        <td className="text-muted">{record.tags.join(', ') || '-'}</td>
                        <RowEnd>
                            <ViewLink href={`/blog/${record.id}`} name={record.title} />
                            <EditLink href={`/admin/blogs/${record.id}`} name={record.title} />
                            <DeleteButton path={`blogs/${record.id}`} name={record.title} />
                        </RowEnd>
                    </tr>
                ))}
            </Table>
            <Pager page={page} totalPages={pageCount(total)} params={{ q }} />
        </>
    )
}
