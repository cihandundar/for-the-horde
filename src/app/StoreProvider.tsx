'use client'
import { useEffect, useState } from 'react'
import { Provider } from 'react-redux'
import { hydrateCart } from '../redux/features/cardSlice'
import { setFavorites } from '../redux/features/favoriteSlice'
import { makeStore } from '../redux/store'

const CART_KEY = 'cartItems'
const FAVORITES_KEY = 'favorites'

const readList = (key: string) => {
    try {
        const value = JSON.parse(localStorage.getItem(key) ?? '[]')
        // Entries marked "api" came from the old external product API and can no longer be bought.
        return Array.isArray(value) ? value.filter((item) => item?.id && item.source !== 'api') : []
    } catch {
        return []
    }
}

export default function StoreProvider({
    children,
}: {
    children: React.ReactNode
}) {
    const [store] = useState(makeStore)

    // Saved data is loaded after mount so the first client render matches the server HTML.
    useEffect(() => {
        store.dispatch(hydrateCart(readList(CART_KEY)))
        store.dispatch(setFavorites(readList(FAVORITES_KEY)))

        let { cart: { items }, favorites: { favorites } } = store.getState()
        return store.subscribe(() => {
            const state = store.getState()
            if (state.cart.items !== items) {
                items = state.cart.items
                localStorage.setItem(CART_KEY, JSON.stringify(items))
            }
            if (state.favorites.favorites !== favorites) {
                favorites = state.favorites.favorites
                localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites))
            }
        })
    }, [store])

    return <Provider store={store}>{children}</Provider>
}
