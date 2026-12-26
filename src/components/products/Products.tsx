import React from 'react'
import ProductSlider from '@/components/product/ProductSlider'

export default function Products(): React.ReactElement {
    return <ProductSlider title="Yeni gelenler" query="limit=12" columns={5} />
}
