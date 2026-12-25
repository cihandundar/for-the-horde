import { revalidatePath } from "next/cache";
import { NextRequest } from "next/server";
import type { Prisma } from "@/generated/prisma";
import { AdminError, adminRoute, imageUrl, link, readBody, text, type Body } from "@/lib/admin";
import { SOCIAL_NETWORKS, type SiteContent } from "@/lib/content";
import prismadb from "@/lib/prismadb";
import { CONTENT_ID } from "@/lib/site-content";

function list(value: unknown, label: string, max: number): Body[] {
    if (!Array.isArray(value) || value.length > max || value.some((item) => !item || typeof item !== "object")) {
        throw new AdminError(`${label}: at most ${max} entries`);
    }
    return value;
}

function object(value: unknown, label: string): Body {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new AdminError(`Invalid ${label}`);
    return value as Body;
}

const optional = <T>(value: unknown, parse: () => T): T | "" => (value === "" || value === undefined ? "" : parse());

function parseContent(body: Body): SiteContent {
    const footer = object(body.footer, "footer");
    const socials = object(footer.socials, "social links");
    const mapUrl = optional(footer.mapUrl, () => link(footer.mapUrl, "Map address"));
    if (mapUrl && !mapUrl.startsWith("https://www.google.com/maps/embed")) {
        throw new AdminError("Map address must start with https://www.google.com/maps/embed");
    }

    return {
        heroSlides: list(body.heroSlides, "Slider", 20).map((slide) => ({
            image: imageUrl(slide.image, "Slide image"),
            link: link(slide.link, "Slide link"),
        })),
        about: list(body.about, "About sections", 20).map((section) => ({
            title: optional(section.title, () => text(section, "title", "About title")),
            text: text(section, "text", "About text", 10_000),
            image: optional(section.image, () => imageUrl(section.image, "About image")),
        })),
        faq: list(body.faq, "FAQ", 50).map((item) => ({
            question: text(item, "question", "Question", 300),
            answer: text(item, "answer", "Answer", 3000),
        })),
        footer: {
            description: text(footer, "description", "Footer description", 500),
            mapUrl,
            socials: Object.fromEntries(SOCIAL_NETWORKS.map((network) => [
                network,
                optional(socials[network], () => {
                    const url = link(socials[network], `${network} address`);
                    if (!url.startsWith("https://")) throw new AdminError(`${network} address must start with https://`);
                    return url;
                }),
            ])) as SiteContent["footer"]["socials"],
            columns: list(footer.columns, "Footer columns", 5).map((column) => ({
                title: text(column, "title", "Footer column title", 50),
                links: list(column.links, "Footer links", 15).map((item) => ({
                    label: text(item, "label", "Footer link name", 80),
                    href: link(item.href, "Footer link address"),
                })),
            })),
        },
        privacy: optional(body.privacy, () => text(body, "privacy", "Privacy Policy", 100_000)),
        terms: optional(body.terms, () => text(body, "terms", "Terms of Service", 100_000)),
    };
}

export async function PUT(request: NextRequest) {
    return adminRoute(async () => {
        const data = parseContent(await readBody(request)) as unknown as Prisma.InputJsonObject;
        await prismadb.content.upsert({ where: { id: CONTENT_ID }, create: { id: CONTENT_ID, data }, update: { data } });
        // The footer is on every page, so all generated pages are refreshed.
        revalidatePath("/", "layout");
    });
}
