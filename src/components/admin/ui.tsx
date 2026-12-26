import Link from 'next/link'
import React from 'react'
import { FiArrowLeft, FiChevronLeft, FiChevronRight, FiPlus, FiSearch } from 'react-icons/fi'
import { orderStatusClass, orderStatusLabel } from '@/lib/order-status'

export const inputClass = 'field'
export const primaryButton = 'btn btn-brand !px-5'
export const secondaryButton = 'btn btn-outline !px-5'
export const LOW_STOCK = 5

export function PageHeader({ title, text, newHref, backHref }: { title: string; text?: string; newHref?: string; backHref?: string }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
                {backHref && <Link href={backHref} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink mb-2"><FiArrowLeft aria-hidden /> Listeye dön</Link>}
                <h1 className="text-2xl md:text-3xl font-semibold">{title}</h1>
                {text && <p className="text-muted mt-1 max-w-[70ch]">{text}</p>}
            </div>
            {newHref && <Link href={newHref} className={primaryButton}><FiPlus aria-hidden /> Yeni ekle</Link>}
        </div>
    )
}

export function Search({ placeholder, value, hidden = {} }: { placeholder: string; value: string; hidden?: Record<string, string> }) {
    return (
        <form role="search" className="relative w-full max-w-md">
            <FiSearch aria-hidden className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input name="q" type="search" defaultValue={value} placeholder={placeholder} aria-label={placeholder} className="field !pl-10" />
            {Object.entries(hidden).map(([name, item]) => item && <input key={name} type="hidden" name={name} value={item} />)}
        </form>
    )
}

/** Links that filter a list, with the number of records in each. */
export function Tabs({ tabs }: { tabs: { label: string; href: string; count: number; active: boolean }[] }) {
    return (
        <nav aria-label="Filtre" className="flex gap-1 overflow-x-auto overflow-y-hidden shadow-[inset_0_-1px_0_var(--color-line)] mb-5">
            {tabs.map((tab) => (
                <Link
                    key={tab.href}
                    href={tab.href}
                    aria-current={tab.active ? 'page' : undefined}
                    className={`px-3 py-2.5 border-b-2 whitespace-nowrap ${tab.active ? 'border-gold font-semibold' : 'border-transparent text-muted hover:text-ink'}`}
                >
                    {tab.label} <span className="tabular-nums text-muted font-normal">{tab.count}</span>
                </Link>
            ))}
        </nav>
    )
}

export const Empty = ({ children }: { children: React.ReactNode }) => <p className="panel p-10 text-center text-muted">{children}</p>

export function Table({ columns, empty, emptyText = 'Kayıt bulunamadı.', children }: {
    /** An empty name leaves the header blank, for pictures and actions. */
    columns: string[]
    empty: boolean
    emptyText?: string
    children: React.ReactNode
}) {
    if (empty) return <Empty>{emptyText}</Empty>
    return (
        <div className="panel overflow-x-auto">
            <table className="w-full text-left">
                <thead className="border-b border-line bg-surface text-sm text-muted">
                    <tr>{columns.map((column, index) => <th key={index} className="px-4 py-3 font-medium whitespace-nowrap">{column}</th>)}</tr>
                </thead>
                <tbody className="[&>tr]:border-b [&>tr]:border-line [&>tr:last-child]:border-0 [&>tr:hover]:bg-surface/60 [&_td]:px-4 [&_td]:py-3 [&_td]:align-middle">{children}</tbody>
            </table>
        </div>
    )
}

/** The last cell of a row, with its buttons on the right. */
export const RowEnd = ({ children }: { children: React.ReactNode }) => <td><div className="flex justify-end items-center gap-1">{children}</div></td>

export const rowAction = 'inline-flex items-center gap-1.5 px-2.5 min-h-10 rounded-lg font-medium hover:bg-surface disabled:opacity-50'

export const Thumb = ({ src }: { src?: string }) => (
    <span className="block w-12 h-12 rounded-lg border border-line bg-white overflow-hidden">{src && <img src={src} alt="" loading="lazy" className="w-full h-full object-contain" />}</span>
)

const badge = 'inline-block px-2 py-0.5 rounded-md text-sm font-medium whitespace-nowrap'

export const StatusBadge = ({ status }: { status: string }) => <span className={`${badge} ${orderStatusClass(status)}`}>{orderStatusLabel(status)}</span>

export function StockBadge({ stock }: { stock: number }) {
    if (stock <= 0) return <span className={`${badge} bg-red-100 text-red-800`}>Tükendi</span>
    if (stock <= LOW_STOCK) return <span className={`${badge} bg-yellow-100 text-yellow-800`}>{stock} kaldı</span>
    return <span className="tabular-nums">{stock}</span>
}

export function Pager({ page, totalPages, params = {} }: { page: number; totalPages: number; params?: Record<string, string> }) {
    if (totalPages <= 1) return null
    const href = (target: number) =>
        `?${new URLSearchParams({ ...Object.fromEntries(Object.entries(params).filter(([, value]) => value)), page: String(target) })}`
    return (
        <nav aria-label="Sayfalar" className="flex items-center justify-end gap-3 mt-5">
            <span className="text-muted tabular-nums">Sayfa {page} / {totalPages}</span>
            {page > 1 && <Link href={href(page - 1)} className={secondaryButton}><FiChevronLeft aria-hidden /> Önceki</Link>}
            {page < totalPages && <Link href={href(page + 1)} className={secondaryButton}>Sonraki <FiChevronRight aria-hidden /></Link>}
        </nav>
    )
}
