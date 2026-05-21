import { Socket } from 'socket.io';
import { PrismaClient } from '@prisma/client';
import WebSocket from 'ws';
import { ConversationManager, ConversationState } from '../utils/conversationManager';

const prisma = new PrismaClient();

/**
 * Nexus AI Realtime Session Controller
 * Manages conversation flow, state machine, and entity extraction.
 */
export const handlePraveenSession = (socket: Socket) => {
  let sessionActive = false;
  let sessionId = socket.id;
  let callLogId: string | null = null;
  
  socket.on('start_praveen_session', async () => {
    if (sessionActive) return;
    
    console.log(`📡 Initializing Nexus AI Session: ${sessionId}`);
    
    try {
      sessionActive = true;
      socket.emit('praveen_status', { status: 'connected' });

      // Initialize a call log
      const log = await prisma.callLog.create({
        data: {
          callSid: `web-session-${Date.now()}`,
          transcript: "Session Initialized...",
          status: "In Progress",
          category: "Web Interaction",
          priority: "low",
          intent: "Onboarding",
          duration: 0
        }
      });
      
      callLogId = log.id;
      const session = ConversationManager.getSession(sessionId);
      session.callLogId = callLogId;

      socket.emit('praveen_event', { 
        type: 'session_ready', 
        logId: log.id,
        greeting: "Hello, I am Nexus AI, your medical support assistant. May I know your full name please?"
      });

    } catch (err) {
      console.error('Critical Session Failure:', err);
      socket.emit('praveen_error', { message: 'Initialization Error' });
    }
  });

  // Handle User Speech (Text from Browser STT)
  socket.on('user_speech', async (data: { text: string }) => {
    if (!sessionActive) return;

    const text = data.text;
    console.log(`🎤 [${sessionId}] User: ${text}`);

    try {
      const session = ConversationManager.getSession(sessionId);
      const previousState = session.state;

      // Process through Deterministic State Machine
      const result = await ConversationManager.processInput(sessionId, text);
      
      // Check for Handover
      if (previousState !== ConversationState.OPEN_CONVERSATION && result.state === ConversationState.OPEN_CONVERSATION) {
        console.log(`✨ [${sessionId}] AI HANDOVER: Transitioned to OpenAI GPT-4o`);
      }

      // Emit data updates for UI cards
      if (session.name) socket.emit('praveen_data', { field: 'name', value: session.name });
      if (session.phone) socket.emit('praveen_data', { field: 'phone', value: session.phone });

      // Send Response
      socket.emit('praveen_event', { 
        type: 'ai_response', 
        text: result.response,
        state: result.state,
        isHandover: result.state === ConversationState.OPEN_CONVERSATION && previousState !== ConversationState.OPEN_CONVERSATION
      });

      // Update Dashboard Live
      await updateLiveTranscript(session);

    } catch (error) {
      console.error('Error processing speech:', error);
      socket.emit('praveen_event', { 
        type: 'ai_response', 
        text: "I'm sorry, I'm having trouble connecting to my brain. Please try again in a moment." 
      });
    }
  });

  socket.on('disconnect', () => {
    console.log(`🔌 Session Closed: ${sessionId}`);
    sessionActive = false;
    finalizeSession();
  });

  socket.on('end_praveen_session', () => {
    sessionActive = false;
    finalizeSession();
  });

  /**
   * Synchronize the transcript with the database in realtime
   */
  const updateLiveTranscript = async (session: any) => {
    if (!callLogId) return;
    
    const fullText = session.transcript
      .map((m: any) => `${m.role === 'user' ? (session.name || 'Patient') : 'Nexus'}: ${m.content}`)
      .join('\n');

    await prisma.callLog.update({
      where: { id: callLogId },
      data: { 
        transcript: fullText,
        summary: `Live Session with ${session.name || 'Guest'} (${session.state})`
      }
    });
  };


  /**
   * Clean up and finalize the database record
   */
  const finalizeSession = async () => {
    if (!callLogId) return;
    
    const session = ConversationManager.getSession(sessionId);

    await prisma.callLog.update({
      where: { id: callLogId },
      data: {
        status: "Completed",
        duration: Math.floor((Date.now() - parseInt(callLogId.split('-').pop() || '0')) / 1000) || 0
      }
    });
    
    ConversationManager.endSession(sessionId);
    console.log('💾 Session Finalized in Database');
  };
};

