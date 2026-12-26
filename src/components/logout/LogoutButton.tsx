"use client"
import { signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import React from 'react'
import { FiLogOut } from 'react-icons/fi'

export default function LogoutButton() {
    const router = useRouter()

    const handleLogout = async () => {
        await signOut({ redirect: false })
        router.push('/')
    }

    return <button className="btn btn-outline !px-5" onClick={handleLogout}>Çıkış yap <FiLogOut aria-hidden /></button>
}
