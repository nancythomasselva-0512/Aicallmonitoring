import { Router } from 'express';
import { 
  incomingCall, handleGather, statusCallback, analyzeManual, adminReply, 
  ivrVoice, ivrHandleKey, ivrProcessRecording, updateCallStatus, downloadCallData,
  handlePipecatEvent, generateToken, processSpeechEndpoint, outgoingCall
} from '../controllers/callController';
import { authenticateToken } from '../utils/authMiddleware';

const router = Router();

// Twilio Browser SDK — TwiML App Voice URL
router.post('/outgoing', outgoingCall);


// New IVR Endpoints
router.post('/ivr/voice', ivrVoice);
router.post('/ivr/handle-key', ivrHandleKey);
router.post('/ivr/process-recording', ivrProcessRecording);

// Twilio Webhooks
router.post('/incoming', incomingCall);
router.post('/gather', handleGather);
router.post('/status-callback', statusCallback);

// Admin Action Endpoints
router.post('/reply', authenticateToken, adminReply);
router.put('/:id/status', authenticateToken, updateCallStatus);
router.get('/:id/download', authenticateToken, downloadCallData);

// API Endpoints
router.post('/analyze', analyzeManual);
router.post('/pipecat-event', handlePipecatEvent);
router.post('/process-speech', processSpeechEndpoint);
router.get('/token', generateToken);

export default router;
