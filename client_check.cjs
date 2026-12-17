const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
(async () => {
  const delegate = p.contactMessage;
  if (!delegate || typeof delegate.findMany !== 'function') {
    console.error('MISSING contactMessage delegate in freshly loaded client');
    process.exit(1);
  }
  const count = await delegate.count();
  console.log('fresh-process prisma.contactMessage.findMany is a function; rows:', count);
  await p.$disconnect();
})().catch((e) => { console.error(e.message); process.exit(1); });
