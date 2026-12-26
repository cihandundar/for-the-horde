"use client";

import React, { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { applyCoupon } from "@/redux/features/cardSlice";
import type { Coupon } from "@/lib/pricing";
import { FiX } from "react-icons/fi";
import { RootState } from "@/redux/store";

const COLORS = ["#c80927", "#1c1c21", "#2450c4", "#0b7350", "#6d35b8", "#a34700"];

export default function SpinWheel() {
    const dispatch = useDispatch();
    const coupons = useSelector((state: RootState) => state.cart.settings.coupons);
    const discount = useSelector((state: RootState) => state.cart.discount);

    const [isOpen, setIsOpen] = useState(false);
    const [spinning, setSpinning] = useState(false);
    const [resultCoupon, setResultCoupon] = useState<null | Coupon>(null);
    const [hasSpun, setHasSpun] = useState(false);
    const wheelRef = useRef<HTMLDivElement>(null);


    useEffect(() => {
        const savedHasSpun = localStorage.getItem("hasSpunWheel");
        const savedCoupon = localStorage.getItem("wonCouponCode");
        if (savedHasSpun === "true" && savedCoupon) {
            const coupon = coupons.find(c => c.code === savedCoupon);
            if (coupon) {
                setHasSpun(true);
                setResultCoupon(coupon);
                dispatch(applyCoupon(coupon.code));
            }
        }
    }, [dispatch, coupons]);

    useEffect(() => {
        document.body.style.overflow = isOpen ? "hidden" : "";
        return () => { document.body.style.overflow = ""; };
    }, [isOpen]);

    const openModal = () => {
        if (hasSpun) return;
        setIsOpen(true);
        setResultCoupon(null);
    };

    const closeModal = () => {
        if (spinning) return;
        setIsOpen(false);
    };

    const spin = () => {
        if (spinning || hasSpun) return;
        setSpinning(true);
        setResultCoupon(null);

        const randomIndex = Math.floor(Math.random() * coupons.length);
        const wonCoupon = coupons[randomIndex];

        const degreesPerSlice = 360 / coupons.length;
        const fullRotations = 5;
        // Slices start at 12 o'clock, so turn the wheel back until the won slice is under the pointer.
        const finalDegree = 360 - (randomIndex * degreesPerSlice + degreesPerSlice / 2);
        const targetDegree = fullRotations * 360 + finalDegree;

        if (wheelRef.current) {
            wheelRef.current.style.transition = "none";
            wheelRef.current.style.transform = `rotate(0deg)`;

            setTimeout(() => {
                if (wheelRef.current) {
                    wheelRef.current.style.transition = "transform 4s ease-out";
                    wheelRef.current.style.transform = `rotate(${targetDegree}deg)`;
                }
            }, 20);
        }

        setTimeout(() => {
            setSpinning(false);
            setResultCoupon(wonCoupon);
            setHasSpun(true);
            dispatch(applyCoupon(wonCoupon.code));

            localStorage.setItem("hasSpunWheel", "true");
            localStorage.setItem("wonCouponCode", wonCoupon.code);

            if (wheelRef.current) {
                wheelRef.current.style.transition = "none";
                wheelRef.current.style.transform = `rotate(${finalDegree}deg)`;
            }

            setTimeout(() => setIsOpen(false), 3000);
        }, 4020);
    };

    if (hasSpun && !isOpen) {
        return (
            <div className="p-4 bg-white border border-line rounded-lg font-medium">
                <b>{resultCoupon?.code}</b> koduyla %{discount} indiriminiz var
            </div>
        );
    }

    if (!isOpen) {
        return (
            <button
                onClick={openModal}
                className="btn btn-outline"
            >
                Çarkı çevirin, indirim kazanın
            </button>
        );
    }

    return (
        <>
            <div onClick={closeModal} className="fixed inset-0 bg-[rgba(0,0,0,0.5)] z-40"></div>

            <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
                <div
                    onClick={(e) => e.stopPropagation()}
                    className="bg-white rounded-2xl p-6 max-w-md w-full flex flex-col items-center"
                    role="dialog"
                    aria-modal="true"
                    aria-label="İndirim çarkı"
                >
                    <button
                        onClick={closeModal}
                        className="self-end grid place-items-center w-11 h-11 rounded-lg text-2xl hover:bg-surface"
                        aria-label="Kapat"
                        disabled={spinning}
                    >
                        <FiX aria-hidden />
                    </button>

                    <div aria-hidden className="text-2xl leading-none text-brand">▼</div>
                    <div
                        ref={wheelRef}
                        className="w-64 h-64 rounded-full border-4 border-ink relative"
                        style={{
                            background: `conic-gradient(${coupons
                                .map((_, i) => `${i === coupons.length - 1 && i % COLORS.length === 0 && i > 0 ? "#5f616b" : COLORS[i % COLORS.length]} ${(i * 100) / coupons.length}% ${((i + 1) * 100) / coupons.length}%`)
                                .join(", ")})`,
                        }}
                    >
                        {coupons.map((c, i) => {
                            const rotation = (360 / coupons.length) * i + (360 / coupons.length) / 2 - 90;
                            return (
                                <div
                                    key={c.code}
                                    style={{
                                        position: "absolute",
                                        top: "50%",
                                        left: "50%",
                                        width: "50%",
                                        height: 20,
                                        transformOrigin: "0% 50%",
                                        transform: `rotate(${rotation}deg) translateX(50%)`,
                                        color: "#fff",
                                        fontWeight: "bold",
                                        fontSize: 15,
                                    }}
                                >
                                    %{c.percent}
                                </div>
                            );
                        })}
                    </div>

                    <button
                        onClick={spin}
                        disabled={spinning || hasSpun}
                        className="btn btn-brand mt-6"
                    >
                        {spinning ? "Çark dönüyor..." : "Çarkı çevir"}
                    </button>

                    {resultCoupon && (
                        <div className="mt-4 text-center text-lg" role="status">
                            %{resultCoupon.percent} indirim kazandınız. Kod: <b>{resultCoupon.code}</b>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
