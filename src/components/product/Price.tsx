import React from 'react'
import { formatPrice } from '@/lib/format'

export const discountPercent = (price: number, oldPrice: number) => Math.round((1 - price / oldPrice) * 100)

export default function Price({ price, oldPrice, className = 'text-lg' }: { price: number; oldPrice: number | null; className?: string }) {
    return (
        <span className="inline-flex flex-wrap items-baseline gap-x-2 tabular-nums">
            <span className={`font-extrabold ${oldPrice ? 'text-bad' : ''} ${className}`}>{formatPrice(price)}</span>
            {oldPrice && <s className="text-sm text-muted"><span className="sr-only">Eski fiyat </span>{formatPrice(oldPrice)}</s>}
        </span>
    )
}
