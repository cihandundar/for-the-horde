"use client"
import Link from 'next/link'
import React from 'react'
import { FiShoppingCart } from 'react-icons/fi'
import { useDispatch } from 'react-redux'
import FavoriteButton from '@/components/favorite/FavoriteButton'
import { addToCart } from '@/redux/features/cardSlice'
import { AppDispatch } from '@/redux/store'
import { FaStar } from 'react-icons/fa'
import type { Product } from '@/types/product'
import Price, { discountPercent } from './Price'
import ProductImage from './ProductImage'

export default function ProductCard({ product }: { product: Product }) {
    const dispatch = useDispatch<AppDispatch>()
    const { id, name, price, oldPrice, stock } = product
    const [image = '', second] = product.images

    return (
        <article className="group relative h-full rounded-2xl bg-white border border-line flex flex-col p-2.5 sm:p-3 transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_-14px_rgb(28_28_33/0.28)]">
            <Link href={`/products/${id}`} tabIndex={-1} aria-hidden className="relative block">
                <ProductImage src={image} alt="" className={`aspect-square rounded-xl ${stock > 0 ? '' : 'opacity-50'}`} />
                {second && stock > 0 && (
                    <ProductImage src={second} alt="" className="absolute inset-0 rounded-xl opacity-0 transition-opacity duration-200 group-hover:opacity-100 max-md:hidden" />
                )}
            </Link>
            <div className="absolute left-4 top-4 flex flex-col items-start gap-1.5 text-xs font-bold pointer-events-none">
                {oldPrice && <span className="bg-bad text-white px-2 py-1 rounded-md">%{discountPercent(price, oldPrice)} indirim</span>}
                {stock <= 0 && <span className="bg-ink text-white px-2 py-1 rounded-md">Tükendi</span>}
            </div>
            <FavoriteButton product={{ id, name, price, image }} className="absolute right-3.5 top-3.5" />

            <div className="flex flex-col flex-1 px-1 pt-3">
                <div className="flex items-center justify-between gap-2 text-sm text-muted">
                    <span className="truncate">{product.brand}</span>
                    {product.rating && (
                        <span className="inline-flex items-center gap-1 shrink-0" aria-label={`5 üzerinden ${product.rating.average} puan, ${product.rating.count} değerlendirme`}>
                            <FaStar aria-hidden className="text-star" /> {product.rating.average}
                        </span>
                    )}
                </div>
                <h3 className="font-semibold leading-snug mt-1 line-clamp-2 break-words">
                    <Link href={`/products/${id}`} className="hover:underline underline-offset-4">{name}</Link>
                </h3>
                {stock > 0 && stock <= 5 && <p className="text-sm font-semibold text-warn mt-1">Son {stock} ürün</p>}
                <div className="mt-auto pt-3 pb-1 flex items-end justify-between gap-2">
                    <Price price={price} oldPrice={oldPrice} className="text-xl" />
                    <button
                        onClick={() => dispatch(addToCart({ id, name, price, image, quantity: 1 }))}
                        disabled={stock <= 0}
                        aria-label={`${name} ürününü sepete ekle`}
                        title="Sepete ekle"
                        className="btn btn-brand shrink-0 w-11 active:scale-90 transition !p-0 text-lg"
                    >
                        <FiShoppingCart aria-hidden />
                    </button>
                </div>
            </div>
        </article>
    )
}
