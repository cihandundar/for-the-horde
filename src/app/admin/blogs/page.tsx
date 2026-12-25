import Link from 'next/link'
import { redirect } from 'next/navigation'
import React from 'react'
import { DeleteButton } from '@/components/admin/RowActions'
import { PageHeader, Pager, Search, Table } from '@/components/admin/ui'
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
            <PageHeader title="Blog" newHref="/admin/blogs/new" />
            <Search placeholder="Title or author" value={q} />
            <Table columns={['', 'Title', 'Author', '']} empty={records.length === 0}>
                {records.map((record) => (
                    <tr key={record.id}>
                        <td><img src={record.imageUrl} alt="" className="w-16 h-12 object-cover rounded" /></td>
                        <td className="font-medium">{record.title}</td>
                        <td>{record.author}</td>
                        <td>
                            <div className="flex gap-3">
                                <Link href={`/admin/blogs/${record.id}`} className="text-blue-600 hover:underline">Edit</Link>
                                <DeleteButton path={`blogs/${record.id}`} name={record.title} />
                            </div>
                        </td>
                    </tr>
                ))}
            </Table>
            <Pager page={page} totalPages={pageCount(total)} q={q} />
        </>
    )
}
