// Usage: npm run make-admin -- user@example.com
import { PrismaClient } from "../src/generated/prisma/index.js";

const email = process.argv[2];
if (!email) {
    console.error("Usage: npm run make-admin -- user@example.com");
    process.exit(1);
}

const prisma = new PrismaClient();
try {
    const { count } = await prisma.user.updateMany({ where: { email }, data: { role: "admin" } });
    if (count === 0) {
        console.error("No user with this email. Register on the site first.");
        process.exitCode = 1;
    } else {
        console.log("Done. Log out and log in again to see the Admin link.");
    }
} finally {
    await prisma.$disconnect();
}
