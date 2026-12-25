"use client"
import React from 'react'
import { useDispatch } from 'react-redux'
import FavoriteButton from '@/components/favorite/FavoriteButton'
import { addToCart } from '@/redux/features/cardSlice'
import { AppDispatch } from '@/redux/store'
import type { Product } from '@/types/product'

export default function ProductActions({ product }: { product: Product }) {
    const dispatch = useDispatch<AppDispatch>()
    const { id, name, price, stock } = product
    const image = product.images[0] ?? ''

    return (
        <div className="flex w-full items-center">
            <button
                onClick={() => dispatch(addToCart({ id, name, price, image, quantity: 1 }))}
                disabled={stock <= 0}
                className="w-full bg-green-500 py-3 font-bold shadow-lg rounded-lg cursor-pointer hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-300"
            >
                {stock > 0 ? 'Add to Cart' : 'Out of Stock'}
            </button>
            <FavoriteButton product={{ id, name, price, image }} />
        </div>
    )
}
