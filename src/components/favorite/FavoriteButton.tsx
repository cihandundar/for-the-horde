"use client"
import React from 'react'
import { FiHeart } from 'react-icons/fi'
import { useDispatch, useSelector } from 'react-redux'
import { AppDispatch, RootState } from '@/redux/store'
import { FavoriteProduct, toggleFavorite } from '@/redux/features/favoriteSlice'

export default function FavoriteButton({ product, className = '' }: { product: FavoriteProduct; className?: string }): React.ReactElement {
    const dispatch = useDispatch<AppDispatch>()
    const isActive = useSelector((state: RootState) => state.favorites.favorites.some((item) => item.id === product.id))

    return (
        <button
            type="button"
            aria-pressed={isActive}
            aria-label={isActive ? `${product.name} ürününü favorilerden çıkar` : `${product.name} ürününü favorilere ekle`}
            className={`grid place-items-center w-11 h-11 shrink-0 rounded-full bg-white border border-line text-lg hover:text-bad hover:border-bad ${isActive ? 'text-bad' : ''} ${className}`}
            onClick={() => dispatch(toggleFavorite(product))}
        >
            <FiHeart aria-hidden className={isActive ? 'fill-current pop' : ''} />
        </button>
    )
}
