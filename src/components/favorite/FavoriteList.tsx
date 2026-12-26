"use client"
import Link from 'next/link'
import React from 'react'
import { FiShoppingCart, FiTrash2 } from 'react-icons/fi'
import { useDispatch, useSelector } from 'react-redux'
import ProductImage from '@/components/product/ProductImage'
import { formatPrice } from '@/lib/format'
import { addToCart } from '@/redux/features/cardSlice'
import { removeFromFavorites } from '@/redux/features/favoriteSlice'
import { AppDispatch, RootState } from '@/redux/store'

export default function FavoriteList() {
    const favorites = useSelector((state: RootState) => state.favorites.favorites)
    const dispatch = useDispatch<AppDispatch>()

    if (favorites.length === 0) return <p className="text-muted">Henüz favoriniz yok. Bir ürünün kalbine dokunun, burada saklansın.</p>

    return (
        <ul className="grid sm:grid-cols-[repeat(auto-fill,minmax(19rem,1fr))] gap-4">
            {favorites.map(({ id, name, price, image }) => (
                <li key={id} className="panel flex gap-4 p-3">
                    <Link href={`/products/${id}`} className="shrink-0"><ProductImage src={image} alt="" className="w-24 h-24 rounded-lg" /></Link>
                    <div className="flex-1 min-w-0 flex flex-col">
                        <Link href={`/products/${id}`} className="font-semibold line-clamp-2 hover:underline">{name}</Link>
                        <span className="font-bold tabular-nums">{formatPrice(price)}</span>
                        <div className="flex gap-2 mt-auto pt-2">
                            <button onClick={() => dispatch(addToCart({ id, name, price, image, quantity: 1 }))} className="btn btn-brand flex-1 !px-3 text-sm"><FiShoppingCart aria-hidden /> Sepete ekle</button>
                            <button onClick={() => dispatch(removeFromFavorites(id))} aria-label={`${name} ürününü favorilerden çıkar`} className="btn btn-outline !px-3"><FiTrash2 aria-hidden /></button>
                        </div>
                    </div>
                </li>
            ))}
        </ul>
    )
}
