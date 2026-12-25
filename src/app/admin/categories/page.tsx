import Link from 'next/link'
import { redirect } from 'next/navigation'
import React from 'react'
import { DeleteButton } from '@/components/admin/RowActions'
import { PageHeader, Pager, Search, Table } from '@/components/admin/ui'
import { getAdmin } from '@/lib/admin'
import { contains, pageCount, readListParams, type SearchParams } from '@/lib/admin-list'
import prismadb from '@/lib/prismadb'

export default async function AdminCategoriesPage({ searchParams }: { searchParams: SearchParams }) {
    if (!(await getAdmin())) redirect('/')

    const { q, page, paging } = await readListParams(searchParams)
    const where = q ? { name: contains(q) } : {}
    const [records, total] = await Promise.all([
        prismadb.categories.findMany({ where, orderBy: { name: 'asc' }, ...paging }),
        prismadb.categories.count({ where }),
    ])

    return (
        <>
            <PageHeader title="Categories" newHref="/admin/categories/new" />
            <Search placeholder="Name" value={q} />
            <Table columns={['Name', '']} empty={records.length === 0}>
                {records.map((record) => (
                    <tr key={record.id}>
                        <td className="font-medium">{record.name}</td>
                        <td>
                            <div className="flex gap-3">
                                <Link href={`/admin/categories/${record.id}`} className="text-blue-600 hover:underline">Edit</Link>
                                <DeleteButton path={`categories/${record.id}`} name={record.name} />
                            </div>
                        </td>
                    </tr>
                ))}
            </Table>
            <Pager page={page} totalPages={pageCount(total)} q={q} />
        </>
    )
}
