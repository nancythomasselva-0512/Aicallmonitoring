const twilio = require('twilio');
const VoiceResponse = twilio.twiml.VoiceResponse;

try {
  const twiml = new VoiceResponse();
  const gather = twiml.gather({
    input: ['speech'],
    action: '/api/call/gather',
    method: 'POST',
    timeout: 5,
    speechTimeout: 'auto',
  });
  gather.say({ voice: 'Polly.Joanna-Neural' }, "Test response from Groq Llama model.");
  
  console.log('✅ Generated TwiML XML successfully:');
  console.log(twiml.toString());
} catch (err) {
  console.error('❌ TwiML Generation failed:', err);
}
