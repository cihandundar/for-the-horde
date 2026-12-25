import Link from 'next/link'
import { redirect } from 'next/navigation'
import React from 'react'
import { DeleteButton } from '@/components/admin/RowActions'
import { PageHeader, Pager, Search, Table } from '@/components/admin/ui'
import { getAdmin } from '@/lib/admin'
import { contains, pageCount, readListParams, type SearchParams } from '@/lib/admin-list'
import { formatPrice } from '@/lib/format'
import { toProduct } from '@/lib/products'
import prismadb from '@/lib/prismadb'

export default async function AdminProductsPage({ searchParams }: { searchParams: SearchParams }) {
    if (!(await getAdmin())) redirect('/')

    const { q, page, paging } = await readListParams(searchParams)
    const where = q ? { OR: [{ name: contains(q) }, { sku: contains(q) }, { brand: contains(q) }] } : {}
    const [records, total] = await Promise.all([
        prismadb.products.findMany({ where, orderBy: { id: 'desc' }, ...paging }),
        prismadb.products.count({ where }),
    ])

    return (
        <>
            <PageHeader title="Products" newHref="/admin/products/new" />
            <Search placeholder="Name, SKU or brand" value={q} />
            <Table columns={['', 'Name', 'Brand', 'Category', 'Price', 'Stock', 'Popular', '']} empty={records.length === 0}>
                {records.map(toProduct).map((record) => (
                    <tr key={record.id}>
                        <td>{record.images[0] && <img src={record.images[0]} alt="" className="w-12 h-12 object-contain" />}</td>
                        <td className="font-medium">{record.name}<div className="text-gray-500 font-normal">{record.sku}</div></td>
                        <td>{record.brand}</td>
                        <td>{record.category}</td>
                        <td>{formatPrice(record.price)}</td>
                        <td className={record.stock <= 0 ? 'text-red-600 font-medium' : ''}>{record.stock}</td>
                        <td>{record.featured ? 'Yes' : 'No'}</td>
                        <td>
                            <div className="flex gap-3">
                                <Link href={`/admin/products/${record.id}`} className="text-blue-600 hover:underline">Edit</Link>
                                <DeleteButton path={`products/${record.id}`} name={record.name} />
                            </div>
                        </td>
                    </tr>
                ))}
            </Table>
            <Pager page={page} totalPages={pageCount(total)} q={q} />
        </>
    )
}
