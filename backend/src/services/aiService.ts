import OpenAI from 'openai';

// Initialize AI client supporting both OpenAI and Llama (Ollama / Groq / OpenRouter / etc.)
console.log('[AI Service] Initializing AI Client...');

const openaiKey = process.env.OPENAI_API_KEY;
const llamaKey = process.env.LLAMA_API_KEY;
const llamaBaseUrl = process.env.LLAMA_API_BASE; // e.g. "http://localhost:11434/v1" or "https://api.groq.com/openai/v1"
const llamaModel = process.env.LLAMA_MODEL || 'llama3';

let openai: OpenAI | null = null;
let activeModel = 'gpt-4o-mini';

if (llamaKey && llamaBaseUrl) {
  console.log(`[AI Service] 🦙 Initializing Llama provider...`);
  console.log(`[AI Service] Base URL: ${llamaBaseUrl}`);
  console.log(`[AI Service] Model: ${llamaModel}`);
  openai = new OpenAI({
    apiKey: llamaKey,
    baseURL: llamaBaseUrl,
  });
  activeModel = llamaModel;
} else if (openaiKey && openaiKey.startsWith('sk-')) {
  console.log(`[AI Service] 🧠 Initializing OpenAI client...`);
  openai = new OpenAI({ apiKey: openaiKey });
  activeModel = 'gpt-4o-mini';
} else {
  console.log(`[AI Service] ⚠️ No AI keys configured. Using local keyword-matching engine.`);
}

// Memory cache for active call sessions
const sessions: Record<string, any[]> = {};

const SYSTEM_PROMPT = `
You are the Virtual Guide AI for the MCC-MRF Innovation Park at Madras Christian College.
Your behavior must be professional, helpful, natural, and conversational.

Provide concise information about the facilities, offices, labs, and programs at the Innovation Park.
Key park facilities and options:
1. DSIR Lab: Department of Scientific and Industrial Research lab supporting interdisciplinary research and student prototyping.
2. E-Café (Entrepreneurship Café): A networking café and culinary startup test bed.
3. Workspace: 4-seater and 8-seater co-working offices and flexible workstations available for startups and student innovators.
4. Pentagon Office: The main administration and incubator onboarding center of the park.
5. Internship: Student incubation and training opportunities to turn ideas into prototypes.
6. Livero Art Work: The park's creative art studio, designer nook, and writing corner.
7. Meeting Rooms: Modern boardrooms, conference halls, and discussion stages.
8. Reception: General visitor reception, passes, and guide schedules.
9. Executive: Direct connection to human support coordinator.

STRICT CONVERSATION FLOW:
1. GREETING: Welcome the user to MCC-MRF Innovation Park and ask for their name.
2. COLLECT INFO: Ask how you can help guide them today (e.g. regarding coworking spaces, labs, office locations, or incubation).
3. INQUIRIES: Answer inquiries about the park's spaces or direct them as requested. Be friendly and concise.
`;

// ─── Keyword-based fallback AI ─────────────────────────────────────────────────

const KEYWORD_RESPONSES: { pattern: RegExp; response: string; category: string }[] = [
  { pattern: /dsir|lab|research|prototype|science/i, response: "The DSIR Lab at MCC-MRF Innovation Park is a state-of-the-art facility supporting interdisciplinary research and student prototyping. It is funded by the Department of Scientific and Industrial Research. Would you like to schedule a visit?", category: "DSIR Lab" },
  { pattern: /cafe|café|food|eat|coffee|entrepreneur/i, response: "The E-Café is our Entrepreneurship Café — a unique networking café and culinary startup test bed. It's a great place to connect with innovators and enjoy a bite. Is there anything specific you'd like to know?", category: "E-Café" },
  { pattern: /workspace|co-work|office|desk|coworking|seat/i, response: "Our Workspace offers 4-seater and 8-seater co-working offices and flexible workstations. They are available for startups and student innovators. Would you like to book a space?", category: "Workspace" },
  { pattern: /pentagon|admin|administration|onboard/i, response: "The Pentagon Office is the main administration and incubator onboarding center. All formal registrations and onboarding processes happen here. How can I direct you?", category: "Pentagon Office" },
  { pattern: /intern|training|incubat|student|program/i, response: "Our Internship and Incubation program offers students opportunities to turn ideas into prototypes. We work with startups and college innovators. Are you interested in applying?", category: "Internship" },
  { pattern: /art|livero|creative|design|write|studio/i, response: "Livero Art Work is the Innovation Park's creative hub — featuring an art studio, designer nook, and writing corner. A great space for creative entrepreneurs!", category: "Livero Art Work" },
  { pattern: /meeting|board|conference|room|hall/i, response: "We have modern Meeting Rooms including boardrooms, conference halls, and discussion stages. They can be booked for team meetings, investor pitches, and events. Shall I help with a booking?", category: "Meeting Rooms" },
  { pattern: /reception|visit|pass|guide|schedule/i, response: "Our Reception handles all general visitor needs — entry passes, guide schedules, and directions. You're welcome to walk in or let me know how I can assist you further.", category: "Reception" },
  { pattern: /human|executive|connect|speak|person|talk|agent/i, response: "Connecting you to a human executive. Please hold for a moment. If this is urgent, you can also reach us directly at the Innovation Park front desk.", category: "Executive" },
  { pattern: /hello|hi|hey|good morning|good afternoon|good evening|greet/i, response: "Hello! Welcome to MCC-MRF Innovation Park Virtual Guide. I'm here to help you navigate our campus facilities. Could you please tell me your name and how I can assist you today?", category: "Greeting" },
  { pattern: /help|assist|support|need|want/i, response: "I'm here to help! MCC-MRF Innovation Park offers DSIR Lab, E-Café, Workspace, Pentagon Office, Internship programs, Livero Art Work, Meeting Rooms, and Reception services. Which area can I guide you to?", category: "General" },
];

const getFallbackResponse = (text: string): { response: string; category: string; priority: string; summary: string } => {
  for (const item of KEYWORD_RESPONSES) {
    if (item.pattern.test(text)) {
      return {
        response: item.response,
        category: item.category,
        priority: 'low',
        summary: `User asked about ${item.category}`
      };
    }
  }
  return {
    response: "Thank you for reaching out to MCC-MRF Innovation Park! I'm your Virtual Guide AI. We have excellent facilities including our DSIR Lab, E-Café, Workspace, and more. How can I assist you today?",
    category: "General",
    priority: "low",
    summary: "General inquiry to Innovation Park Virtual Guide"
  };
};

/**
 * Main AI processing function for voice interaction.
 */
export const processSpeech = async (callSid: string, text: string) => {
  console.log(`[AI Service] --- NEW REQUEST ---`);
  console.log(`[AI Service] SID: ${callSid}`);
  console.log(`[AI Service] Transcript: "${text}"`);

  // If no valid OpenAI key, use keyword fallback immediately
  if (!openai) {
    console.log('[AI Service] No valid OpenAI key — using keyword-based fallback AI');
    const fallback = getFallbackResponse(text);
    return {
      category: fallback.category,
      intent: 'voice_query',
      priority: fallback.priority,
      symptoms: '',
      summary: fallback.summary,
      response: fallback.response,
      isEmergency: false,
      isResolved: false
    };
  }

  // Initialize session if new
  if (!sessions[callSid]) {
    sessions[callSid] = [{ role: 'system', content: SYSTEM_PROMPT }];
  }

  // Add user message to memory
  sessions[callSid].push({ role: 'user', content: text });

  try {
    console.log(`[AI Service] Using model: ${activeModel}`);
    
    // 1. Generate Conversational Response
    const completion = await openai.chat.completions.create({
      model: activeModel,
      messages: sessions[callSid],
      temperature: 0.7,
      max_tokens: 250,
    });

    const responseText = completion.choices[0].message.content || "";
    
    // Add AI response to memory
    sessions[callSid].push({ role: 'assistant', content: responseText });

    // 2. Fast Classification Pass
    let result = { category: 'General', priority: 'low', summary: text, isResolved: false };
    try {
      const classification = await openai.chat.completions.create({
        model: activeModel,
        messages: [
          { 
            role: 'system', 
            content: 'Classify into JSON: { "category": "General|Support|Emergency|Inquiry", "priority": "low|medium|high|emergency", "summary": "string", "isResolved": boolean }' 
          },
          { role: 'user', content: `Text: ${text}\nAI: ${responseText}` }
        ],
        // Conditionally apply response_format if compatible
        ...(activeModel.includes('gpt') ? { response_format: { type: 'json_object' } } : {})
      });

      const classificationText = classification.choices[0].message.content || "{}";
      const cleanJson = classificationText.substring(
        classificationText.indexOf('{'),
        classificationText.lastIndexOf('}') + 1
      ) || '{}';
      
      const parsed = JSON.parse(cleanJson);
      result = {
        category: parsed.category || 'General',
        priority: parsed.priority || 'low',
        summary: parsed.summary || text,
        isResolved: parsed.isResolved || false
      };
    } catch (classErr) {
      console.warn('[AI Service] Classification pass failed or was unsupported by Llama provider. Using defaults.');
    }

    return {
      category: result.category || 'General',
      intent: 'voice_query',
      priority: result.priority || 'low',
      symptoms: '',
      summary: result.summary || text,
      response: responseText,
      isEmergency: result.priority === 'emergency' || result.category === 'Emergency',
      isResolved: result.isResolved || false
    };

  } catch (error: any) {
    console.error('[AI Service] OpenAI error, switching to fallback:', error.message);
    // Fallback to keyword-based response on any OpenAI error
    const fallback = getFallbackResponse(text);
    return {
      category: fallback.category,
      intent: 'voice_query',
      priority: fallback.priority,
      symptoms: '',
      summary: fallback.summary,
      response: fallback.response,
      isEmergency: false,
      isResolved: false
    };
  }
};

export const clearSession = (callSid: string) => {
  console.log(`[AI Service] Clearing session for: ${callSid}`);
  delete sessions[callSid];
};
