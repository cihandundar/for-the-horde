import { redirect } from 'next/navigation'
import React from 'react'
import { DeleteButton, EditLink } from '@/components/admin/RowActions'
import { PageHeader, Pager, RowEnd, Search, Table, Thumb, Toolbar } from '@/components/admin/ui'
import { getAdmin } from '@/lib/admin'
import { contains, pageCount, readListParams, type SearchParams } from '@/lib/admin-list'
import prismadb from '@/lib/prismadb'

export default async function AdminBrandsPage({ searchParams }: { searchParams: SearchParams }) {
    if (!(await getAdmin())) redirect('/')

    const { q, page, paging } = await readListParams(searchParams)
    const where = q ? { name: contains(q) } : {}
    const [records, total] = await Promise.all([
        prismadb.brands.findMany({ where, orderBy: { name: 'asc' }, ...paging }),
        prismadb.brands.count({ where }),
    ])

    // Products store the name, not the id.
    const groups = await prismadb.products.groupBy({ by: ['brand'], where: { brand: { in: records.map((record) => record.name) } }, _count: true })
    const productCounts = new Map(groups.map((group) => [group.brand, group._count]))

    return (
        <>
            <PageHeader title="Markalar" newHref="/admin/brands/new" newLabel="Yeni marka" />
            <Toolbar><Search placeholder="Marka ara" value={q} /></Toolbar>
            <Table columns={['', 'Marka', 'Ürün sayısı', '']} empty={records.length === 0}>
                {records.map((record) => (
                    <tr key={record.id}>
                        <td className="w-20"><Thumb src={record.logoUrl} /></td>
                        <td className="font-medium">{record.name}</td>
                        <td className="tabular-nums text-muted">{productCounts.get(record.name) ?? 0}</td>
                        <RowEnd>
                            <EditLink href={`/admin/brands/${record.id}`} name={record.name} />
                            <DeleteButton path={`brands/${record.id}`} name={record.name} />
                        </RowEnd>
                    </tr>
                ))}
            </Table>
            <Pager page={page} totalPages={pageCount(total)} params={{ q }} />
        </>
    )
}
