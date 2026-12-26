import React from 'react'
import Breadcrumb from '@/components/breadcrumb/Breadcrumb'
import FavoriteList from '@/components/favorite/FavoriteList'

export default function FavoritesPage() {
    return (
        <>
            <Breadcrumb />
            <section className="shell py-8 md:py-10 min-h-[50vh]"><FavoriteList /></section>
        </>
    )
}
