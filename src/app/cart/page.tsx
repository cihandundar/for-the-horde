"use client";

import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "@/redux/store";
import { removeFromCart, clearCart, increaseQuantity, decreaseQuantity, selectShippingOption, selectCartSummary, setSettings } from "@/redux/features/cardSlice";
import Link from "next/link";
import { FiShoppingBag, FiTrash2 } from "react-icons/fi";
import QuantityInput from "@/components/cart/QuantityInput";
import Notice from "@/components/layout/Notice";
import ProductImage from "@/components/product/ProductImage";
import SpinWheel from "@/components/spin-wheel/SpinWheel";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "react-toastify";
import { startCheckout } from "@/lib/stripe";
import { formatPrice } from "@/lib/format";

export default function CartPage() {
    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter();
    const { status } = useSession();
    const { items: cartItems, selectedShippingId, couponCode, settings } = useSelector((state: RootState) => state.cart);
    const { subtotal, discountAmount, taxAmount, total, shipping } = useSelector(selectCartSummary);
    const [loading, setLoading] = useState(false);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        fetch("/api/settings")
            .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`Status ${response.status}`))))
            .then((data) => {
                dispatch(setSettings(data));
                setReady(true);
            })
            .catch((error) => console.error("Error loading store settings:", error));
    }, [dispatch]);

    const handleCheckout = async () => {
        if (status !== "authenticated") {
            toast.info("Ödeme için lütfen giriş yapın");
            router.push("/signin");
            return;
        }
        if (!selectedShippingId) {
            toast.warn("Lütfen bir kargo yöntemi seçin");
            return;
        }

        setLoading(true);
        try {
            await startCheckout({
                items: cartItems.map(({ id, quantity }) => ({ id, quantity })),
                couponCode,
                shippingId: selectedShippingId,
            });
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Ödeme sırasında bir hata oluştu. Lütfen tekrar deneyin.");
            setLoading(false);
        }
    };

    if (cartItems.length === 0) {
        return (
            <Notice icon={<FiShoppingBag />} title="Sepetiniz boş" text="Eklediğiniz ürünler burada sizi bekler.">
                <Link href="/products" className="btn btn-brand">Ürünlere göz at</Link>
            </Notice>
        );
    }

    const rows = [
        ["Ara toplam", formatPrice(subtotal)],
        ...(discountAmount > 0 ? [["İndirim", `-${formatPrice(discountAmount)}`]] : []),
        ["Vergi", formatPrice(taxAmount)],
        ["Kargo", selectedShippingId ? formatPrice(shipping) : "Yöntem seçin"],
    ];

    return (
        <section className="shell py-10 md:py-14">
            <div className="flex items-end justify-between gap-4 mb-8">
                <h1 className="heading text-3xl md:text-4xl">Sepetim</h1>
                <button onClick={() => dispatch(clearCart())} className="text-muted underline underline-offset-4 hover:text-ink py-2">Sepeti boşalt</button>
            </div>

            <div className="grid lg:grid-cols-[1fr_380px] gap-10 items-start">
                <ul className="border-t border-line">
                    {cartItems.map((item) => (
                        <li key={item.id} className="flex gap-4 md:gap-6 py-6 border-b border-line">
                            <Link href={`/products/${item.id}`} className="shrink-0">
                                <ProductImage src={item.image} alt={item.name} className="w-24 h-24 md:w-32 md:h-32 rounded-xl" />
                            </Link>
                            <div className="flex-1 min-w-0 flex flex-col">
                                <div className="flex flex-wrap justify-between gap-x-6">
                                    <Link href={`/products/${item.id}`} className="text-lg font-semibold break-words min-w-0 hover:underline">{item.name}</Link>
                                    <span className="text-lg font-bold tabular-nums">{formatPrice(item.price * item.quantity)}</span>
                                </div>
                                {item.quantity > 1 && <div className="text-sm text-muted">Adet fiyatı {formatPrice(item.price)}</div>}
                                <div className="flex items-center justify-between gap-4 mt-auto pt-4">
                                    <QuantityInput
                                        name={item.name}
                                        value={item.quantity}
                                        onDecrease={() => dispatch(decreaseQuantity(item.id))}
                                        onIncrease={() => dispatch(increaseQuantity(item.id))}
                                    />
                                    <button
                                        onClick={() => dispatch(removeFromCart(item.id))}
                                        className="grid place-items-center w-11 h-11 rounded-lg text-xl text-muted hover:text-brand hover:bg-surface"
                                        aria-label={`${item.name} ürününü sepetten çıkar`}
                                    >
                                        <FiTrash2 aria-hidden />
                                    </button>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>

                <div className="bg-surface rounded-2xl p-6 flex flex-col gap-4 lg:sticky lg:top-24">
                    <h2 className="text-xl font-semibold">Sipariş özeti</h2>
                    {ready && settings.coupons.length > 0 && <SpinWheel />}
                    <div>
                        <label htmlFor="shippingMethod" className="block font-medium mb-1.5">Kargo yöntemi</label>
                        <select
                            id="shippingMethod"
                            className="field"
                            value={selectedShippingId ?? ""}
                            onChange={(e) => dispatch(selectShippingOption(e.target.value))}
                        >
                            <option value="" disabled>Kargo yöntemi seçin</option>
                            {settings.shippingOptions.map((option) => (
                                <option key={option.id} value={option.id}>{option.name} - {formatPrice(option.price)}</option>
                            ))}
                        </select>
                    </div>
                    <dl className="flex flex-col gap-2 tabular-nums">
                        {rows.map(([label, value]) => (
                            <div key={label} className="flex justify-between gap-4">
                                <dt className="text-muted">{label}</dt>
                                <dd>{value}</dd>
                            </div>
                        ))}
                        <div className="flex justify-between gap-4 text-xl font-bold border-t border-line pt-4 mt-2">
                            <dt>Toplam</dt>
                            <dd>{formatPrice(total)}</dd>
                        </div>
                    </dl>
                    <button onClick={handleCheckout} disabled={loading || !ready || total <= 0} className="btn btn-brand text-lg">
                        {loading ? "İşleniyor..." : "Ödemeye geç"}
                    </button>
                </div>
            </div>
        </section>
    );
}
