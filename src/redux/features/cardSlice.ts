import { createSelector, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import type { RootState } from "@/redux/store";
import { calculateTotals, DEFAULT_SETTINGS, findCoupon, type StoreSettings } from "@/lib/pricing";

export interface CartItem {
    id: string;
    name: string;
    price: number;
    image: string;
    quantity: number;
}

interface CartState {
    items: CartItem[];
    discount: number;
    selectedShippingId: string | null;
    couponCode: string | null;
    settings: StoreSettings;
}

const initialState: CartState = {
    items: [],
    discount: 0,
    selectedShippingId: null,
    couponCode: null,
    settings: DEFAULT_SETTINGS,
};

const cartSlice = createSlice({
    name: "cart",
    initialState,
    reducers: {
        setSettings: (state, action: PayloadAction<StoreSettings>) => {
            state.settings = action.payload;
            const coupon = findCoupon(action.payload.coupons, state.couponCode);
            state.discount = coupon?.percent ?? 0;
            state.couponCode = coupon?.code ?? null;
        },
        hydrateCart: (state, action: PayloadAction<CartItem[]>) => {
            state.items = action.payload;
        },
        addToCart: (state, action: PayloadAction<CartItem>) => {
            const existingItem = state.items.find((item) => item.id === action.payload.id);
            if (existingItem) {
                existingItem.quantity += action.payload.quantity;
                toast.info(`${action.payload.name} quantity increased!`, {
                    position: "top-right",
                    autoClose: 2000,
                });
            } else {
                state.items.push(action.payload);
                toast.success(`${action.payload.name} added to cart!`, {
                    position: "top-right",
                    autoClose: 2000,
                });
            }
        },
        removeFromCart: (state, action: PayloadAction<string>) => {
            const removedItem = state.items.find((item) => item.id === action.payload);
            state.items = state.items.filter((item) => item.id !== action.payload);
            if (removedItem) {
                toast.error(`${removedItem.name} removed from cart!`, {
                    position: "top-right",
                    autoClose: 2000,
                });
            }
        },
        clearCart: (state) => {
            state.items = [];
            state.discount = 0;
            state.couponCode = null;
            toast.error("Cart has been cleared!", {
                position: "top-right",
                autoClose: 2000,
            });
            if (typeof window !== "undefined") {
                localStorage.removeItem("hasSpunWheel");
                localStorage.removeItem("wonCouponCode");
            }
        },
        increaseQuantity: (state, action: PayloadAction<string>) => {
            const item = state.items.find((i) => i.id === action.payload);
            if (item) {
                item.quantity += 1;
            }
        },
        decreaseQuantity: (state, action: PayloadAction<string>) => {
            const item = state.items.find((i) => i.id === action.payload);
            if (item) {
                if (item.quantity > 1) {
                    item.quantity -= 1;
                } else {
                    state.items = state.items.filter((i) => i.id !== action.payload);
                }
            }
        },
        selectShippingOption: (state, action: PayloadAction<string>) => {
            state.selectedShippingId = action.payload;
        },
        applyCoupon: (state, action: PayloadAction<string>) => {
            const code = action.payload.toUpperCase();
            if (state.couponCode === code) return;
            const percent = findCoupon(state.settings.coupons, code)?.percent;
            if (percent) {
                state.discount = percent;
                state.couponCode = code;
                toast.success(`Coupon applied: ${code} - ${percent}% off!`, {
                    position: "top-right",
                    autoClose: 2500,
                });
            } else {
                toast.warn("Invalid coupon code!", {
                    position: "top-right",
                    autoClose: 2500,
                });
                state.discount = 0;
                state.couponCode = null;
            }
        },
    },
});

export const {
    hydrateCart,
    setSettings,
    addToCart,
    removeFromCart,
    clearCart,
    increaseQuantity,
    decreaseQuantity,
    selectShippingOption,
    applyCoupon,
} = cartSlice.actions;

export default cartSlice.reducer;

export const selectCartSummary = createSelector(
    [
        (state: RootState) => state.cart.items,
        (state: RootState) => state.cart.discount,
        (state: RootState) => state.cart.selectedShippingId,
        (state: RootState) => state.cart.settings,
    ],
    (items, discount, shippingId, settings) => {
        const shipping = settings.shippingOptions.find((option) => option.id === shippingId)?.price ?? 0;
        const totals = calculateTotals(
            items,
            discount,
            shipping,
            settings.taxPercent
        );

        return {
            subtotal: totals.subtotalCents / 100,
            discountAmount: totals.discountCents / 100,
            taxAmount: totals.taxCents / 100,
            shipping: totals.shippingCents / 100,
            total: totals.totalCents / 100,
        };
    }
);
