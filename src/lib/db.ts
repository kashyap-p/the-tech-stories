import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// In dev, the singleton may be a stale instance from before a schema change
// (e.g. the Subscriber model added after the dev server started, before the
// next full restart). Discard it if it's missing a model the current
// @prisma/client knows about.
if (
  process.env.NODE_ENV !== 'production' &&
  globalForPrisma.prisma &&
  !('subscriber' in globalForPrisma.prisma)
) {
  globalForPrisma.prisma = undefined
}

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ['query'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db