"use client"
import Input from '@/components/input/Input'
import axios from 'axios';
import { useSession } from 'next-auth/react';
import Link from 'next/link'
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify';

export default function SignUpPage() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const router = useRouter();
    const { status } = useSession();

    useEffect(() => {
        if (status === 'authenticated') router.replace('/home');
    }, [status, router]);

    const register = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            await axios.post("/api/auth/register", {
                email, password
            })

            toast.success('Registered successfully')

            router.push("/signin")

        } catch (error) {
            const message = axios.isAxiosError(error) ? error.response?.data?.error : null
            toast.error(message || 'Registration failed. Please try again.')
        } finally {
            setLoading(false);
        }

    }



    return (
        <div className='h-screen w-full flex items-center justify-center text-center bg-gray-100'>
            <div className="p-10 md:p-5 bg-white rounded-lg shadow-lg w-full md:w-3/4 xl:w-1/4">
                <div className='text-4xl text-center mb-5 font-bold uppercase italic'>Register</div>
                <form className='flex flex-col gap-4' onSubmit={register}>
                    <Input label='Email' type='email' autoComplete='email' value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading} />
                    <Input label='Password' autoComplete='new-password' minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} disabled={loading} type='password' />
                    <button type="submit" className='bg-gray-900 hover:bg-gray-800 transition-all duration-200 ease-in py-3 text-white rounded-lg shadow-lg mb-3 cursor-pointer italic' disabled={loading}>Register</button>
                </form>
                <div className='italic'>
                    Already have an account? <Link href={"/signin"} className='font-bold text-gray-900'>Sign in</Link>
                </div>
            </div>
        </div>
    )
}
