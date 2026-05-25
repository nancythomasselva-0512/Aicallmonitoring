const OpenAI = require('openai');
require('dotenv').config();

const apiKey = process.env.LLAMA_API_KEY;
const baseURL = process.env.LLAMA_API_BASE;
const model = process.env.LLAMA_MODEL || 'llama-3.1-8b-instant';

if (!apiKey || !baseURL) {
  console.error('❌ Missing Groq credentials in .env!');
  process.exit(1);
}

const openai = new OpenAI({ apiKey, baseURL });

async function testSpeed() {
  console.log(`⚡ Testing Groq Llama Latency...`);
  console.log(`Model: ${model}`);
  console.log(`Base URL: ${baseURL}`);
  
  const start = Date.now();
  try {
    const completion = await openai.chat.completions.create({
      model: model,
      messages: [
        { role: 'system', content: 'You are a helpful assistant.' },
        { role: 'user', content: 'Say hello in one short sentence.' }
      ],
      max_tokens: 50,
      temperature: 0.7
    });
    const duration = Date.now() - start;
    console.log(`\n✅ Groq Responded in: ${duration}ms`);
    console.log(`🤖 Response: "${completion.choices[0].message.content.trim()}"`);
  } catch (err) {
    console.error('❌ Groq API Call failed:', err.message);
  }
}

testSpeed();
