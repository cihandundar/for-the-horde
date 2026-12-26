"use client";

import Link from "next/link";
import React from "react";
import { FiArrowRight } from "react-icons/fi";
import { Autoplay, EffectFade, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/pagination";
import type { Banner, BannerTheme, HeroSlide } from "@/lib/content";

export const BANNER_CLASS: Record<BannerTheme, string> = {
    red: "on-dark bg-primary text-white",
    blue: "bg-tint-blue text-ink",
    green: "bg-tint-green text-ink",
    pink: "bg-tint-pink text-ink",
    purple: "bg-tint-purple text-ink",
    gold: "bg-tint-yellow text-ink",
    light: "bg-white text-ink",
    dark: "on-dark bg-ink text-white",
};

function Slide({ slide }: { slide: HeroSlide }) {
    if (!slide.title) {
        return <Link href={slide.link} className="block h-full"><img src={slide.image} alt="Kampanya" className="w-full h-full object-cover" /></Link>;
    }
    return (
        <div className={`h-full grid sm:grid-cols-2 items-center gap-6 px-6 pt-9 pb-14 sm:px-10 lg:px-14 ${BANNER_CLASS[slide.theme] ?? BANNER_CLASS.blue}`}>
            <div className="hero-text">
                <h2 className="heading text-[2.25rem] sm:text-5xl xl:text-[3.5rem] !leading-[1.05]">{slide.title}</h2>
                {slide.text && <p className="sm:text-lg opacity-85 mt-4 max-w-[34ch]">{slide.text}</p>}
                {slide.buttonText && (
                    <Link href={slide.link} className={`btn mt-7 !px-7 !min-h-13 ${slide.theme === "red" ? "bg-white text-ink hover:bg-white/90" : "btn-brand"}`}>
                        {slide.buttonText} <FiArrowRight aria-hidden />
                    </Link>
                )}
            </div>
            <img src={slide.image} alt="" className="hero-image w-full h-52 sm:h-80 xl:h-[25rem] object-contain" />
        </div>
    );
}

function Tile({ banner }: { banner: Banner }) {
    return (
        <Link href={banner.link} className={`group relative overflow-hidden rounded-3xl p-6 min-h-48 flex items-center ${BANNER_CLASS[banner.theme] ?? BANNER_CLASS.light}`}>
            <div className="relative z-10 w-[45%]">
                <h2 className="heading text-xl xl:text-2xl">{banner.title}</h2>
                {banner.text && <p className="text-sm opacity-85 mt-1.5">{banner.text}</p>}
                <span className="inline-flex items-center gap-1.5 font-bold text-sm mt-4 group-hover:underline underline-offset-4">İncele <FiArrowRight aria-hidden /></span>
            </div>
            <img src={banner.image} alt="" className="absolute right-3 top-1/2 -translate-y-1/2 w-[50%] h-[84%] object-contain transition-transform duration-500 ease-out group-hover:scale-110 group-hover:-rotate-2" />
        </Link>
    );
}

export default function Hero({ slides, banners }: { slides: HeroSlide[]; banners: Banner[] }): React.ReactElement | null {
    if (slides.length === 0 && banners.length === 0) return null;
    return (
        <section aria-label="Öne çıkanlar" className={`shell pt-4 md:pt-6 grid gap-4 ${slides.length > 0 && banners.length > 0 ? "lg:grid-cols-[2.1fr_1fr]" : ""}`}>
            {slides.length > 0 && (
                <div className="min-w-0 rounded-3xl overflow-hidden min-h-[29rem]">
                    <Swiper
                        className="heroSlider"
                        modules={[Autoplay, EffectFade, Pagination]}
                        effect="fade"
                        fadeEffect={{ crossFade: true }}
                        loop={slides.length > 1}
                        autoplay={slides.length > 1 && { delay: 6000, disableOnInteraction: true, pauseOnMouseEnter: true }}
                        pagination={{ clickable: true }}
                        onSwiper={(swiper) => {
                            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) swiper.autoplay?.stop();
                        }}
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
