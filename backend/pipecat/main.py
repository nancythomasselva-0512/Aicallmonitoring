import asyncio
import os
import json
import base64
import sys
from dotenv import load_dotenv

# Pipecat imports
from pipecat.transports.network.websocket_server_transport import WebSocketServerTransport
from pipecat.services.deepgram import DeepgramSTTService
from pipecat.services.elevenlabs import ElevenLabsTTSService
from pipecat.services.openai import OpenAILLMService
from pipecat.pipeline.pipeline import Pipeline
from pipecat.pipeline.runner import PipelineRunner
from pipecat.pipeline.task import PipelineParams, PipelineTask
from pipecat.processors.aggregators.openai_llm_context import OpenAILLMContext
from pipecat.frames.frames import TextFrame, EndFrame, AudioRawFrame

load_dotenv()

# --- PRAVEEN AI CONFIGURATION ---
PRAVEEN_SYSTEM_PROMPT = """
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
9. Executive: Direct connection to human support coordinator (+919600097807).

STRICT CONVERSATION FLOW:
1. GREETING: Welcome the user to MCC-MRF Innovation Park and ask for their name.
2. COLLECT INFO: Ask how you can help guide them today (e.g. regarding coworking spaces, labs, office locations, or incubation).
3. INQUIRIES: Answer inquiries about the park's spaces or direct them as requested. Be friendly and concise.
"""

async def main():
    # 1. Initialize Transport (WebSocket Server for local Node.js proxy)
    # We use 16000Hz mono for optimal realtime performance
    transport = WebSocketServerTransport(
        host="0.0.0.0",
        port=8765
    )

    # 2. Initialize Services
    stt = DeepgramSTTService(api_key=os.getenv("DEEPGRAM_API_KEY"))
    
    llm = OpenAILLMService(
        api_key=os.getenv("GROK_API_KEY"),
        base_url="https://api.x.ai/v1",
        model="grok-beta"
    )

    # We use ElevenLabs with raw 16kHz PCM output for low-latency browser playback
    tts = ElevenLabsTTSService(
        api_key=os.getenv("ELEVENLABS_API_KEY"),
        voice_id="pNInz6obpg8ndclKuzt1",
        output_format="pcm_16000"
    )

    # 3. Setup Context
    messages = [{"role": "system", "content": PRAVEEN_SYSTEM_PROMPT}]
    context = OpenAILLMContext(messages)
    context_aggregator = llm.create_context_aggregator(context)

    # 4. Define Pipeline
    pipeline = Pipeline([
        transport.input(),        # Mic audio from browser (via Node proxy)
        stt,                      # Speech to Text
        context_aggregator.user(),# User context
        llm,                      # Grok AI Reasoning
        tts,                      # Text to Speech (PCM 16k)
        transport.output(),       # AI audio to browser (via Node proxy)
        context_aggregator.assistant() # Assistant context
    ])

    task = PipelineTask(pipeline, PipelineParams(
        allow_interruptions=True,
        enable_metrics=True,
        report_only_user_transcriptions=True
    ))

    # 5. Event Handlers
    @transport.event_handler("on_client_connected")
    async def on_client_connected(transport, client):
        print(f"✅ Praveen AI Engine: Realtime Browser Session Connected")
        # Trigger the first greeting immediately
        greeting = "Hello, I am Praveen, your AI medical support assistant. May I know your full name please?"
        await task.queue_frames([TextFrame(greeting)])

    @transport.event_handler("on_message")
    async def on_message(transport, message):
        try:
            data = json.loads(message)
            if data.get("type") == "interrupt":
                print("🚫 Interruption Triggered: Stopping current speech task...")
                await task.cancel()
        except Exception as e:
            # Handle binary PCM data chunks if sent as messages (unlikely with WebSocketServerTransport)
            pass

    # 6. Run the Engine
    runner = PipelineRunner()
    print("🚀 Praveen AI Voice Engine is ONLINE on port 8765")
    print("Waiting for browser connection...")
    await runner.run(task)

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("Engine shutting down...")
    except Exception as e:
        print(f"FATAL ERROR in Pipecat Engine: {e}")
