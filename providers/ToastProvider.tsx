"use client"
import { usePathname } from 'next/navigation'
import React from 'react'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

export default function ToastProvider() {
    const isAdmin = usePathname().startsWith('/admin')
    return (
        <ToastContainer position="bottom-right" autoClose={3000} theme={isAdmin ? 'dark' : 'light'} />
    )
}
