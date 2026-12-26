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
            <PageHeader title="Kullanıcılar" text="Yöneticiler panelin tamamına erişir. Kendi rolünüzü değiştiremezsiniz." />
            <div className="mb-5"><Search placeholder="E-posta veya ad ara" value={q} /></div>
            <Table columns={['E-posta', 'Ad soyad', 'Sipariş', 'Kayıt tarihi', 'Rol']} empty={records.length === 0}>
                {records.map((record) => (
                    <tr key={record.id}>
                        <td className="font-medium">{record.email}</td>
                        <td>{[record.name, record.surname].filter(Boolean).join(' ') || '-'}</td>
                        <td>{record._count.orders}</td>
                        <td className="whitespace-nowrap text-muted">{formatDate(record.createdAt)}</td>
                        <td>
                            <SelectField
                                path={`users/${record.id}`}
                                field="role"
                                label={`${record.email} rolü`}
                                value={record.role}
                                options={[['user', 'Müşteri'], ['admin', 'Yönetici']]}
                                disabled={record.id === admin.id}
                            />
                        </td>
                    </tr>
                ))}
            </Table>
            <Pager page={page} totalPages={pageCount(total)} params={{ q }} />
        </>
    )
}
