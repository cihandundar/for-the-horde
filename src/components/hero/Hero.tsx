"use client";

import Link from "next/link";
import React from "react";
import { Autoplay, EffectFade, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/effect-fade";
import "swiper/css/pagination";
import type { SiteContent } from "@/lib/content";

export default function Hero({ hero, slides }: { hero: SiteContent["hero"]; slides: SiteContent["heroSlides"] }): React.ReactElement {
    return (
        <section className="bg-ink text-white overflow-hidden">
            <div className={`shell grid items-center gap-10 py-10 md:py-16 ${slides.length > 0 ? "lg:grid-cols-[1.15fr_1fr]" : ""}`}>
                <div className="lg:pr-6">
                    <h1 className="heading text-[clamp(2.5rem,5.6vw,4.75rem)] text-gold">{hero.title}</h1>
                    <p className="text-lg md:text-xl text-white/80 mt-6 max-w-[34ch]">{hero.text}</p>
                    {hero.buttonText && (
                        <Link href={hero.buttonLink} className="btn btn-brand text-lg mt-8 !px-8 !min-h-13">{hero.buttonText}</Link>
                    )}
                </div>
                {slides.length > 0 && (
                    <div className="min-w-0 w-full max-w-[520px] mx-auto">
                        <Swiper
                            className="heroSlider"
                            modules={[Autoplay, EffectFade, Pagination]}
                            effect="fade"
                            loop={slides.length > 1}
                            autoplay={{ delay: 4500, disableOnInteraction: true, pauseOnMouseEnter: true }}
                            pagination={{ clickable: true }}
                        >
                            {slides.map((slide, index) => (
                                <SwiperSlide key={index}>
                                    <Link href={slide.link}>
                                        <img src={slide.image} alt={`Kampanya ${index + 1}`} className="w-full aspect-square object-contain rounded-2xl bg-white" />
                                    </Link>
                                </SwiperSlide>
                            ))}
                        </Swiper>
                    </div>
                )}
            </div>
        </section>
    );
}
