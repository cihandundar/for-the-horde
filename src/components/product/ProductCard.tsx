import Link from 'next/link'
import React from 'react'
import StarRating from '@/components/rating/StarRating'
import { formatPrice } from '@/lib/format'
import type { Product } from '@/types/product'
import ProductActions from './ProductActions'

export default function ProductCard({ product }: { product: Product }) {
    return (
        <div className="h-full flex flex-col shadow-lg hover:shadow-2xl transition-shadow rounded-lg bg-white p-5 border border-gray-300">
            <Link href={`/products/${product.id}`}>
                <img src={product.images[0]} alt={product.name} loading="lazy" className="object-contain w-full h-48 mb-3" />
                <div className="font-thin">{product.brand} · {product.category}</div>
                <div className="text-xl font-bold break-words">{product.name}</div>
            </Link>
            {product.rating && (
                <div className="flex items-center gap-2 mt-2">
                    <StarRating rating={product.rating.average} />
                    <span className="font-bold">{product.rating.average}</span>
                </div>
            )}
            <div className="mt-auto pt-3">
                <div className="text-xl mb-2">{formatPrice(product.price)}</div>
                <ProductActions product={product} />
            </div>
        </div>
    )
}
