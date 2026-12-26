/** Calls an admin endpoint and throws an Error with the server's message when it fails. */
export async function adminRequest(path: string, method: string, body?: unknown) {
    const isForm = body instanceof FormData
    const response = await fetch(`/api/admin/${path}`, {
        method,
        headers: body && !isForm ? { 'Content-Type': 'application/json' } : undefined,
        body: isForm ? body : body === undefined ? undefined : JSON.stringify(body),
    })
    const data = await response.json().catch(() => null)
    if (!response.ok) throw new Error(data?.error || 'İstek başarısız oldu')
    return data
}

export const errorMessage = (error: unknown) =>
    error instanceof Error ? error.message : 'Bir sorun oluştu'
