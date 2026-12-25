import React from 'react'
import Breadcrumb from '../../components/breadcrumb/Breadcrumb'
import RichText from '@/components/content/RichText'
import { getContent } from '@/lib/site-content'
import { FaRegSmile } from "react-icons/fa";

export default async function AboutUs() {
    const { about } = await getContent()

    return (
        <>
            <Breadcrumb />
            <section className='py-[75px] bg-white sm:px-0 px-2'>
                <div className="container max-w-screen-xl mx-auto">
                    {about.map((section, index) => (
                        <div
                            key={index}
                            className={`flex items-center gap-8 flex-col mb-10 lg:px-0 px-4 ${index % 2 ? 'lg:flex-row-reverse' : 'lg:flex-row'}`}
                        >
                            {section.image && <img src={section.image} alt="" className="w-full max-w-[500px] rounded-lg" />}
                            <div className="shadow-xl p-5 rounded-lg flex-1 w-full">
                                {section.title && <h2 className="text-4xl font-bold mb-5 border-b-3 pb-2">{section.title}</h2>}
                                <RichText text={section.text} className="text-xl" />
                            </div>
                        </div>
                    ))}

                    <div className="shadow-xl p-5 rounded-lg bg-black">
                        <div className="text-4xl flex items-center gap-3 justify-center text-white">
                            - Thank you for choosing <b>Warcraft</b> <FaRegSmile /> -
                        </div>
                        <div className="mt-3 text-white text-center text-lg">
                            We are excited to be part of your digital journey.
                        </div>
                    </div>
                </div>
            </section >
        </>
    )
}
