export interface Product {
    id: string;
    name: string;
    brand: string;
    category: string;
    sku: string;
    price: number;
    /** The price before the discount, when the product is on sale. */
    oldPrice: number | null;
    stock: number;
    description: string;
    images: string[];
    features: Record<string, string>;
    rating: { average: number; count: number } | null;
    featured: boolean;
}
