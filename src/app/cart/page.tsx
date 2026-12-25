"use client";

import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "@/redux/store";
import { removeFromCart, clearCart, increaseQuantity, decreaseQuantity, selectShippingOption, selectCartSummary, setSettings } from "@/redux/features/cardSlice";
import Link from "next/link";
import { FaRegTrashAlt, FaCartArrowDown } from "react-icons/fa";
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
            toast.info("Please log in to check out");
            router.push("/signin");
            return;
        }
        if (!selectedShippingId) {
            toast.warn("Please select a shipping method");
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
            toast.error(error instanceof Error ? error.message : "An error occurred during checkout. Please try again.");
            setLoading(false);
        }
    };

    return (
        <section className="py-10 container max-w-screen-xl mx-auto">

            {cartItems.length === 0 ? (
                <section className="flex flex-col items-center gap-5">
                    <FaCartArrowDown className="text-5xl" />
                    <div className="font-bold text-2xl">Your cart is currently empty</div>
                    <Link href={"/products"} className="text-gray text-xl">
                        Start Shopping
                    </Link>
                </section>
            ) : (
                <section className="grid grid-cols-12 gap-5">
                    <div className="md:col-span-8 col-span-12 md:mb-0 mb-3 flex flex-col gap-4">
                        {cartItems.map((item) => (
                            <div key={item.id} className="flex md:flex-row flex-col items-center md:justify-between justify-center p-4 shadow-lg rounded-lg">
                                <img src={item.image} alt={item.name} className="w-28 h-28 object-contain rounded-md" />
                                <div className="flex-1 px-4 md:text-left text-center">
                                    <div className="text-xl font-thin">{item.name}</div>
                                    <div className="text-lg mt-1">{formatPrice(item.price)}</div>
                                    <button
                                        onClick={() => dispatch(removeFromCart(item.id))}
                                        className="bg-red-500 text-white px-3 py-2 my-2 rounded-lg cursor-pointer"
                                        aria-label={`Remove ${item.name} from cart`}
                                    >
                                        <FaRegTrashAlt />
                                    </button>
                                </div>
                                <div className="flex items-center gap-2 md:mr-3 mr-0">
                                    <button
                                        onClick={() => dispatch(decreaseQuantity(item.id))}
                                        className="bg-gray-300 px-3 py-1 rounded cursor-pointer"
                                        aria-label={`Decrease quantity of ${item.name}`}
                                    >
                                        -
                                    </button>
                                    <div className="text-lg font-semibold w-6 text-center">{item.quantity}</div>
                                    <button
                                        onClick={() => dispatch(increaseQuantity(item.id))}
                                        className="bg-gray-300 px-3 py-1 rounded cursor-pointer"
                                        aria-label={`Increase quantity of ${item.name}`}
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>


                    <div className="md:col-span-4 col-span-12 p-5 bg-white rounded-lg shadow-lg flex flex-col gap-3">
                        <div className="text-xl font-bold mb-3">Order Summary</div>
                        {ready && settings.coupons.length > 0 && <SpinWheel />}
                        <select
                            id="shippingMethod"
                            aria-label="Shipping method"
                            className="w-full border border-gray-300 rounded p-2 cursor-pointer"
                            value={selectedShippingId ?? ""}
                            onChange={(e) => dispatch(selectShippingOption(e.target.value))}
                        >
                            <option value="" disabled>
                                Select a shipping method
                            </option>
                            {settings.shippingOptions.map((option) => (
                                <option key={option.id} value={option.id}>
                                    {option.name} - ${option.price.toFixed(2)}
                                </option>
                            ))}
                        </select>
                        <div className="flex justify-between">
                            <span>Subtotal:</span>
                            <span>{formatPrice(subtotal)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Discount:</span>
                            <span>
                                -{formatPrice(discountAmount)}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span>Tax:</span>
                            <span>{formatPrice(taxAmount)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Shipping:</span>
                            <span>{formatPrice(shipping)}</span>
                        </div>
                        <hr />
                        <div className="flex justify-between text-lg font-bold">
                            <span>Total:</span>
                            <span>{formatPrice(total)}</span>
                        </div>
                        <button 
                            onClick={handleCheckout}
                            disabled={loading || !ready || total <= 0}
                            className="mt-4 bg-green-500 text-white py-3 rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:bg-green-600"
                        >
                            {loading ? 'Processing...' : 'Proceed to Checkout'}
                        </button>
                        {cartItems.length > 0 && (
                            <button
                                onClick={() => dispatch(clearCart())}
                                className="cursor-pointer bg-gray-700 text-white px-8 py-3 rounded-lg"
                            >
                                Clear Cart
                            </button>
                        )}
                    </div>
                </section>
            )}

        </section>
    );
}
