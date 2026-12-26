"use client"
import Link from 'next/link'
import React from 'react'
import { useDispatch } from 'react-redux'
import FavoriteButton from '@/components/favorite/FavoriteButton'
import StarRating from '@/components/rating/StarRating'
import { formatPrice } from '@/lib/format'
import { addToCart } from '@/redux/features/cardSlice'
import { AppDispatch } from '@/redux/store'
import type { Product } from '@/types/product'
import ProductImage from './ProductImage'

export default function ProductCard({ product }: { product: Product }) {
    const dispatch = useDispatch<AppDispatch>()
    const { id, name, price, stock } = product
    const image = product.images[0] ?? ''

    return (
        <article className="group h-full flex flex-col">
            <div className="relative">
                <Link href={`/products/${id}`} className="block">
                    <ProductImage src={image} alt={name} className={`aspect-square rounded-xl ${stock > 0 ? '' : 'opacity-60'}`} />
                </Link>
                {stock <= 0 && <span className="absolute left-3 top-3 bg-ink text-white text-sm font-medium px-2.5 py-1 rounded-md">Tükendi</span>}
                <FavoriteButton product={{ id, name, price, image }} className="absolute right-3 top-3" />
            </div>
            <div className="flex flex-col flex-1 pt-4">
                <div className="text-sm text-muted">{product.brand}</div>
                <h3 className="text-lg font-semibold leading-snug break-words">
                    <Link href={`/products/${id}`} className="group-hover:underline underline-offset-4 decoration-brand decoration-2">{name}</Link>
                </h3>
                {product.rating && (
                    <div className="flex items-center gap-1.5 mt-1 text-sm text-muted">
                        <StarRating rating={product.rating.average} /> {product.rating.average}
                    </div>
                )}
                <div className="mt-auto pt-3 flex items-center justify-between gap-3">
                    <span className="text-xl font-bold tabular-nums">{formatPrice(price)}</span>
                    <button
                        onClick={() => dispatch(addToCart({ id, name, price, image, quantity: 1 }))}
                        disabled={stock <= 0}
                        aria-label={`${name} ürününü sepete ekle`}
                        className="btn btn-ink !px-4 whitespace-nowrap"
                    >
                        Sepete ekle
                    </button>
                </div>
            </div>
        </article>
    )
}
