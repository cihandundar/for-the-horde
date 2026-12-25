import { redirect } from 'next/navigation'
import React from 'react'
import { SelectField } from '@/components/admin/RowActions'
import { PageHeader, Pager, Search, Table } from '@/components/admin/ui'
import { getAdmin } from '@/lib/admin'
import { contains, formatDate, pageCount, readListParams, type SearchParams } from '@/lib/admin-list'
import prismadb from '@/lib/prismadb'

export default async function AdminUsersPage({ searchParams }: { searchParams: SearchParams }) {
    const admin = await getAdmin()
    if (!admin) redirect('/')

    const { q, page, paging } = await readListParams(searchParams)
    const where = q ? { OR: [{ email: contains(q) }, { name: contains(q) }, { surname: contains(q) }] } : {}
    const [records, total] = await Promise.all([
        prismadb.user.findMany({ where, orderBy: { id: 'desc' }, ...paging,
            select: { id: true, email: true, name: true, surname: true, role: true, createdAt: true, _count: { select: { orders: true } } },
         }),
        prismadb.user.count({ where }),
    ])

    return (
        <>
            <PageHeader title="Users" />
            <Search placeholder="Email or name" value={q} />
            <Table columns={['Email', 'Name', 'Orders', 'Registered', 'Role']} empty={records.length === 0}>
                {records.map((record) => (
                    <tr key={record.id}>
                        <td className="font-medium">{record.email}</td>
                        <td>{[record.name, record.surname].filter(Boolean).join(' ') || '-'}</td>
                        <td>{record._count.orders}</td>
                        <td>{formatDate(record.createdAt)}</td>
                        <td>
                            <SelectField
                                path={`users/${record.id}`}
                                field="role"
                                label={`Role of ${record.email}`}
                                value={record.role}
                                options={['user', 'admin']}
                                disabled={record.id === admin.id}
                            />
                        </td>
                    </tr>
                ))}
            </Table>
            <Pager page={page} totalPages={pageCount(total)} q={q} />
        </>
    )
}
