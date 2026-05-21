import twilio from 'twilio';

const VoiceResponse = twilio.twiml.VoiceResponse;

export const generateRealtimeVoiceTwiML = (host: string) => {
  const twiml = new VoiceResponse();
  
  // Start the stream (Pipecat Orchestration)
  const connect = twiml.connect();
  connect.stream({
    url: `wss://${host.split(':')[0]}:5001/pipecat-stream`,
  });

  return twiml.toString();
};

export const generateGreetingTwiML = () => {
  const twiml = new VoiceResponse();
  
  twiml.say({ voice: 'Polly.Joanna-Neural' }, "Hello! I am Praveen, your AI medical support assistant. How can I assist you today?");
  
  twiml.gather({
    input: ['speech'],
    action: '/api/call/gather',
    method: 'POST',
    timeout: 3,
    speechTimeout: 'auto',
  });
  
  return twiml.toString();
};

export const generateResponseTwiML = (text: string) => {
  const twiml = new VoiceResponse();
  twiml.say({ voice: 'Polly.Joanna-Neural' }, text);
  
  // Keep listening for more input after responding
  twiml.gather({
    input: ['speech'],
    action: '/api/call/gather',
    method: 'POST',
    timeout: 5,
    speechTimeout: 'auto',
  });
  
  return twiml.toString();
};

export const generateFallbackTwiML = () => {
  const twiml = new VoiceResponse();
  twiml.say({ voice: 'Polly.Joanna-Neural' }, "I'm sorry, I didn't catch that. Could you please repeat?");
  twiml.gather({
    input: ['speech'],
    action: '/api/call/gather',
    method: 'POST',
    timeout: 5,
    speechTimeout: 'auto',
  });
  return twiml.toString();
};

export const updateLiveCall = async (callSid: string, message: string) => {
  // If credentials are mock, we just simulate success
  if (process.env.TWILIO_ACCOUNT_SID === 'mock_sid' || !process.env.TWILIO_ACCOUNT_SID) {
    console.log(`Mock: Admin replied to ${callSid}: ${message}`);
    return true;
  }

  const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  const twiml = new VoiceResponse();
  twiml.say({ voice: 'Polly.Joanna-Neural' }, message);
  
  // After speaking admin message, keep the call open to hear parent response
  twiml.gather({
    input: ['speech'],
    action: '/api/call/gather',
    method: 'POST',
    timeout: 5,
  });

  await client.calls(callSid).update({ twiml: twiml.toString() });
  return true;
};
