"use client"
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useRef } from 'react'
import { FiCheckCircle, FiTrash2, FiX } from 'react-icons/fi'
import { useDispatch, useSelector } from 'react-redux'
import ProductImage from '@/components/product/ProductImage'
import { formatPrice } from '@/lib/format'
import { closeDrawer, decreaseQuantity, increaseQuantity, removeFromCart, selectCartSummary } from '@/redux/features/cardSlice'
import { AppDispatch, RootState } from '@/redux/store'
import QuantityInput from './QuantityInput'

/** Opens when a product is added to the cart. */
export default function CartDrawer() {
    const dispatch = useDispatch<AppDispatch>()
    const { items, drawerOpen } = useSelector((state: RootState) => state.cart)
    const { subtotal } = useSelector(selectCartSummary)
    const pathname = usePathname()
    const dialog = useRef<HTMLDialogElement>(null)
    const close = () => dispatch(closeDrawer())

    useEffect(() => {
        if (drawerOpen) dialog.current?.showModal()
        else dialog.current?.close()
        document.documentElement.style.overflow = drawerOpen ? 'hidden' : ''
        return () => { document.documentElement.style.overflow = '' }
    }, [drawerOpen])

    useEffect(() => { dispatch(closeDrawer()) }, [pathname, dispatch])

    return (
        <dialog ref={dialog} aria-label="Sepet" className="drawer" onClose={close} onClick={(e) => e.target === dialog.current && close()}>
            <div className="h-full flex flex-col">
                <div className="flex items-center justify-between gap-4 px-5 h-16 border-b border-line shrink-0">
                    <h2 className="font-bold text-lg flex items-center gap-2"><FiCheckCircle aria-hidden className="text-good" /> Sepetinize eklendi</h2>
                    <button onClick={close} aria-label="Sepeti kapat" className="grid place-items-center w-11 h-11 -mr-2.5 rounded-lg text-xl hover:bg-surface"><FiX aria-hidden /></button>
                </div>
                {items.length === 0
                    ? <p className="flex-1 grid place-items-center text-muted">Sepetiniz boş.</p>
                    : (
                        <ul className="flex-1 overflow-y-auto px-5 divide-y divide-line">
                            {items.map((item) => (
                                <li key={item.id} className="flex gap-4 py-4">
                                    <ProductImage src={item.image} alt="" className="w-20 h-20 shrink-0 rounded-lg" />
                                    <div className="flex-1 min-w-0">
                                        <Link href={`/products/${item.id}`} className="font-semibold leading-snug line-clamp-2 hover:underline">{item.name}</Link>
                                        <div className="font-bold tabular-nums mt-0.5">{formatPrice(item.price * item.quantity)}</div>
                                        <div className="flex items-center justify-between mt-2">
                                            <QuantityInput name={item.name} value={item.quantity} onDecrease={() => dispatch(decreaseQuantity(item.id))} onIncrease={() => dispatch(increaseQuantity(item.id))} />
                                            <button onClick={() => dispatch(removeFromCart(item.id))} aria-label={`${item.name} ürününü sepetten çıkar`} className="grid place-items-center w-11 h-11 rounded-lg text-lg text-muted hover:bg-surface hover:text-bad"><FiTrash2 aria-hidden /></button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                <div className="p-5 border-t border-line shrink-0">
                    <div className="flex justify-between text-lg font-bold"><span>Ara toplam</span><span className="tabular-nums">{formatPrice(subtotal)}</span></div>
                    <p className="text-sm text-muted mt-1">Vergi ve kargo sepette hesaplanır.</p>
                    <Link href="/cart" onClick={close} className="btn btn-brand w-full mt-4 !min-h-12">Sepete git</Link>
                    <button onClick={close} className="btn w-full mt-2 hover:bg-surface">Alışverişe devam et</button>
                </div>
            </div>
        </dialog>
    )
}
