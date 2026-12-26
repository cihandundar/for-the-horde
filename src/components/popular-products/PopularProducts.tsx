import React from 'react'
import ProductSlider from '@/components/product/ProductSlider'

/** Shows the products marked as featured in the admin panel. */
export default function PopularProducts(): React.ReactElement {
    return <ProductSlider title="Popüler ürünler" query="featured=true&limit=12" />
}
