const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function readLatestLog() {
  try {
    const call = await prisma.callLog.findFirst({
      orderBy: { timestamp: 'desc' },
      include: { user: true }
    });

    if (!call) {
      console.log('No call logs found.');
      return;
    }

    console.log('📱 CALL DETAIL RECORD:');
    console.log(`SID: ${call.callSid}`);
    console.log(`Phone: ${call.user?.phone || 'Unknown'}`);
    console.log(`Category: ${call.category}`);
    console.log(`Selected Option: ${call.selectedOption}`);
    console.log(`Status: ${call.status}`);
    console.log(`Duration: ${call.duration}s`);
    console.log('\n💬 TRANSCRIPT:');
    console.log(call.transcript);
    console.log('\n🤖 AI RESPONSE:');
    console.log(call.aiResponse);
  } catch (err) {
    console.error('Failed to read call log:', err);
  } finally {
    await prisma.$disconnect();
  }
}

readLatestLog();
