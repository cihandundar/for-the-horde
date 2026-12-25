"use client"
import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { AppDispatch, RootState } from '@/redux/store'
import { FavoriteProduct, toggleFavorite } from '@/redux/features/favoriteSlice'

export default function FavoriteButton({ product }: { product: FavoriteProduct }): React.ReactElement {
    const dispatch = useDispatch<AppDispatch>()
    const isActive = useSelector((state: RootState) => state.favorites.favorites.some((item) => item.id === product.id))

    return (
        <button
            type="button"
            aria-pressed={isActive}
            aria-label={isActive ? `Remove ${product.name} from favorites` : `Add ${product.name} to favorites`}
            className={`heart-sprite shrink-0 ${isActive ? 'is-active' : ''}`}
            onClick={() => dispatch(toggleFavorite(product))}
        />
    )
}
