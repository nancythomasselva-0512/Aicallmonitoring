const twilio = require('twilio');
const axios = require('axios');
require('dotenv').config();

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const targetNumber = process.env.TWILIO_PHONE_NUMBER || '+15012732110';

if (!accountSid || !authToken) {
  console.error('❌ Error: TWILIO_ACCOUNT_SID or TWILIO_AUTH_TOKEN is missing in .env!');
  process.exit(1);
}

const client = twilio(accountSid, authToken);

async function getNgrokUrl() {
  try {
    const response = await axios.get('http://localhost:4040/api/tunnels');
    const tunnels = response.data.tunnels;
    const httpsTunnel = tunnels.find(t => t.proto === 'https');
    if (httpsTunnel) {
      return httpsTunnel.public_url;
    }
  } catch (err) {
    // Ngrok API is not reachable yet
  }
  return null;
}

async function updateTwilioWebhooks(ngrokUrl) {
  console.log(`🌐 Detected active Ngrok dynamic URL: ${ngrokUrl}`);
  const voiceUrl = `${ngrokUrl}/api/call/incoming`;
  const statusCallbackUrl = `${ngrokUrl}/api/call/status-callback`;

  try {
    console.log(`🔍 Authenticating with Twilio...`);
    const incomingPhoneNumbers = await client.incomingPhoneNumbers.list();
    const numberToUpdate = incomingPhoneNumbers.find(
      num => num.phoneNumber === targetNumber || num.phoneNumber.replace(/\D/g, '') === targetNumber.replace(/\D/g, '')
    );

    if (!numberToUpdate) {
      console.error(`❌ Error: Could not find phone number ${targetNumber} in your Twilio account.`);
      process.exit(1);
    }

    console.log(`⚙️  Updating Twilio phone number ${numberToUpdate.phoneNumber} webhooks...`);
    await client.incomingPhoneNumbers(numberToUpdate.sid).update({
      voiceUrl: voiceUrl,
      voiceMethod: 'POST',
      statusCallback: statusCallbackUrl,
      statusCallbackMethod: 'POST'
    });

    console.log(`✅ Webhooks successfully updated!`);
    console.log(`📞 Call incoming webhook: ${voiceUrl}`);
    console.log(`📊 Call status callback: ${statusCallbackUrl}`);
    console.log(`\n🎉 You are fully set up! Call your number +15012732110 to test it!`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Failed to update Twilio Webhooks:', err.message);
    process.exit(1);
  }
}

async function startPolling() {
  console.log('🔄 Waiting for local Ngrok tunnel to start...');
  console.log('💡 Tip: Open another terminal window and run:');
  console.log('   ngrok http 5000\n');

  const interval = setInterval(async () => {
    const url = await getNgrokUrl();
    if (url) {
      clearInterval(interval);
      await updateTwilioWebhooks(url);
    }
  }, 2000);
}

startPolling();
