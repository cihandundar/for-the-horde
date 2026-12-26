import React from 'react'
import { getCategoryTiles } from '@/lib/products'
import CategorySlider from './CategorySlider'

export default async function Categories(): Promise<React.ReactElement | null> {
    const categories = await getCategoryTiles()
    return categories.length > 0 ? <CategorySlider categories={categories} /> : null
}
