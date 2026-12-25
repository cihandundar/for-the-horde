"use client"
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { toast } from 'react-toastify'
import type { StoreSettings } from '@/lib/pricing'
import { adminRequest, errorMessage } from './request'
import { inputClass, primaryButton, secondaryButton } from './ui'

// Numbers are kept as text while editing so that a field can be empty for a moment.
const toState = (settings: StoreSettings) => ({
    taxPercent: String(settings.taxPercent),
    shipping: settings.shippingOptions.map((option) => ({ ...option, price: String(option.price) })),
    coupons: settings.coupons.map((coupon) => ({ ...coupon, percent: String(coupon.percent) })),
})

const replaceAt = <T,>(list: T[], index: number, change: Partial<T>) =>
    list.map((item, i) => (i === index ? { ...item, ...change } : item))

export default function SettingsForm({ settings }: { settings: StoreSettings }) {
    const router = useRouter()
    const [state, setState] = useState(() => toState(settings))
    const [saving, setSaving] = useState(false)
    const { taxPercent, shipping, coupons } = state

    const submit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        try {
            await adminRequest('settings', 'PUT', {
                taxPercent: Number(taxPercent),
                shippingOptions: shipping.map((option) => ({ ...option, price: Number(option.price) })),
                coupons: coupons.map((coupon) => ({ ...coupon, percent: Number(coupon.percent) })),
            })
            toast.success('Saved')
            router.refresh()
        } catch (error) {
            toast.error(errorMessage(error))
        } finally {
            setSaving(false)
        }
    }

    const removeButton = (onClick: () => void, label: string) => (
        <button type="button" onClick={onClick} aria-label={label} className="text-red-600 cursor-pointer">Remove</button>
    )

    return (
        <form onSubmit={submit} className="bg-white rounded-lg shadow p-6 flex flex-col gap-8 max-w-3xl">
            <div>
                <label htmlFor="tax" className="block font-medium mb-1">Tax (%)</label>
                <input id="tax" type="number" min={0} max={100} step="0.01" required value={taxPercent}
                    onChange={(e) => setState({ ...state, taxPercent: e.target.value })} className={inputClass} />
            </div>

            <fieldset className="flex flex-col gap-3">
                <legend className="font-medium mb-2">Shipping methods</legend>
                {shipping.map((option, index) => (
                    <div key={option.id} className="flex gap-3 items-center">
                        <input aria-label="Shipping method name" required value={option.name} className={inputClass}
                            onChange={(e) => setState({ ...state, shipping: replaceAt(shipping, index, { name: e.target.value }) })} />
                        <input aria-label="Shipping price in dollars" type="number" min={0} step="0.01" required value={option.price} className={inputClass}
                            onChange={(e) => setState({ ...state, shipping: replaceAt(shipping, index, { price: e.target.value }) })} />
                        {removeButton(() => setState({ ...state, shipping: shipping.filter((_, i) => i !== index) }), `Remove ${option.name}`)}
                    </div>
                ))}
                <button type="button" className={`${secondaryButton} self-start`}
                    onClick={() => setState({ ...state, shipping: [...shipping, { id: crypto.randomUUID(), name: '', price: '0' }] })}>
                    Add shipping method
                </button>
            </fieldset>

            <fieldset className="flex flex-col gap-3">
                <legend className="font-medium mb-2">Coupons</legend>
                <p className="text-sm text-gray-500">These are the slices of the discount wheel in the cart. Without coupons the wheel is hidden.</p>
                {coupons.map((coupon, index) => (
                    <div key={index} className="flex gap-3 items-center">
                        <input aria-label="Coupon code" required value={coupon.code} className={`${inputClass} uppercase`}
                            onChange={(e) => setState({ ...state, coupons: replaceAt(coupons, index, { code: e.target.value }) })} />
                        <input aria-label="Coupon discount in percent" type="number" min={1} max={90} step="1" required value={coupon.percent} className={inputClass}
                            onChange={(e) => setState({ ...state, coupons: replaceAt(coupons, index, { percent: e.target.value }) })} />
                        {removeButton(() => setState({ ...state, coupons: coupons.filter((_, i) => i !== index) }), `Remove ${coupon.code}`)}
                    </div>
                ))}
                <button type="button" className={`${secondaryButton} self-start`}
                    onClick={() => setState({ ...state, coupons: [...coupons, { code: '', percent: '10' }] })}>
                    Add coupon
                </button>
            </fieldset>

            <button type="submit" disabled={saving} className={`${primaryButton} self-start`}>{saving ? 'Saving...' : 'Save'}</button>
        </form>
    )
}
