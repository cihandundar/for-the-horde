"use client"
import React, { useState } from 'react'
import { FiShoppingCart } from 'react-icons/fi'
import { useDispatch } from 'react-redux'
import QuantityInput from '@/components/cart/QuantityInput'
import FavoriteButton from '@/components/favorite/FavoriteButton'
import { addToCart } from '@/redux/features/cardSlice'
import { AppDispatch } from '@/redux/store'
import type { Product } from '@/types/product'

/** Quantity, "Add to cart" and favorite on the product page. */
export default function ProductActions({ product }: { product: Product }) {
    const dispatch = useDispatch<AppDispatch>()
    const [quantity, setQuantity] = useState(1)
    const { id, name, price, stock } = product
    const image = product.images[0] ?? ''

    return (
        <div className="flex flex-wrap items-center gap-3">
            {stock > 0 && (
                <QuantityInput
                    name={name}
                    value={quantity}
                    onDecrease={() => setQuantity(Math.max(1, quantity - 1))}
                    onIncrease={() => setQuantity(Math.min(stock, quantity + 1))}
                />
            )}
            <button
                onClick={() => dispatch(addToCart({ id, name, price, image, quantity }))}
                disabled={stock <= 0}
                className="btn btn-brand flex-1 min-w-44 !min-h-12"
            >
                <FiShoppingCart aria-hidden />
                {stock > 0 ? 'Sepete ekle' : 'Tükendi'}
            </button>
            <FavoriteButton product={{ id, name, price, image }} />
        </div>
    )
}
