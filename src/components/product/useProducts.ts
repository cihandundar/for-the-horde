"use client"
import { useEffect, useState } from 'react'
import type { Product } from '@/types/product'

interface Result {
    query: string
    products: Product[]
    total: number
    totalPages: number
    error: boolean
}

/** Loads /api/products with the given query string, for example "page=2&limit=8". */
export function useProducts(query: string) {
    const [result, setResult] = useState<Result | null>(null)

    useEffect(() => {
        const controller = new AbortController()
        fetch(`/api/products?${query}`, { signal: controller.signal })
            .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`Status ${response.status}`))))
            .then((data) => setResult({ query, products: data.products, total: data.total, totalPages: data.totalPages, error: false }))
            .catch((error) => {
                if (controller.signal.aborted) return
                console.error('Error fetching products:', error)
                setResult({ query, products: [], total: 0, totalPages: 1, error: true })
            })
        return () => controller.abort()
    }, [query])

    return {
        products: result?.products ?? [],
        total: result?.total ?? 0,
        totalPages: result?.totalPages ?? 1,
        loading: result?.query !== query,
        error: result?.query === query && result.error,
    }
}
