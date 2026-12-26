import React from 'react'
import { formatPrice } from '@/lib/format'

export interface DaySales {
    /** Short date, such as "5 Ara". */
    label: string
    total: number
    orders: number
}

/** Rounds up to 1, 2, 2.5 or 5 times a power of ten, so that the axis has round numbers. */
function niceMax(value: number) {
    if (value <= 0) return 100
    const power = 10 ** Math.floor(Math.log10(value))
    return ([1, 2, 2.5, 5].find((step) => step * power >= value) ?? 10) * power
}

const axisLabel = (value: number) => `$${value.toLocaleString('tr-TR', { maximumFractionDigits: 1 })}`

/** One bar per day. Values appear on hover, on keyboard focus and in the table below. */
export default function SalesChart({ days }: { days: DaySales[] }) {
    const max = niceMax(Math.max(...days.map((day) => day.total)))

    return (
        <div>
            <div className="flex gap-3">
                <div aria-hidden className="flex flex-col justify-between h-52 text-xs text-muted text-right tabular-nums -translate-y-2">
                    {[max, max / 2, 0].map((value) => <span key={value}>{axisLabel(value)}</span>)}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="relative h-52">
                        {[0, 50, 100].map((top) => <div key={top} aria-hidden className="absolute inset-x-0 border-t border-line" style={{ top: `${top}%` }} />)}
                        <ul className="relative flex h-full" aria-label="Son 30 günün satışları">
                            {days.map((day, index) => (
                                <li key={index} tabIndex={0} aria-label={`${day.label}: ${formatPrice(day.total)}, ${day.orders} sipariş`} className="group relative flex-1 flex items-end justify-center px-px hover:bg-ink/5 focus-visible:bg-ink/5">
                                    {day.total > 0 && <span className="w-full max-w-5 rounded-t-[3px] bg-primary" style={{ height: `max(2px, ${(day.total / max) * 100}%)` }} />}
                                    <span
                                        aria-hidden
                                        className={`pointer-events-none hidden group-hover:block group-focus-visible:block absolute bottom-full mb-1 z-10 bg-surface text-ink border border-line-strong text-sm rounded-md px-2.5 py-1.5 whitespace-nowrap ${index < 5 ? 'left-0' : index > days.length - 6 ? 'right-0' : 'left-1/2 -translate-x-1/2'}`}
                                    >
                                        <b className="block tabular-nums">{formatPrice(day.total)}</b>
                                        {day.label}, {day.orders} sipariş
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div aria-hidden className="flex justify-between text-xs text-muted mt-2">
                        <span>{days[0].label}</span>
                        <span>{days[Math.floor(days.length / 2)].label}</span>
                        <span>{days[days.length - 1].label}</span>
                    </div>
                </div>
            </div>
            <details className="mt-4 text-sm">
                <summary className="text-muted hover:text-ink">Tablo olarak göster</summary>
                <div className="max-h-60 overflow-y-auto mt-2">
                    <table className="w-full text-left tabular-nums [&_td]:py-1 [&_th]:py-1 [&_th]:font-medium">
                        <thead><tr><th>Gün</th><th>Sipariş</th><th className="text-right">Satış</th></tr></thead>
                        <tbody>
                            {days.map((day, index) => <tr key={index} className="border-t border-line"><td>{day.label}</td><td>{day.orders}</td><td className="text-right">{formatPrice(day.total)}</td></tr>)}
                        </tbody>
                    </table>
                </div>
            </details>
        </div>
    )
}
