const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function run() {
  const hashedPassword = await bcrypt.hash('test123', 10);
  
  await prisma.user.upsert({
    where: { phone: 'test' },
    update: { 
      role: 'ADMIN',
      password: hashedPassword
    },
    create: {
      name: 'Test Admin',
      phone: 'test',
      type: 'EXISTING',
      role: 'ADMIN',
      password: hashedPassword
    }
  });
  
  console.log('User test created as ADMIN');
  process.exit(0);
}

run();
