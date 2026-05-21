const twilio = require('twilio');
require('dotenv').config();

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const client = twilio(accountSid, authToken);

const appSid = 'APd761d7ebe86768c08adc7a9aab1b4bcf';
const newUrl = 'https://obnoxiously-latreutic-jae.ngrok-free.dev/api/call/incoming';

async function updateApp() {
  try {
    const app = await client.applications(appSid)
      .update({
        voiceUrl: newUrl,
        voiceMethod: 'POST'
      });
    console.log('Successfully updated TwiML App:', app.friendlyName);
    console.log('New Voice URL:', app.voiceUrl);
  } catch (err) {
    console.error('Error updating TwiML App:', err);
  }
}

updateApp();
