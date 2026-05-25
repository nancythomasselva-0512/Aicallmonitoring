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
  
  const gather = twiml.gather({
    input: ['speech'],
    action: '/api/call/gather',
    method: 'POST',
    timeout: 5,
    speechTimeout: 'auto',
  });
  gather.say({ voice: 'Polly.Joanna-Neural' }, "Hello! I am Praveen, your AI medical support assistant. How can I assist you today?");
  
  // If the user remains silent, redirect to prompt again instead of hanging up
  twiml.redirect({ method: 'POST' }, '/api/call/gather');
  
  return twiml.toString();
};

export const generateResponseTwiML = (text: string) => {
  const twiml = new VoiceResponse();
  
  // Nest the Say inside the Gather to enable barge-in (interruption)
  const gather = twiml.gather({
    input: ['speech'],
    action: '/api/call/gather',
    method: 'POST',
    timeout: 5,
    speechTimeout: 'auto',
  });
  gather.say({ voice: 'Polly.Joanna-Neural' }, text);
  
  // If the user remains silent, redirect to prompt again instead of hanging up
  twiml.redirect({ method: 'POST' }, '/api/call/gather');
  
  return twiml.toString();
};

export const generateFallbackTwiML = () => {
  const twiml = new VoiceResponse();
  const gather = twiml.gather({
    input: ['speech'],
    action: '/api/call/gather',
    method: 'POST',
    timeout: 5,
    speechTimeout: 'auto',
  });
  gather.say({ voice: 'Polly.Joanna-Neural' }, "I'm sorry, I didn't catch that. Could you please repeat?");
  
  // If the user remains silent, redirect to prompt again instead of hanging up
  twiml.redirect({ method: 'POST' }, '/api/call/gather');
  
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
  
  // After speaking admin message, keep the call open to hear parent response with barge-in enabled
  const gather = twiml.gather({
    input: ['speech'],
    action: '/api/call/gather',
    method: 'POST',
    timeout: 5,
  });
  gather.say({ voice: 'Polly.Joanna-Neural' }, message);

  await client.calls(callSid).update({ twiml: twiml.toString() });
  return true;
};

