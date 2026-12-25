"use client";

import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/effect-coverflow";
import "swiper/css/pagination";

import {
    EffectCoverflow,
    Pagination,
    Autoplay,
    Navigation,
} from "swiper/modules";

import Link from "next/link";
import type { HeroSlide } from "@/lib/content";

export default function Hero({ slides }: { slides: HeroSlide[] }): React.ReactElement {
    return (
        <section>
            <Swiper
                className="heroSlider"
                effect="coverflow"
                grabCursor={true}
                centeredSlides={true}
                slidesPerView={3}
                coverflowEffect={{
                    rotate: 50,
                    stretch: 0,
                    depth: 100,
                    modifier: 1,
                    slideShadows: true,
                }}
                autoplay={{
                    delay: 2500,
                    disableOnInteraction: false,
                }}

                breakpoints={{
                    0: {
                        slidesPerView: 1,
                    },
                    640: {
                        slidesPerView: 2,
                    },
                    1024: {
                        slidesPerView: 3,
                    },
                }}
                navigation={true}
                pagination={{ clickable: true }}
                loop={true}
                modules={[EffectCoverflow, Pagination, Autoplay, Navigation]}
            >
                {slides.map((slide, index) => (
                    <SwiperSlide key={index}>
                        <Link href={slide.link}>
                            <img src={slide.image} alt={`Slide ${index + 1}`} className="w-full" />
                        </Link>
                    </SwiperSlide>
                ))}
            </Swiper>
        </section>
    );
}
