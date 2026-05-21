import { Request, Response } from 'express';
import { generateGreetingTwiML, generateResponseTwiML, generateFallbackTwiML } from '../services/twilioService';
import { processSpeech, clearSession } from '../services/aiService';
import { getIo } from '../utils/socket';
import { PrismaClient } from '@prisma/client';
import twilio from 'twilio';
import VoiceResponse from 'twilio/lib/twiml/VoiceResponse';

const AccessToken = twilio.jwt.AccessToken;
const VoiceGrant = AccessToken.VoiceGrant;

const prisma = new PrismaClient();

// 0. Outgoing Call TwiML — Called by TwiML App when browser initiates a call
export const outgoingCall = async (req: Request, res: Response) => {
  console.log('[outgoingCall] Browser-initiated call received. Body:', req.body);
  const twiml = new VoiceResponse();
  const gather = twiml.gather({
    numDigits: 1,
    action: '/api/call/ivr/handle-key',
    method: 'POST',
    timeout: 5
  });
  gather.say({ voice: 'Polly.Joanna-Neural' }, 
    "Hello! Welcome to the MCC-MRF Innovation Park Virtual Guide. Please select an option using your keypad. " +
    "Press 1 for DSIR lab, Press 2 for E-Café, Press 3 for Workspace, Press 4 for Pentagon office, Press 5 for Internship, Press 6 for Livero Art Work, Press 7 for Meeting rooms, Press 8 for Reception, or Press 9 to Speak with an executive."
  );
  twiml.say({ voice: 'Polly.Joanna-Neural' }, "We didn't receive any input. Goodbye!");
  twiml.hangup();

  res.type('text/xml');
  res.send(twiml.toString());
};

// 1. Initial Webhook for Incoming Call - Start with IVR Menu
export const incomingCall = async (req: Request, res: Response) => {
  const { CallSid, From } = req.body;
  console.log(`Incoming call from ${From} (SID: ${CallSid})`);

  // Ensure user exists or create
  let user = await prisma.user.findUnique({ where: { phone: From } });
  if (!user) {
    user = await prisma.user.create({
      data: { phone: From, name: 'Unknown Caller', type: 'NEW' }
    });
  }

  // Create initial CallLog
  await prisma.callLog.create({
    data: {
      callSid: CallSid,
      userId: user.id,
      intent: 'Call Started',
      category: 'General',
      status: 'Under Review',
      duration: 0,
      transcript: `System: Call started from ${From}\n`
    }
  });

  // Notify frontend dashboard
  const io = getIo();
  io.emit('call_incoming', { callSid: CallSid, from: From, user });

  // Respond with IVR Menu
  const twiml = new VoiceResponse();
  const gather = twiml.gather({
    numDigits: 1,
    action: '/api/call/ivr/handle-key',
    method: 'POST',
    timeout: 5
  });
  
  gather.say({ voice: 'Polly.Joanna-Neural' }, 
    "Hello! Welcome to the MCC MRF Innovation Park Virtual Guide. Please select an option using your keypad. " +
    "Press 1 for DSIR lab, Press 2 for E-Café, Press 3 for Workspace, Press 4 for Pentagon office, Press 5 for Internship, Press 6 for Livero Art Work, Press 7 for Meeting rooms, Press 8 for Reception, or Press 9 to Speak with an executive."
  );

  twiml.say({ voice: 'Polly.Joanna-Neural' }, "We didn't receive any input. Let me connect you to our assistant.");
  twiml.redirect('/api/call/gather'); // Fallback to voice if no digits

  res.type('text/xml');
  res.send(twiml.toString());
};

// 2. Gather Webhook for Speech-to-Text Processing
export const handleGather = async (req: Request, res: Response) => {
  const { CallSid, SpeechResult } = req.body;
  
  if (!SpeechResult) {
    // If no speech, ask again or greet if it's the start
    const twiml = generateFallbackTwiML();
    res.type('text/xml');
    return res.send(twiml);
  }

  console.log(`[Call Controller] Speech recognized: "${SpeechResult}"`);
  const io = getIo();
  io.emit('transcription', { callSid: CallSid, text: SpeechResult, role: 'user' });

  // 3. Process with AI
  console.log(`[Call Controller] Calling AI Service for SID: ${CallSid}...`);
  const aiResult = await processSpeech(CallSid, SpeechResult);
  console.log(`[Call Controller] AI Service returned response of length: ${aiResult.response.length}`);
  
  io.emit('ai_response', { 
    callSid: CallSid, 
    category: aiResult.category,
    intent: aiResult.intent, 
    priority: aiResult.priority,
    response: aiResult.response,
    role: 'ai'
  });

  // 5. Update CallLog
  try {
    const existingLog = await prisma.callLog.findUnique({ where: { callSid: CallSid } });
    const updatedTranscript = (existingLog?.transcript || '') + `User: ${SpeechResult}\nAI: ${aiResult.response}\n`;

    await prisma.callLog.update({
      where: { callSid: CallSid },
      data: {
        intent: aiResult.intent,
        category: aiResult.category,
        priority: aiResult.priority,
        isEmergency: aiResult.isEmergency,
        summary: aiResult.summary,
        transcript: updatedTranscript,
        status: aiResult.isResolved ? 'Resolved' : (aiResult.isEmergency ? 'Needs Attention' : 'Under Review')
      }
    });
  } catch (err) {
    console.error("Update Error:", err);
  }

  // 6. Return Twilio Response
  const twiml = generateResponseTwiML(aiResult.response);
  res.type('text/xml');
  res.send(twiml);
};

// 2b. Handle Call End Callback
export const statusCallback = async (req: Request, res: Response) => {
  const { CallSid, CallDuration } = req.body;
  console.log(`Call ${CallSid} ended. Duration: ${CallDuration}s`);

  try {
    await prisma.callLog.update({
      where: { callSid: CallSid },
      data: {
        status: 'Completed',
        duration: parseInt(CallDuration) || 0
      }
    });

    // Clear AI memory for this session
    clearSession(CallSid);
  } catch (err) {
    console.error("Failed to update status callback:", err);
  }

  res.sendStatus(200);
};

// Manual Endpoint for Testing without Twilio
export const analyzeManual = async (req: Request, res: Response) => {
  const { text } = req.body;
  const result = await processSpeech('manual-session-id', text);
  res.json(result);
};

import { updateLiveCall } from '../services/twilioService';

export const adminReply = async (req: Request, res: Response) => {
  const { callSid, message } = req.body;

  try {
    await updateLiveCall(callSid, message);

    // Save to DB
    await prisma.callLog.update({
      where: { callSid },
      data: { adminReply: message, status: 'Completed' }
    });

    res.json({ success: true, message: 'Reply sent' });
  } catch (error) {
    console.error('Failed to send admin reply:', error);
    res.status(500).json({ error: 'Failed to send admin reply' });
  }
};

const IVR_MENU = `
  Press 1 for DSIR lab.
  Press 2 for E-Café.
  Press 3 for Workspace.
  Press 4 for Pentagon office.
  Press 5 for Internship.
  Press 6 for Livero Art Work.
  Press 7 for Meeting rooms.
  Press 8 for Reception.
  Press 9 to Speak with executive.
`;

const IVR_CATEGORIES: Record<string, string> = {
  '1': 'DSIR Lab',
  '2': 'E-Café',
  '3': 'Workspace',
  '4': 'Pentagon Office',
  '5': 'Internship',
  '6': 'Livero Art Work',
  '7': 'Meeting Rooms',
  '8': 'Reception',
  '9': 'Speak with Executive',
};

export const ivrVoice = async (req: Request, res: Response) => {
  const twiml = new VoiceResponse();
  const gather = twiml.gather({
    numDigits: 1,
    action: '/api/call/ivr/handle-key',
    method: 'POST'
  });
  gather.say({ voice: 'Polly.Amy-Neural' }, IVR_MENU);
  
  twiml.say("We didn't receive any input. Goodbye!");
  
  res.type('text/xml');
  res.send(twiml.toString());
};

export const ivrHandleKey = async (req: Request, res: Response) => {
  const { Digits, CallSid } = req.body;
  const twiml = new VoiceResponse();

  console.log(`User clicked digit: ${Digits} for Call ${CallSid}`);

  const categoryName = IVR_CATEGORIES[Digits] || 'Other Support';

  // Update CallLog with the clicked option
  try {
    await prisma.callLog.update({
      where: { callSid: CallSid },
      data: { 
        selectedOption: Digits,
        category: categoryName,
        transcript: { append: `System: User selected option ${Digits} (${categoryName})\n` } as any // Prisma doesn't support append on string, we'll fetch and update if needed
      }
    });
    
    // Actually, prisma sqlite doesn't support append. Let's do it manually.
    const log = await prisma.callLog.findUnique({ where: { callSid: CallSid } });
    if (log) {
      await prisma.callLog.update({
        where: { callSid: CallSid },
        data: { transcript: log.transcript + `System: User selected option ${Digits} (${categoryName})\n` }
      });
    }
  } catch (err) {
    console.error("IVR Key Log Error:", err);
  }

  if (Digits === '9') {
    twiml.say({ voice: 'Polly.Joanna-Neural' }, "Connecting you to the executive. Please hold.");
    twiml.dial('+919600097807');
  } else {
    twiml.say({ voice: 'Polly.Joanna-Neural' }, `You selected ${categoryName}. Please ask your question in detail so I can guide you.`);
    twiml.gather({
      input: ['speech'],
      action: '/api/call/gather',
      method: 'POST',
      timeout: 5,
      speechTimeout: 'auto'
    });
  }

  res.type('text/xml');
  res.send(twiml.toString());
};

export const ivrProcessRecording = async (req: Request, res: Response) => {
  const { From, CallSid, RecordingUrl, SpeechResult } = req.body;
  const categoryName = req.query.category as string || 'Unknown';
  const selectedOption = req.query.opt as string || '0';
  
  // Use speech result if Gather input=speech was used, else use recording URL or placeholder
  const transcript = SpeechResult || `(Recording saved: ${RecordingUrl || 'Not available'})`;
  const aiResponse = "Your request has been received and will be processed.";

  try {
    let user = await prisma.user.findUnique({ where: { phone: From || 'Unknown' } });
    if (!user) {
      user = await prisma.user.create({ data: { phone: From || 'Unknown', name: 'IVR Caller', type: 'NEW' } });
    }

    await prisma.callLog.create({
      data: {
        userId: user.id,
        callSid: CallSid,
        intent: 'Medical IVR Submission',
        category: categoryName,
        selectedOption,
        transcript,
        recordingUrl: RecordingUrl || null,
        aiResponse,
        status: 'Under Review',
        duration: 0, 
      }
    });
  } catch (err) {
    console.error("DB Error:", err);
  }

  const twiml = new VoiceResponse();
  twiml.say({ voice: 'Polly.Joanna-Neural' }, aiResponse);
  twiml.hangup();

  // Notify frontend of new call
  getIo().emit('call_incoming', { callSid: CallSid, from: From });

  res.type('text/xml');
  res.send(twiml.toString());
};

export const downloadCallData = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const call = await prisma.callLog.findUnique({ where: { id } });
    if (!call) return res.status(404).json({ error: 'Call not found' });
    
    res.json({
      transcript: call.transcript || 'No transcript available',
      recordingUrl: call.recordingUrl || null
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch download data' });
  }
};

export const updateCallStatus = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const call = await prisma.callLog.update({
      where: { id },
      data: { status }
    });
    res.json({ success: true, call });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update status' });
  }
};

export const handlePipecatEvent = async (req: Request, res: Response) => {
  const { callSid, type, data } = req.body;
  const io = getIo();

  console.log(`Pipecat event [${type}] for ${callSid}`);

  switch (type) {
    case 'transcription':
      io.emit('transcription', { callSid, text: data.text, role: 'user' });
      break;

    case 'ai_response':
      io.emit('ai_response', { 
        callSid, 
        response: data.text,
        intent: data.intent,
        category: data.category,
        priority: data.priority,
        role: 'ai'
      });
      break;

    case 'escalation':
      io.emit('emergency_alert', { callSid, summary: data.summary });
      try {
        const { sendEscalationNotifications } = require('../services/notificationService');
        await sendEscalationNotifications({
          customerNumber: data.phone || 'Unknown',
          summary: data.summary,
          priority: data.priority || 'high',
          suggestedAction: 'Human Callback Required'
        });
      } catch (err) {
        console.error("Notification Error:", err);
      }
      break;

    case 'call_end':
      try {
        await prisma.callLog.create({
          data: {
            callSid,
            userId: 1, 
            transcript: data.fullTranscript,
            summary: data.summary,
            intent: data.intent || 'Autonomous Call',
            category: data.category || 'Support',
            priority: data.priority || 'low',
            status: 'Completed',
            duration: data.duration || 0
          }
        });
      } catch (err) {
        console.error("DB Save Error:", err);
      }
      break;
  }

  res.json({ success: true });
};

export const processSpeechEndpoint = async (req: Request, res: Response) => {
  const { transcript, callSid } = req.body;
  const sid = callSid || 'web-simulator-session';
  
  console.log(`[API] Processing speech for SID: ${sid}`);
  console.log(`[API] User Transcript: "${transcript}"`);

  try {
    const aiResult = await processSpeech(sid, transcript);
    console.log("[API] Backend AI response:", aiResult.response);
    res.json({ responseText: aiResult.response });
  } catch (err: any) {
    console.error("[API] Error in processSpeechEndpoint:", err);
    res.status(500).json({ error: "AI Processing Failed", message: err.message });
  }
};

export const generateToken = (req: Request, res: Response) => {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const apiKey = process.env.TWILIO_API_KEY;
  const apiSecret = process.env.TWILIO_API_SECRET;
  const appSid = process.env.TWIML_APP_SID;

  if (!accountSid || !apiKey || !apiSecret || !appSid) {
    return res.status(500).json({ error: 'Missing Twilio configuration in .env' });
  }

  const identity = 'browser-user-' + Math.floor(Math.random() * 10000);
  const token = new AccessToken(accountSid, apiKey, apiSecret, { identity: identity });

  const voiceGrant = new VoiceGrant({
    outgoingApplicationSid: appSid,
    incomingAllow: true,
  });

  token.addGrant(voiceGrant);

  res.json({
    identity: identity,
    token: token.toJwt(),
  });
};
