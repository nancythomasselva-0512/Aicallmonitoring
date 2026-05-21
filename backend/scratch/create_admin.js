const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function run() {
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  const user = await prisma.user.upsert({
    where: { phone: '9600097807' },
    update: { 
      role: 'ADMIN',
      password: hashedPassword
    },
    create: {
      name: 'Praveen',
      phone: '9600097807',
      type: 'EXISTING',
      role: 'ADMIN',
      password: hashedPassword
    }
  });
  
  console.log('User created/updated as ADMIN:', user.phone);
  process.exit(0);
}

run();
