import React from 'react'
import { FiMinus, FiPlus } from 'react-icons/fi'

export default function QuantityInput({ name, value, onDecrease, onIncrease }: {
    name: string
    value: number
    onDecrease: () => void
    onIncrease: () => void
}) {
    const button = 'grid place-items-center w-11 h-11 hover:bg-surface'
    return (
        <div className="inline-flex items-center border border-line rounded-lg overflow-hidden bg-white">
            <button type="button" className={button} onClick={onDecrease} aria-label={`${name} adedini azalt`}><FiMinus aria-hidden /></button>
            <span className="w-8 text-center font-semibold tabular-nums">{value}</span>
            <button type="button" className={button} onClick={onIncrease} aria-label={`${name} adedini artır`}><FiPlus aria-hidden /></button>
        </div>
    )
}
