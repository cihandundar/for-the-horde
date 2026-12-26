"use client";

import Link from "next/link";
import React from "react";
import { FiArrowRight } from "react-icons/fi";
import { Autoplay, EffectFade, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/effect-fade";
import "swiper/css/pagination";
import type { Banner, BannerTheme, HeroSlide } from "@/lib/content";

export const BANNER_CLASS: Record<BannerTheme, string> = {
    dark: "on-dark bg-ink text-white",
    gold: "bg-gold text-on-gold",
    light: "bg-surface text-ink",
};

function Slide({ slide }: { slide: HeroSlide }) {
    if (!slide.title) {
        return <Link href={slide.link} className="block h-full"><img src={slide.image} alt="Kampanya" className="w-full h-full object-cover" /></Link>;
    }
    return (
        <div className={`h-full grid sm:grid-cols-[1.05fr_1fr] items-center gap-6 px-6 pt-9 pb-14 sm:px-10 lg:px-14 ${BANNER_CLASS[slide.theme] ?? BANNER_CLASS.dark}`}>
            <div>
                <h2 className="heading text-[2rem] sm:text-4xl xl:text-5xl">{slide.title}</h2>
                {slide.text && <p className="sm:text-lg opacity-85 mt-4 max-w-[34ch]">{slide.text}</p>}
                {slide.buttonText && (
                    <Link href={slide.link} className={`btn mt-7 !px-6 !min-h-12 ${slide.theme === "gold" ? "btn-ink" : "btn-brand"}`}>
                        {slide.buttonText} <FiArrowRight aria-hidden />
                    </Link>
                )}
            </div>
            <img src={slide.image} alt="" className="w-full h-52 sm:h-80 xl:h-[22rem] object-contain" />
        </div>
    );
}

function Tile({ banner }: { banner: Banner }) {
    return (
        <Link href={banner.link} className={`group relative overflow-hidden rounded-2xl p-6 min-h-44 flex items-center ${BANNER_CLASS[banner.theme] ?? BANNER_CLASS.light}`}>
            <div className="relative z-10 w-[45%]">
                <h2 className="heading text-xl xl:text-2xl">{banner.title}</h2>
                {banner.text && <p className="text-sm opacity-85 mt-1.5">{banner.text}</p>}
                <span className="inline-flex items-center gap-1.5 font-bold text-sm mt-4 group-hover:underline underline-offset-4">İncele <FiArrowRight aria-hidden /></span>
            </div>
            <img src={banner.image} alt="" className="absolute right-3 top-1/2 -translate-y-1/2 w-[48%] h-[78%] object-contain transition-transform duration-300 group-hover:scale-105" />
        </Link>
    );
}

export default function Hero({ slides, banners }: { slides: HeroSlide[]; banners: Banner[] }): React.ReactElement | null {
    if (slides.length === 0 && banners.length === 0) return null;
    return (
        <section aria-label="Öne çıkanlar" className={`shell pt-4 md:pt-6 grid gap-4 ${slides.length > 0 && banners.length > 0 ? "lg:grid-cols-[2.1fr_1fr]" : ""}`}>
            {slides.length > 0 && (
                <div className="min-w-0 rounded-2xl overflow-hidden min-h-[27rem]">
                    <Swiper
                        className="heroSlider"
                        modules={[Autoplay, EffectFade, Pagination]}
                        effect="fade"
                        fadeEffect={{ crossFade: true }}
                        loop={slides.length > 1}
                        autoplay={slides.length > 1 && { delay: 6000, disableOnInteraction: true, pauseOnMouseEnter: true }}
                        pagination={{ clickable: true }}
                    >
                        {slides.map((slide, index) => <SwiperSlide key={index} style={{ height: "auto" }}><Slide slide={slide} /></SwiperSlide>)}
                    </Swiper>
                </div>
            )}
            {banners.length > 0 && (
                <div className={`grid gap-4 sm:grid-cols-2 ${slides.length > 0 ? "lg:grid-cols-1" : ""}`}>
                    {banners.map((banner, index) => <Tile key={index} banner={banner} />)}
                </div>
            )}
        </section>
    );
}
