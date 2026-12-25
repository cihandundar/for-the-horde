import { PrismaClient } from '../generated/prisma';
import { isObjectId } from './api';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (!globalForPrisma.prisma) {
  globalForPrisma.prisma = prisma;
}

export default prisma;

// Blog verisini id ile çekmek için fonksiyon:
export async function getBlogById(id: string) {
  if (!isObjectId(id)) return null;
  const blog = await prisma.blogs.findUnique({
    where: { id },
  });
  return blog;
}