"use client"
import Breadcrumb from '@/components/breadcrumb/Breadcrumb'
import Input from '@/components/input/Input'
import Image from 'next/image'
import React, { useState } from 'react'
import { toast } from 'react-toastify'

export default function ContactUs() {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [sending, setSending] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSending(true);
        try {
            const response = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, message }),
            });
            if (!response.ok) {
                const data = await response.json().catch(() => null);
                throw new Error(data?.error);
            }
            toast.success("Your message has been sent");
            setName("");
            setEmail("");
            setMessage("");
        } catch (error) {
            toast.error((error instanceof Error && error.message) || "Message could not be sent. Please try again.");
        } finally {
            setSending(false);
        }
    };

    return (
        <>
            <Breadcrumb />

            <section className='py-[75px] bg-white sm:px-0 px-2'>
                <div className="container max-w-screen-xl mx-auto">
                    <div className="flex gap-5 items-center flex-col-reverse lg:flex-row justify-between lg:px-0 px-4">
                        <Image src="/images/about2.jpg" alt="ContactUs" width={500} height={500} />
                        <form onSubmit={handleSubmit} className="flex flex-col gap-5 shadow-xl p-5 rounded-lg w-full">
                            <div className="font-bold text-2xl border-b-2 pb-2 border-black">
                                Have any questions or inquiries? Fill out the form below and we’ll get back to you as soon as possible.
                            </div>
                            <Input value={name} onChange={(e) => setName(e.target.value)} label="Name" />
                            <Input value={email} onChange={(e) => setEmail(e.target.value)} label="Email" type="email" autoComplete="email" />
                            <div className="relative w-full">
                                <textarea
                                    id="message"
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    required
                                    placeholder=""
                                    rows={5}
                                    className="outline-none p-4 border-2 border-neutral-300 w-full rounded-md peer focus:border-neutral-900"
                                />
                                <label
                                    htmlFor="message"
                                    className="
                                      capitalize
                                      absolute
                                      left-4
                                      top-4
                                      text-base
                                      pointer-events-none
                                      bg-white
                                      px-1
                                      transition-all
                                      duration-200
                                      ease-in-out
                                      peer-placeholder-shown:top-4
                                      peer-placeholder-shown:left-4
                                      peer-placeholder-shown:text-base
                                      peer-placeholder-shown:scale-100
                                      peer-focus:-top-2
                                      peer-focus:left-3
                                      peer-focus:text-xs
                                      peer-focus:scale-90
                                      peer-focus:bg-white
                                      peer-focus:px-1
                                      peer-[&:not(:placeholder-shown)]:-top-2
                                      peer-[&:not(:placeholder-shown)]:left-3
                                      peer-[&:not(:placeholder-shown)]:text-xs
                                      peer-[&:not(:placeholder-shown)]:scale-90
                                      peer-[&:not(:placeholder-shown)]:bg-white
                                      peer-[&:not(:placeholder-shown)]:px-1
                                    "
                                >
                                    Message
                                </label>
                            </div>
                            <button type="submit" disabled={sending} className='disabled:opacity-50 bg-black py-3 text-white rounded-lg shadow-lg mb-3 cursor-pointer italic'>{sending ? 'Sending...' : 'Send'}</button>
                        </form>
                    </div>
                </div>
            </section>
        </>
    )
}
