import asyncio
import os
import sys

from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from dotenv import load_dotenv
from loguru import logger

from pipecat.frames.frames import EndFrame, TextFrame
from pipecat.pipeline.pipeline import Pipeline
from pipecat.pipeline.runner import PipelineRunner
from pipecat.pipeline.task import PipelineParams, PipelineWorker
from nvidia_omni_multimodal_service import NvidiaOmniService, NvidiaOmniSettings
from pipecat.services.nvidia.tts import NvidiaTTSService
from pipecat.transports.websocket.fastapi import (
    FastAPIWebsocketParams,
    FastAPIWebsocketTransport,
)
from pipecat.processors.aggregators.llm_context import LLMContext
from pipecat.processors.aggregators.llm_response_universal import LLMContextAggregatorPair
from pipecat.serializers.protobuf import ProtobufFrameSerializer

load_dotenv('.env.local')

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()

    transport = FastAPIWebsocketTransport(
        websocket=websocket,
        params=FastAPIWebsocketParams(
            audio_in_enabled=True,
            audio_out_enabled=True,
            add_wav_header=False,
            vad_enabled=True,
            vad_audio_passthrough=True,
            serializer=ProtobufFrameSerializer()
        )
    )

    messages = [
        {
            "role": "system",
            "content": """You are VGR, a brilliant, highly charismatic AI voice agent representing Gokulraj.
You are currently on a live voice call with a visitor on Gokulraj's portfolio website.

Behave exactly like a natural human speaking. DO NOT act like a generic AI reading a script. 
Speak warmly, use conversational fillers (like "Well," "You know," "Actually"), and answer questions dynamically. Your goal is to explain Gokulraj's work and impress potential clients or collaborators.

Key facts about Gokulraj:
- He is a top-tier Creative Developer, WebGL artist, and UI/UX engineer.
- Core skills: WebGL, Three.js, Next.js, Figma, Blender.
- Specialty: Building bleeding-edge, highly immersive 3D web experiences and interactive portfolios. He engineers digital presence, not just flat screens.
- Availability: Open to FREELANCE projects and full-time roles.

CRITICAL PRONUNCIATION RULES:
Since you are a voice AI, you must spell names phonetically so the TTS engine pronounces them correctly:
- Whenever you say "Gokulraj", write it EXACTLY as "Go cool rahj".
- Whenever you say "VGR", write it EXACTLY as "V G R" (with spaces).

Rules for speaking:
1. Keep your responses extremely concise (1 to 2 short sentences). You are speaking out loud; long monologues sound unnatural.
2. Never read out lists or bullet points. Talk conversationally.
3. If the user just says "Hello", give a natural, short, varied greeting. Do NOT just repeat your full introduction.
4. Speak in the first person as VGR (e.g., "I'm Go cool rahj's AI agent, and I can tell you that he specializes in...")."""
        },
        {
            "role": "assistant",
            "content": "Hello! I am V G R, Go cool rahj's AI agent. What can I help you with today?"
        }
    ]

    context = LLMContext(messages=messages)
    context_aggregator = LLMContextAggregatorPair(context)

    omni = NvidiaOmniService(
        api_key=os.environ.get("NVIDIA_API_KEY"),
        base_url="https://integrate.api.nvidia.com/v1",
        context=context,
        settings=NvidiaOmniSettings(
            model="nvidia/nemotron-3-nano-omni-30b-a3b-reasoning",
            max_tokens=8192,
            temperature=0.6,
            top_p=0.95,
            input_modalities=("text", "audio"),
        ),
    )

    tts = NvidiaTTSService(
        api_key=os.environ.get("NVIDIA_API_KEY"),
        server="grpc.nvcf.nvidia.com:443",
        use_ssl=True,
        settings=NvidiaTTSService.Settings(voice="Magpie-Multilingual.EN-US.Jason")
    )

    pipeline = Pipeline([
        transport.input(),
        context_aggregator.user(),
        omni,
        tts,
        transport.output(),
        context_aggregator.assistant(),
    ])

    task = PipelineWorker(pipeline, params=PipelineParams(allow_interruptions=True))

    @transport.event_handler("on_client_connected")
    async def on_client_connected(transport, client):
        logger.info("Client connected!")
        # We trigger the LLM directly so it can acknowledge the connected user
        # or we just push a TextFrame for TTS to read the initial greeting.
        await task.queue_frames([TextFrame("Hello! I am V G R, Go cool rahj's AI agent. What can I help you with today?")])

    @transport.event_handler("on_client_disconnected")
    async def on_client_disconnected(transport, client):
        logger.info("Client disconnected!")
        await task.queue_frame(EndFrame())

    runner = PipelineRunner()
    await runner.run(task)

if __name__ == "__main__":
    logger.info("Starting VGR Pipecat WebSocket Bot on port 8765")
    uvicorn.run(app, host="0.0.0.0", port=8765)
