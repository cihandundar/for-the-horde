import { cache } from "react";
import { DEFAULT_CONTENT, type SiteContent } from "@/lib/content";
import prismadb from "@/lib/prismadb";

export const CONTENT_ID = "site";

/** Reads the saved content. Throws when the database is unavailable. */
export async function readContent(): Promise<SiteContent> {
    const saved = await prismadb.content.findUnique({ where: { id: CONTENT_ID } });
    return saved ? { ...DEFAULT_CONTENT, ...(saved.data as unknown as SiteContent) } : DEFAULT_CONTENT;
}

/** For store pages: falls back to the default texts, because the footer is on every page. */
export const getContent = cache(async (): Promise<SiteContent> => {
    try {
        return await readContent();
    } catch (error) {
        console.error("Site content could not be loaded, using the defaults:", error instanceof Error ? error.message.trim() : error);
        return DEFAULT_CONTENT;
    }
});
