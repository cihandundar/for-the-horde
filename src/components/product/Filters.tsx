"use client"
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useEffect, useState } from 'react'

const useNames = (resource: 'categories' | 'brands') => {
    const [names, setNames] = useState<string[]>([])
    useEffect(() => {
        fetch(`/api/${resource}`)
            .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`Status ${response.status}`))))
            .then((data) => setNames(data[resource].map((item: { name: string }) => item.name)))
            .catch((error) => console.error(`Error fetching ${resource}:`, error))
    }, [resource])
    return names
}

const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <fieldset className="border-b border-line pb-5 last:border-0 last:pb-0">
        <legend className="font-bold mb-2">{title}</legend>
        {children}
    </fieldset>
)

/** The filters of the product list. They live in the page address, so a filtered list can be shared. */
export default function Filters({ params, href }: { params: URLSearchParams; href: (change: (next: URLSearchParams) => void) => string }) {
    const router = useRouter()
    const categories = useNames('categories')
    const brands = useNames('brands')
    const category = params.get('category') ?? ''
    const selected = params.getAll('brand')
    const go = (change: (next: URLSearchParams) => void) => router.push(href(change), { scroll: false })

    const check = (label: string, checked: boolean, change: (next: URLSearchParams) => void) => (
        <label key={label} className="flex items-center gap-2.5 min-h-10 cursor-pointer">
            <input type="checkbox" checked={checked} onChange={() => go(change)} className="w-4.5 h-4.5 accent-primary" />
            {label}
        </label>
    )

    const applyPrice = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        go((next) => {
            for (const key of ['min', 'max']) {
                const value = String(data.get(key) ?? '')
                if (Number(value) > 0) next.set(key, value)
                else next.delete(key)
            }
        })
    }

    return (
        <div className="flex flex-col gap-5">
            {categories.length > 0 && (
                <nav aria-label="Kategoriler" className="border-b border-line pb-5">
                    <h2 className="font-bold mb-2">Kategori</h2>
                    <ul>
                        {['', ...categories].map((name) => (
                            <li key={name}>
                                <Link
                                    href={href((next) => (name ? next.set('category', name) : next.delete('category')))}
                                    aria-current={category === name || undefined}
                                    className={`flex items-center min-h-10 ${category === name ? 'font-bold text-brand' : 'hover:underline underline-offset-4'}`}
                                >
                                    {name || 'Tüm ürünler'}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            )}
            {brands.length > 0 && (
                <Group title="Marka">
                    <div className="max-h-64 overflow-y-auto">
                        {brands.map((name) => check(name, selected.includes(name), (next) => {
                            next.delete('brand')
                            const names = selected.includes(name) ? selected.filter((item) => item !== name) : [...selected, name]
                            names.forEach((item) => next.append('brand', item))
                        }))}
                    </div>
                </Group>
            )}
            <Group title="Fiyat (USD)">
                <form key={`${params.get('min')}-${params.get('max')}`} onSubmit={applyPrice} className="grid grid-cols-2 gap-2">
                    <input name="min" type="number" min={0} step="any" placeholder="En az" aria-label="En az fiyat" defaultValue={params.get('min') ?? ''} className="field !px-2.5" />
                    <input name="max" type="number" min={0} step="any" placeholder="En çok" aria-label="En çok fiyat" defaultValue={params.get('max') ?? ''} className="field !px-2.5" />
                    <button className="btn btn-outline col-span-2">Uygula</button>
                </form>
            </Group>
            <Group title="Durum">
                {([['stock', 'Stokta olanlar'], ['sale', 'İndirimdekiler']] as const).map(([key, label]) =>
                    check(label, params.get(key) === 'true', (next) => (params.get(key) === 'true' ? next.delete(key) : next.set(key, 'true'))))}
            </Group>
        </div>
    )
}
