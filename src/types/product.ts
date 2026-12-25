export interface Product {
    id: string;
    name: string;
    brand: string;
    category: string;
    sku: string;
    price: number;
    stock: number;
    description: string;
    images: string[];
    features: Record<string, string>;
    rating: { average: number; count: number } | null;
    featured: boolean;
}
