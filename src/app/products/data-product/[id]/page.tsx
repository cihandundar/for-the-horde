import { permanentRedirect } from 'next/navigation'

// Old address of the product page, kept so that existing links still work.
export default async function OldProductPage({ params }: { params: Promise<{ id: string }> }) {
    permanentRedirect(`/products/${encodeURIComponent((await params).id)}`)
}
