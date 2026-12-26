import { redirect } from 'next/navigation'
import React from 'react'
import { DeleteButton, EditLink } from '@/components/admin/RowActions'
import { PageHeader, Pager, RowEnd, Search, Table, Toolbar } from '@/components/admin/ui'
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

    // Products store the name, not the id.
    const groups = await prismadb.products.groupBy({ by: ['category'], where: { category: { in: records.map((record) => record.name) } }, _count: true })
    const productCounts = new Map(groups.map((group) => [group.category, group._count]))

    return (
        <>
            <PageHeader title="Kategoriler" newHref="/admin/categories/new" newLabel="Yeni kategori" />
            <Toolbar><Search placeholder="Kategori ara" value={q} /></Toolbar>
            <Table columns={['Kategori', 'Ürün sayısı', '']} empty={records.length === 0}>
                {records.map((record) => (
                    <tr key={record.id}>
                        <td className="font-medium">{record.name}</td>
                        <td className="tabular-nums text-muted">{productCounts.get(record.name) ?? 0}</td>
                        <RowEnd>
                            <EditLink href={`/admin/categories/${record.id}`} name={record.name} />
                            <DeleteButton path={`categories/${record.id}`} name={record.name} />
                        </RowEnd>
                    </tr>
                ))}
            </Table>
            <Pager page={page} totalPages={pageCount(total)} params={{ q }} />
        </>
    )
}
