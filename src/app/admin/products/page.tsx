import { redirect } from 'next/navigation'
import React from 'react'
import { DeleteButton, EditLink, ViewLink } from '@/components/admin/RowActions'
import { Badge, LOW_STOCK, PageHeader, Pager, RowEnd, Search, StockBadge, Table, Tabs, Thumb, Toolbar } from '@/components/admin/ui'
import { getAdmin } from '@/lib/admin'
import { contains, pageCount, readListParams, type SearchParams } from '@/lib/admin-list'
import { formatPrice } from '@/lib/format'
import { toProduct } from '@/lib/products'
import prismadb from '@/lib/prismadb'

export default async function AdminProductsPage({ searchParams }: { searchParams: SearchParams }) {
    if (!(await getAdmin())) redirect('/')

    const { q, page, paging } = await readListParams(searchParams)
    const lowOnly = (await searchParams).stock === 'low'
    const lowStock = { stock: { lte: LOW_STOCK } }
    const search = q ? { OR: [{ name: contains(q) }, { sku: contains(q) }, { brand: contains(q) }] } : {}
    const where = lowOnly ? { ...search, ...lowStock } : search
    const [records, total, low] = await Promise.all([
        prismadb.products.findMany({ where, orderBy: { id: 'desc' }, ...paging }),
        prismadb.products.count({ where: search }),
        prismadb.products.count({ where: { ...search, ...lowStock } }),
    ])

    return (
        <>
            <PageHeader title="Ürünler" newHref="/admin/products/new" newLabel="Yeni ürün" />
            <Toolbar>
                <Tabs tabs={[
                    { label: 'Tümü', href: `/admin/products${q && `?${new URLSearchParams({ q })}`}`, count: total, active: !lowOnly },
                    { label: 'Azalan stok', href: `/admin/products?${new URLSearchParams({ stock: 'low', ...(q && { q }) })}`, count: low, active: lowOnly },
                ]} />
                <Search placeholder="Ad, stok kodu veya marka ara" value={q} hidden={{ stock: lowOnly ? 'low' : '' }} />
            </Toolbar>
            <Table columns={['', 'Ürün', 'Marka', 'Kategori', 'Fiyat', 'Stok', 'Popüler', '']} empty={records.length === 0}>
                {records.map(toProduct).map((record) => (
                    <tr key={record.id}>
                        <td className="w-20"><Thumb src={record.images[0]} /></td>
                        <td className="font-medium">{record.name}<div className="text-sm text-muted font-normal">{record.sku}</div></td>
                        <td>{record.brand}</td>
                        <td>{record.category}</td>
                        <td className="tabular-nums whitespace-nowrap">{formatPrice(record.price)}{record.oldPrice && <s className="block text-xs text-muted">{formatPrice(record.oldPrice)}</s>}</td>
                        <td><StockBadge stock={record.stock} /></td>
                        <td>{record.featured ? <Badge tone="good">Evet</Badge> : <span className="text-muted">Hayır</span>}</td>
                        <RowEnd>
                            <ViewLink href={`/products/${record.id}`} name={record.name} />
                            <EditLink href={`/admin/products/${record.id}`} name={record.name} />
                            <DeleteButton path={`products/${record.id}`} name={record.name} />
                        </RowEnd>
                    </tr>
                ))}
            </Table>
            <Pager page={page} totalPages={pageCount(lowOnly ? low : total)} params={{ q, stock: lowOnly ? 'low' : '' }} />
        </>
    )
}
