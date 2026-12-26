const usd = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "USD" });

export const formatPrice = (value: number | string | null | undefined): string =>
    usd.format(Number(value) || 0);
