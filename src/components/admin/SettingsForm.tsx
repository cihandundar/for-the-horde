"use client"
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { FiTrash2 } from 'react-icons/fi'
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
            toast.success('Kaydedildi')
            router.refresh()
        } catch (error) {
            toast.error(errorMessage(error))
        } finally {
            setSaving(false)
        }
    }

    const removeButton = (onClick: () => void, label: string) => (
        <button type="button" onClick={onClick} aria-label={label} className="shrink-0 grid place-items-center w-11 h-11 rounded-lg text-lg text-red-700 hover:bg-surface"><FiTrash2 aria-hidden /></button>
    )

    return (
        <form onSubmit={submit} className="flex flex-col gap-6 max-w-3xl">
            <div className="panel p-5 md:p-6">
                <label htmlFor="tax" className="block text-lg font-semibold mb-3">Vergi oranı (%)</label>
                <input id="tax" type="number" min={0} max={100} step="0.01" required value={taxPercent}
                    onChange={(e) => setState({ ...state, taxPercent: e.target.value })} className={inputClass} />
            </div>

            <fieldset className="panel p-5 md:p-6 flex flex-col gap-3">
                <legend className="sr-only">Kargo yöntemleri</legend>
                <h2 aria-hidden className="text-lg font-semibold">Kargo yöntemleri <span className="font-normal text-muted text-base">ad ve ücret (USD)</span></h2>
                {shipping.map((option, index) => (
                    <div key={option.id} className="flex gap-3 items-center">
                        <input aria-label="Kargo yöntemi adı" required value={option.name} className={inputClass}
                            onChange={(e) => setState({ ...state, shipping: replaceAt(shipping, index, { name: e.target.value }) })} />
                        <input aria-label="Kargo ücreti (dolar)" type="number" min={0} step="0.01" required value={option.price} className={inputClass}
                            onChange={(e) => setState({ ...state, shipping: replaceAt(shipping, index, { price: e.target.value }) })} />
                        {removeButton(() => setState({ ...state, shipping: shipping.filter((_, i) => i !== index) }), `${option.name}: kaldır`)}
                    </div>
                ))}
                <button type="button" className={`${secondaryButton} self-start`}
                    onClick={() => setState({ ...state, shipping: [...shipping, { id: crypto.randomUUID(), name: '', price: '0' }] })}>
                    Kargo yöntemi ekle
                </button>
            </fieldset>

            <fieldset className="panel p-5 md:p-6 flex flex-col gap-3">
                <legend className="sr-only">Kuponlar</legend>
                <h2 aria-hidden className="text-lg font-semibold">Kuponlar <span className="font-normal text-muted text-base">kod ve indirim (%)</span></h2>
                <p className="text-sm text-muted">Sepetteki indirim çarkının dilimleri. Kupon yoksa çark gizlenir.</p>
                {coupons.map((coupon, index) => (
                    <div key={index} className="flex gap-3 items-center">
                        <input aria-label="Kupon kodu" required value={coupon.code} className={`${inputClass} uppercase`}
                            onChange={(e) => setState({ ...state, coupons: replaceAt(coupons, index, { code: e.target.value }) })} />
                        <input aria-label="Kupon indirimi (yüzde)" type="number" min={1} max={90} step="1" required value={coupon.percent} className={inputClass}
                            onChange={(e) => setState({ ...state, coupons: replaceAt(coupons, index, { percent: e.target.value }) })} />
                        {removeButton(() => setState({ ...state, coupons: coupons.filter((_, i) => i !== index) }), `${coupon.code}: kaldır`)}
                    </div>
                ))}
                <button type="button" className={`${secondaryButton} self-start`}
                    onClick={() => setState({ ...state, coupons: [...coupons, { code: '', percent: '10' }] })}>
                    Kupon ekle
                </button>
            </fieldset>

            <button type="submit" disabled={saving} className={`${primaryButton} self-start`}>{saving ? 'Kaydediliyor...' : 'Kaydet'}</button>
        </form>
    )
}
