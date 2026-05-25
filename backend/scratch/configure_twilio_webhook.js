const twilio = require('twilio');
require('dotenv').config();

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const targetNumber = process.env.TWILIO_PHONE_NUMBER || '+15012732110';
const newWebhookUrl = 'https://obnoxiously-latreutic-jae.ngrok-free.dev/api/call/incoming';
const statusCallbackUrl = 'https://obnoxiously-latreutic-jae.ngrok-free.dev/api/call/status-callback';

if (!accountSid || !authToken) {
  console.error('❌ Error: TWILIO_ACCOUNT_SID or TWILIO_AUTH_TOKEN is missing from your .env file!');
  process.exit(1);
}

const client = twilio(accountSid, authToken);

async function configureWebhook() {
  console.log(`🔍 Authenticating with Twilio (SID: ${accountSid.slice(0, 8)}...)...`);
  try {
    // 1. List active phone numbers
    const incomingPhoneNumbers = await client.incomingPhoneNumbers.list();
    console.log(`📞 Found ${incomingPhoneNumbers.length} active numbers in your Twilio account.`);

    // 2. Find the target phone number
    const numberToUpdate = incomingPhoneNumbers.find(
      num => num.phoneNumber === targetNumber || num.phoneNumber.replace(/\D/g, '') === targetNumber.replace(/\D/g, '')
    );

    if (!numberToUpdate) {
      console.error(`❌ Error: Could not find the phone number ${targetNumber} in your Twilio account list.`);
      console.log('Available numbers in your account:');
      incomingPhoneNumbers.forEach(n => console.log(` - ${n.phoneNumber} (SID: ${n.sid})`));
      process.exit(1);
    }

    console.log(`🎯 Found matching number: ${numberToUpdate.phoneNumber} (SID: ${numberToUpdate.sid})`);
    console.log(`⚙️  Updating Voice Webhook URL to: ${newWebhookUrl}...`);

    // 3. Update the Voice URL and Status Callback URL
    const updated = await client.incomingPhoneNumbers(numberToUpdate.sid).update({
      voiceUrl: newWebhookUrl,
      voiceMethod: 'POST',
      statusCallback: statusCallbackUrl,
      statusCallbackMethod: 'POST'
    });

    console.log('✅ Twilio phone number successfully configured!');
    console.log(`🔗 Voice Webhook URL: ${updated.voiceUrl}`);
    console.log(`🔗 Status Callback URL: ${updated.statusCallback}`);
  } catch (err) {
    console.error('❌ Failed to configure Twilio Webhook:', err.message);
    process.exit(1);
  }
}

configureWebhook();
