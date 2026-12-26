import Link from 'next/link'
import React from 'react'
import { FiChevronLeft, FiChevronRight, FiInbox, FiPlus, FiSearch } from 'react-icons/fi'
import { orderStatusLabel } from '@/lib/order-status'
import { MenuButton } from './AdminShell'

export const inputClass = 'field'
export const primaryButton = 'btn btn-brand !px-4 !min-h-10'
export const secondaryButton = 'btn btn-outline !px-4 !min-h-10'
export const LOW_STOCK = 5

/** The bar at the top of a page, with its title and main action. It stays in view while scrolling. */
export function PageHeader({ title, text, newHref, newLabel = 'Yeni ekle', back, children }: {
    title: string
    text?: string
    newHref?: string
    newLabel?: string
    back?: { href: string; label: string }
    children?: React.ReactNode
}) {
    return (
        <>
            <header className="sticky top-0 z-20 -mx-4 md:-mx-8 px-4 md:px-8 h-[68px] bg-[#151618]/90 backdrop-blur border-b border-line flex items-center gap-3">
                <MenuButton />
                <div className="min-w-0">
                    {back && (
                        <nav aria-label="Sayfa yolu" className="text-xs text-muted">
                            <Link href={back.href} className="hover:text-ink hover:underline">{back.label}</Link> <span aria-hidden>/</span>
                        </nav>
                    )}
                    <h1 className="text-xl font-semibold truncate">{title}</h1>
                </div>
                <div className="ml-auto flex items-center gap-2 shrink-0">
                    {children}
                    {newHref && <Link href={newHref} className={primaryButton} aria-label={newLabel}><FiPlus aria-hidden className="text-lg" /> <span className="max-sm:hidden">{newLabel}</span></Link>}
                </div>
            </header>
            <p className="text-sm text-muted max-w-[80ch] pt-5 pb-3 empty:pb-0">{text}</p>
        </>
    )
}

/** A block with a title bar. */
export function Card({ title, text, action, children, className = '', flush = false }: {
    title?: string
    text?: string
    action?: { href: string; label: string }
    children: React.ReactNode
    className?: string
    /** Without padding, for tables and lists. */
    flush?: boolean
}) {
    return (
        <section className={`panel min-w-0 overflow-hidden ${className}`}>
            {title && (
                <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-line">
                    <div>
                        <h2 className="font-semibold">{title}</h2>
                        {text && <p className="text-xs text-muted mt-0.5">{text}</p>}
                    </div>
                    {action && <Link href={action.href} className="text-sm text-brand font-semibold whitespace-nowrap hover:underline">{action.label}</Link>}
                </div>
            )}
            <div className={flush ? '' : 'p-5'}>{children}</div>
        </section>
    )
}

export function Search({ placeholder, value, hidden = {} }: { placeholder: string; value: string; hidden?: Record<string, string> }) {
    return (
        <form role="search" className="relative w-full max-w-sm">
            <FiSearch aria-hidden className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input name="q" type="search" defaultValue={value} placeholder={placeholder} aria-label={placeholder} className="field !pl-10 !min-h-10" />
            {Object.entries(hidden).map(([name, item]) => item && <input key={name} type="hidden" name={name} value={item} />)}
        </form>
    )
}

/** The row above a list, with its filters and search. */
export const Toolbar = ({ children }: { children: React.ReactNode }) => <div className="flex flex-wrap items-center justify-between gap-3 mb-4">{children}</div>

/** Links that filter a list, with the number of records in each. */
export function Tabs({ tabs }: { tabs: { label: string; href: string; count: number; active: boolean }[] }) {
    return (
        <nav aria-label="Filtre" className="flex gap-1 p-1 max-w-full overflow-x-auto rounded-xl bg-card border border-line">
            {tabs.map((tab) => (
                <Link
                    key={tab.href}
                    href={tab.href}
                    aria-current={tab.active ? 'page' : undefined}
                    className={`inline-flex items-center gap-1.5 px-3 min-h-8 rounded-lg text-sm whitespace-nowrap ${tab.active ? 'bg-surface font-semibold' : 'text-muted hover:text-ink'}`}
                >
                    {tab.label} <span className="tabular-nums text-xs text-muted">{tab.count}</span>
                </Link>
            ))}
        </nav>
    )
}

export const Empty = ({ children }: { children: React.ReactNode }) => (
    <div className="panel px-5 py-14 text-center text-muted"><FiInbox aria-hidden className="mx-auto mb-3 text-3xl" />{children}</div>
)

export function Table({ columns, empty, emptyText = 'Kayıt bulunamadı.', children, bare = false }: {
    /** An empty name leaves the header blank, for pictures and actions. */
    columns: string[]
    empty: boolean
    emptyText?: string
    children: React.ReactNode
    /** Without a frame, inside a card. */
    bare?: boolean
}) {
    if (empty) return bare ? <p className="px-5 py-10 text-center text-muted">{emptyText}</p> : <Empty>{emptyText}</Empty>
    return (
        <div className={`overflow-x-auto ${bare ? '' : 'panel'}`}>
            <table className="w-full text-left">
                <thead className="border-b border-line text-xs text-muted">
                    <tr>{columns.map((column, index) => <th key={index} className="px-5 py-3 font-semibold whitespace-nowrap">{column}</th>)}</tr>
                </thead>
                <tbody className="[&>tr]:border-b [&>tr]:border-line [&>tr:last-child]:border-0 [&>tr:hover]:bg-surface/50 [&_td]:px-5 [&_td]:py-2.5 [&_td]:align-middle">{children}</tbody>
            </table>
        </div>
    )
}

/** The last cell of a row, with its buttons on the right. */
export const RowEnd = ({ children }: { children: React.ReactNode }) => <td className="w-px"><div className="flex justify-end items-center gap-0.5 -mr-2">{children}</div></td>

export const rowAction = 'inline-flex items-center gap-1.5 px-2.5 min-h-10 rounded-lg text-sm font-semibold text-ink-soft hover:bg-surface hover:text-ink disabled:opacity-50'
export const iconAction = 'grid place-items-center w-10 h-10 rounded-lg text-base text-muted hover:bg-surface hover:text-ink disabled:opacity-50'

export const Thumb = ({ src }: { src?: string }) => (
    <span className="block w-11 h-11 rounded-lg bg-white overflow-hidden">{src && <img src={src} alt="" loading="lazy" className="w-full h-full object-contain" />}</span>
)

const TONES = { good: 'text-good bg-good/12', warn: 'text-warn bg-warn/12', bad: 'text-bad bg-bad/12', info: 'text-[#8fb8ff] bg-[#8fb8ff]/12', plain: 'text-muted bg-surface' }

export const Badge = ({ tone, children }: { tone: keyof typeof TONES; children: React.ReactNode }) => (
    <span className={`inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full text-xs font-semibold whitespace-nowrap ${TONES[tone]}`}><span aria-hidden className="w-1.5 h-1.5 rounded-full bg-current" />{children}</span>
)

const STATUS_TONES: Record<string, keyof typeof TONES> = { processing: 'warn', shipped: 'info', delivered: 'good', cancelled: 'bad' }

export const StatusBadge = ({ status }: { status: string }) => <Badge tone={STATUS_TONES[status] ?? 'plain'}>{orderStatusLabel(status)}</Badge>

export function StockBadge({ stock }: { stock: number }) {
    if (stock <= 0) return <Badge tone="bad">Tükendi</Badge>
    if (stock <= LOW_STOCK) return <Badge tone="warn">{stock} kaldı</Badge>
    return <span className="tabular-nums">{stock}</span>
}

export function Pager({ page, totalPages, params = {} }: { page: number; totalPages: number; params?: Record<string, string> }) {
    if (totalPages <= 1) return null
    const href = (target: number) =>
        `?${new URLSearchParams({ ...Object.fromEntries(Object.entries(params).filter(([, value]) => value)), page: String(target) })}`
    return (
        <nav aria-label="Sayfalar" className="flex items-center justify-end gap-3 mt-4">
            <span className="text-sm text-muted tabular-nums">Sayfa {page} / {totalPages}</span>
            {page > 1 && <Link href={href(page - 1)} className={secondaryButton}><FiChevronLeft aria-hidden /> Önceki</Link>}
            {page < totalPages && <Link href={href(page + 1)} className={secondaryButton}>Sonraki <FiChevronRight aria-hidden /></Link>}
        </nav>
    )
}
