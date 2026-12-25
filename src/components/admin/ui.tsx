import Link from 'next/link'
import React from 'react'

export const inputClass = 'w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500'
export const primaryButton = 'inline-block bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg cursor-pointer disabled:opacity-50'
export const secondaryButton = 'inline-block bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-lg cursor-pointer disabled:opacity-50'

export function PageHeader({ title, newHref }: { title: string; newHref?: string }) {
    return (
        <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold">{title}</h1>
            {newHref && <Link href={newHref} className={primaryButton}>Add new</Link>}
        </div>
    )
}

export function Search({ placeholder, value }: { placeholder: string; value: string }) {
    return (
        <form className="flex gap-2 mb-4 max-w-md">
            <input name="q" defaultValue={value} placeholder={placeholder} aria-label={placeholder} className={inputClass} />
            <button type="submit" className={secondaryButton}>Search</button>
        </form>
    )
}

export function Table({ columns, empty, children }: { columns: string[]; empty: boolean; children: React.ReactNode }) {
    if (empty) return <p className="bg-white rounded-lg shadow p-6 text-gray-500">Nothing here yet.</p>
    return (
        <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 text-gray-500">
                    <tr>{columns.map((column) => <th key={column} className="p-3 font-medium">{column}</th>)}</tr>
                </thead>
                <tbody className="[&>tr]:border-b [&>tr]:border-gray-100 [&_td]:p-3 [&_td]:align-middle">{children}</tbody>
            </table>
        </div>
    )
}

export function Pager({ page, totalPages, q = '' }: { page: number; totalPages: number; q?: string }) {
    if (totalPages <= 1) return null
    const href = (target: number) => `?${new URLSearchParams({ ...(q && { q }), page: String(target) })}`
    return (
        <div className="flex items-center gap-3 mt-4">
            {page > 1 && <Link href={href(page - 1)} className={secondaryButton}>Previous</Link>}
            <span>Page {page} of {totalPages}</span>
            {page < totalPages && <Link href={href(page + 1)} className={secondaryButton}>Next</Link>}
        </div>
    )
}
