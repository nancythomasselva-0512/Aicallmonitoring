import { WebSocketServer, WebSocket } from 'ws';
import { getIo } from '../utils/socket';
import { processSpeech } from './aiService';
import { sendEscalationNotifications } from './notificationService';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const initVoiceStreamServer = (server: any) => {
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request: any, socket: any, head: any) => {
    const pathname = new URL(request.url, `http://${request.headers.host}`).pathname;

    if (pathname === '/media-stream') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    }
  });

  wss.on('connection', (ws: WebSocket) => {
    console.log('Twilio Media Stream connected');

    let callSid: string;
    let streamSid: string;
    let transcriptionBuffer = '';
    let isAIPaying = false;

    ws.on('message', async (message: string) => {
      const msg = JSON.parse(message);

      switch (msg.event) {
        case 'start':
          callSid = msg.start.callSid;
          streamSid = msg.start.streamSid;
          console.log(`Stream started: ${streamSid} for call: ${callSid}`);
          
          // Initial greeting via TTS logic would go here
          break;

        case 'media':
          // 1. If AI is speaking and we detect user audio (STT fragment), we interrupt
          // isAIPlaying = false; // Logic to stop TTS playback on Twilio
          break;

        case 'stop':
          console.log('Stream stopped. Saving session...');
          // Save final transcript and summary to DB
          try {
            const summaryData = await processSpeech(callSid, transcriptionBuffer || "Call ended");
            await prisma.callLog.create({
              data: {
                callSid: callSid,
                userId: 1, // Placeholder
                transcript: transcriptionBuffer,
                summary: summaryData.summary,
                intent: summaryData.intent,
                category: summaryData.category,
                priority: summaryData.priority,
                status: 'Completed',
                duration: 0, // Calculate from start/stop
              }
            });
          } catch (err) {
            console.error("Failed to save final log:", err);
          }
          break;
      }
    });

    // Integrated STT Hook (Simulated Realtime)
    const handleSTTFragment = async (text: string) => {
      transcriptionBuffer += ` User: ${text}\n`;
      
      const io = getIo();
      io.emit('transcription', { callSid, text, role: 'user' });

      // Grok reasoning
      const result = await processSpeech(callSid, text);
      transcriptionBuffer += ` AI: ${result.response}\n`;

      io.emit('ai_response', { 
        callSid, 
        category: result.category,
        intent: result.intent, 
        priority: result.priority,
        response: result.response,
        role: 'ai'
      });

      // Handle Escalation
      if (result.priority === 'emergency' || result.priority === 'high') {
        await sendEscalationNotifications({
          customerNumber: 'Patient', 
          summary: result.summary,
          priority: result.priority,
          suggestedAction: result.isEmergency ? 'Alerting Emergency Services' : 'Schedule Human Callback'
        });
      }

      // Trigger TTS and send to Twilio
      // streamAudioToTwilio(result.response);
    };
  });
};
