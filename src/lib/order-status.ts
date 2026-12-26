export const ORDER_STATUSES = ["processing", "shipped", "delivered", "cancelled"] as const;

const LABELS: Record<string, string> = {
    processing: "Hazırlanıyor",
    shipped: "Kargoda",
    delivered: "Teslim edildi",
    cancelled: "İptal edildi",
};

export const orderStatusLabel = (status: string) => LABELS[status] ?? status;

export const orderStatusClass = (status: string) =>
    status === "cancelled"
        ? "bg-red-100 text-red-800"
        : status === "processing"
          ? "bg-yellow-100 text-yellow-800"
          : "bg-green-100 text-green-800";
