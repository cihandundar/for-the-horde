import React from 'react'
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import type { Swiper } from 'swiper/types'

const button = 'grid place-items-center w-11 h-11 rounded-full border border-line bg-white text-xl transition-colors hover:not-disabled:bg-primary hover:not-disabled:text-white hover:not-disabled:border-primary disabled:opacity-40 disabled:cursor-default'

/** Previous and next buttons for a slider. Hidden when every slide is already visible. */
export default function SliderButtons({ swiper, edges, name }: { swiper: Swiper | null; edges: Edges; name: string }) {
    if (!swiper || (edges.start && edges.end)) return null
    return (
        <div className="flex gap-2 max-md:hidden">
            <button type="button" onClick={() => swiper.slidePrev()} disabled={edges.start} aria-label={`${name}: önceki`} className={button}><FiChevronLeft aria-hidden /></button>
            <button type="button" onClick={() => swiper.slideNext()} disabled={edges.end} aria-label={`${name}: sonraki`} className={button}><FiChevronRight aria-hidden /></button>
        </div>
    )
}

export interface Edges { start: boolean; end: boolean }

/** Swiper props that keep the buttons up to date. */
export function useSlider() {
    const [swiper, setSwiper] = React.useState<Swiper | null>(null)
    const [edges, setEdges] = React.useState<Edges>({ start: true, end: true })
    const update = (current: Swiper) => setEdges({ start: current.isBeginning, end: current.isEnd })
    return {
        swiper,
        edges,
        events: {
            onSwiper: (current: Swiper) => { setSwiper(current); update(current) },
            onSlideChange: update,
            onReachEnd: update,
            onFromEdge: update,
            onResize: update,
            onSlidesLengthChange: update,
        },
    }
}
