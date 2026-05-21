import { PrismaClient } from '@prisma/client';
import OpenAI from 'openai';

const prisma = new PrismaClient();
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export enum ConversationState {
  GREETING = 'GREETING',
  COLLECTING_NAME = 'COLLECTING_NAME',
  COLLECTING_PHONE = 'COLLECTING_PHONE',
  OPEN_CONVERSATION = 'OPEN_CONVERSATION'
}

export interface SessionData {
  state: ConversationState;
  name: string;
  phone: string;
  transcript: { role: 'user' | 'assistant' | 'system'; content: string }[];
  callLogId: string | null;
  lastInteractionTime: number;
  lastAIResponseTime: number; // For refractory period
}

export class ConversationManager {
  private static sessions: Map<string, SessionData> = new Map();
  private static readonly REFRACTORY_PERIOD_MS = 2500; // 2.5s safe zone

  static getSession(sessionId: string): SessionData {
    if (!this.sessions.has(sessionId)) {
      this.sessions.set(sessionId, {
        state: ConversationState.GREETING,
        name: '',
        phone: '',
        transcript: [],
        callLogId: null,
        lastInteractionTime: Date.now(),
        lastAIResponseTime: 0
      });
    }
    return this.sessions.get(sessionId)!;
  }

  static async processInput(sessionId: string, text: string): Promise<{ response: string; state: ConversationState; ignore?: boolean }> {
    const session = this.getSession(sessionId);
    const input = text.trim();
    const now = Date.now();

    // SERVER-SIDE ECHO PROTECTION:
    // If we receive input within the refractory period after an AI response, ignore it as a likely echo.
    if (input !== '[SILENCE_TIMEOUT]' && (now - session.lastAIResponseTime) < this.REFRACTORY_PERIOD_MS) {
      console.log(`🛡️  Server discarded input (Refractory Period): "${input}"`);
      return { response: "", state: session.state, ignore: true };
    }

    session.lastInteractionTime = now;

    // Silence Timeout check (sent from frontend)
    if (input === '[SILENCE_TIMEOUT]') {
      return this.handleSilence(session);
    }

    session.transcript.push({ role: 'user', content: input });

    switch (session.state) {
      case ConversationState.GREETING:
      case ConversationState.COLLECTING_NAME:
        return this.handleNameCollection(session, input);
      
      case ConversationState.COLLECTING_PHONE:
        return this.handlePhoneCollection(session, input);

      case ConversationState.OPEN_CONVERSATION:
        return this.handleOpenConversation(session);

      default:
        return { response: "Processing...", state: session.state };
    }
  }

  private static handleSilence(session: SessionData) {
    let response = "";
    switch (session.state) {
      case ConversationState.GREETING:
      case ConversationState.COLLECTING_NAME:
        response = "I'm here whenever you're ready. Could you please tell me your full name?";
        break;
      case ConversationState.COLLECTING_PHONE:
        response = `I'm still here, ${session.name}. Could you please provide your mobile number?`;
        break;
      default:
        // In open conversation, be more subtle
        response = "Are you still there? I'm ready to help whenever you're ready.";
    }
    session.transcript.push({ role: 'assistant', content: response });
    session.lastAIResponseTime = Date.now();
    return { response, state: session.state };
  }

  private static handleNameCollection(session: SessionData, input: string) {
    const lowerInput = input.toLowerCase();
    
    // DETERMINISTIC REJECTION OF GREETINGS/NOISE
    const greetings = ['hi', 'hello', 'hey', 'yo', 'ok', 'yes', 'hmm', 'test', 'anyone', 'anybody', 'good morning', 'good afternoon'];
    const isGreeting = greetings.some(g => lowerInput === g || lowerInput.includes(' ' + g) || lowerInput.includes(g + ' '));
    const hasNumbers = /\d/.test(input);
    const isTooShort = input.length < 2;

    if (isGreeting || hasNumbers || isTooShort) {
      const response = "I'm sorry, I didn't catch your full name clearly. Could you please tell me your full name?";
      session.state = ConversationState.COLLECTING_NAME;
      session.transcript.push({ role: 'assistant', content: response });
      session.lastAIResponseTime = Date.now();
      return { response, state: session.state };
    }

    // Valid Name Capture
    session.name = input;
    session.state = ConversationState.COLLECTING_PHONE;
    const response = `Thank you ${input}. Can I have your mobile number please?`;
    session.transcript.push({ role: 'assistant', content: response });
    session.lastAIResponseTime = Date.now();
    return { response, state: session.state };
  }

  private static async handlePhoneCollection(session: SessionData, input: string) {
    const phoneDigits = input.replace(/\D/g, '');
    
    // DETERMINISTIC 10-DIGIT VALIDATION
    if (phoneDigits.length < 10) {
      const response = "I'm sorry, that doesn't seem like a valid 10-digit contact number. Could you please provide your mobile number?";
      session.transcript.push({ role: 'assistant', content: response });
      return { response, state: session.state };
    }

    session.phone = phoneDigits;
    
    // Deterministic Data Sync
    try {
      await prisma.user.upsert({
        where: { phone: session.phone },
        update: { name: session.name },
        create: {
          name: session.name,
          phone: session.phone,
          type: 'NEW'
        }
      });
      
      if (session.callLogId) {
        await prisma.callLog.update({
          where: { id: session.callLogId },
          data: {
            summary: `Onboarding Complete: ${session.name}`,
            transcript: this.formatTranscript(session)
          }
        });
      }
    } catch (e) {
      console.error('DB Sync Error:', e);
    }

    session.state = ConversationState.OPEN_CONVERSATION;
    const response = "Thank you. Everything is set up. How can I help you today?";
    session.transcript.push({ role: 'assistant', content: response });
    session.lastAIResponseTime = Date.now();
    return { response, state: session.state };
  }

  private static async handleOpenConversation(session: SessionData) {
    try {
      // HANDOVER TO OPENAI GPT-4o (STABLE)
      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { 
            role: "system", 
            content: `You are Cathy, a professional and efficient medical assistant for ArogyaNow.
            Patient Name: ${session.name}
            Patient Phone: ${session.phone}
            
            Current Task: Help the patient cancel or reschedule their checkup.
            
            Strict Guidelines:
            - Be concise, professional, and empathetic.
            - Your primary goal is to handle appointment cancellations and rescheduling requests.
            - Always verify the appointment details before making changes.
            - If an emergency is detected, tell them to call 911 immediately.
            - Do not provide medical advice or diagnoses.`
          },
          ...session.transcript.slice(-10)
        ],
        max_tokens: 150,
        temperature: 0.7
      });

      const response = completion.choices[0].message.content || "I'm listening. Go on.";
      session.transcript.push({ role: 'assistant', content: response });
      session.lastAIResponseTime = Date.now();
      return { response, state: session.state };
    } catch (e: any) {
      console.error('OpenAI Error in ConversationManager:', e);
      throw new Error(`AI Engine Failure: ${e.message}`);
    }
  }

  private static formatTranscript(session: SessionData): string {
    return session.transcript
      .map(m => `${m.role === 'user' ? (session.name || 'Patient') : 'Nexus'}: ${m.content}`)
      .join('\n');
  }

  static endSession(sessionId: string) {
    this.sessions.delete(sessionId);
  }
}
