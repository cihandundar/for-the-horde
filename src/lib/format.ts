const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export const formatPrice = (value: number | string | null | undefined): string =>
    usd.format(Number(value) || 0);
