import { escapeRegex } from "@/lib/api";

export const PAGE_SIZE = 20;

export type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

/** Reads "q" and "page" from the address of an admin list page. */
export async function readListParams(searchParams: SearchParams) {
    const { q, page } = await searchParams;
    const pageNumber = Math.floor(Number(page));
    const current = pageNumber > 0 ? Math.min(pageNumber, 100_000) : 1;
    return {
        q: typeof q === "string" ? q.trim().slice(0, 100) : "",
        page: current,
        paging: { skip: (current - 1) * PAGE_SIZE, take: PAGE_SIZE },
    };
}

export const pageCount = (total: number) => Math.max(1, Math.ceil(total / PAGE_SIZE));

/** Case-insensitive "contains" filter for a Prisma query. */
export const contains = (value: string) => ({ contains: escapeRegex(value), mode: "insensitive" as const });

/** The panel shows the store's local time, whatever the time zone of the server. */
export const TIME_ZONE = "Europe/Istanbul";

export const formatDate = (date: Date) =>
    date.toLocaleString("tr-TR", { dateStyle: "medium", timeStyle: "short", timeZone: TIME_ZONE });
