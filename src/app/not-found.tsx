import Link from 'next/link'

export default function NotFound() {
    return (
        <section className="py-[75px] flex flex-col items-center gap-5 text-center px-4">
            <h1 className="text-4xl font-bold">Page not found</h1>
            <p>The page you are looking for does not exist or has been moved.</p>
            <Link href="/" className="bg-gray-900 text-white py-3 px-10 rounded-lg">Back to Home</Link>
        </section>
    )
}
