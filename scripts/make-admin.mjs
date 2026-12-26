// Usage: npm run make-admin -- user@example.com
import { PrismaClient } from "../src/generated/prisma/index.js";

const email = process.argv[2];
if (!email) {
    console.error("Kullanım: npm run make-admin -- user@example.com");
    process.exit(1);
}

const prisma = new PrismaClient();
try {
    const { count } = await prisma.user.updateMany({ where: { email }, data: { role: "admin" } });
    if (count === 0) {
        console.error("Bu e-posta ile kullanıcı yok. Önce siteden kayıt olun.");
        process.exitCode = 1;
    } else {
        console.log("Tamam. Admin linkini görmek için çıkış yapıp tekrar giriş yapın.");
    }
} finally {
    await prisma.$disconnect();
}
