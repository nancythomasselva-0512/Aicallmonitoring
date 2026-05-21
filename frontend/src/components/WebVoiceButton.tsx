import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, MicOff, Phone, BrainCircuit,
  Radio, PhoneOff, ShieldCheck, Delete, X, Smartphone
} from 'lucide-react';
import axios from 'axios';
import { Device, Call } from '@twilio/voice-sdk';
import { motion, AnimatePresence } from 'framer-motion';

type CallStatus = 'offline' | 'initializing' | 'ready' | 'calling' | 'connected' | 'ended' | 'error';

// ─── Waveform Animation ──────────────────────────────────────────────────────

const Waveform = ({ isActive }: { isActive: boolean }) => (
  <div className="flex items-center justify-center gap-1 h-12">
    {[...Array(12)].map((_, i) => (
      <motion.div
        key={i}
        animate={isActive ? {
          height: [10, Math.random() * 40 + 10, 10],
          opacity: [0.3, 1, 0.3],
        } : { height: 4, opacity: 0.2 }}
        transition={{
          repeat: Infinity,
          duration: 0.5 + Math.random() * 0.5,
          ease: "easeInOut"
        }}
        className="w-1.5 bg-green-400 rounded-full"
      />
    ))}
  </div>
);

// ─── Inline AI Avatar (no external image needed) ─────────────────────────────

const AIAvatar = ({ isConnected }: { isConnected: boolean }) => (
  <div
    style={{
      width: 96, height: 96, borderRadius: '50%',
      background: 'linear-gradient(135deg, #6366f1, #8b5cf6, #06b6d4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      border: isConnected ? '4px solid #22c55e' : '4px solid rgba(255,255,255,0.1)',
      boxShadow: isConnected ? '0 0 30px rgba(34,197,94,0.3)' : 'none',
      transition: 'all 0.4s',
      fontSize: 40,
      position: 'relative' as const
    }}
  >
    🤖
  </div>
);

// ─── MAIN DIALER COMPONENT ───────────────────────────────────────────────────

export default function WebVoiceButton() {
  const [device, setDevice] = useState<Device | null>(null);
  const [activeCall, setActiveCall] = useState<Call | null>(null);
  const [status, setStatus] = useState<CallStatus>('offline');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [dialedNumber, setDialedNumber] = useState('');
  const [timer, setTimer] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const deviceRef = useRef<Device | null>(null);

  // ─── CLEANUP ───────────────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      if (activeCall) activeCall.disconnect();
      if (deviceRef.current) deviceRef.current.destroy();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // ─── TWILIO LOGIC ──────────────────────────────────────────────────────────

  const initializeDevice = async () => {
    setStatus('initializing');
    setError(null);
    try {
      const res = await axios.get('http://localhost:5000/api/call/token');
      const { token } = res.data;

      if (!token) {
        throw new Error('No token received. Check backend Twilio config.');
      }

      const newDevice = new Device(token, {
        codecPreferences: [Call.Codec.Opus, Call.Codec.PCMU],
        enableIceRestart: true,
      });

      newDevice.on('registered', () => {
        console.log('Twilio Device Registered');
        setStatus('ready');
      });

      newDevice.on('error', (err: any) => {
        console.error('Twilio Device Error:', err);
        if (err.message?.includes('destroyed')) {
          setStatus('offline');
          setDevice(null);
          deviceRef.current = null;
        } else {
          setError(`System Error: ${err.message}`);
          setStatus('error');
        }
      });

      await newDevice.register();
      setDevice(newDevice);
      deviceRef.current = newDevice;
    } catch (err: any) {
      console.error('Initialization Failed:', err);
      setError(`Connection failed: ${err.message}`);
      setStatus('error');
    }
  };

  const startCall = async () => {
    if (!device) return;
    if ((device as any).state === 'destroyed') {
      await initializeDevice();
      return;
    }

    setStatus('calling');
    setError(null);
    try {
      const call = await device.connect({
        params: { To: 'Praveen-AI-Medical-Interface' }
      });

      call.on('accept', () => {
        console.log('Call Connected');
        setStatus('connected');
        startTimer();
      });

      call.on('disconnect', () => {
        console.log('Call Ended');
        handleCallEnd();
      });

      call.on('error', (err: any) => {
        console.error('Call Error:', err);
        setError(`Call Error: ${err.message}`);
        handleCallEnd();
      });

      setActiveCall(call);
    } catch (err: any) {
      setError(`Failed: ${err.message}`);
      setStatus('ready');
    }
  };

  const handleCallEnd = () => {
    setStatus('ready');
    setActiveCall(null);
    setTimer(0);
    stopTimer();
    setIsMuted(false);
  };

  const hangup = () => {
    if (activeCall) activeCall.disconnect();
  };

  const sendDigit = (digit: string) => {
    setDialedNumber(prev => prev + digit);
    if (activeCall) {
      console.log("DTMF Sent:", digit);
      activeCall.sendDigits(digit);
    }
  };

  const deleteDigit = () => {
    setDialedNumber(prev => prev.slice(0, -1));
  };

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
  };

  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const formatTimer = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleMute = () => {
    if (activeCall) {
      const newMute = !isMuted;
      activeCall.mute(newMute);
      setIsMuted(newMute);
    }
  };

  const statusLabel: Record<CallStatus, string> = {
    offline: 'Setup Required',
    initializing: 'Connecting...',
    ready: 'Ready to Call',
    calling: 'Calling...',
    connected: 'Connected',
    ended: 'Call Ended',
    error: 'Error'
  };

  // ─── UI ────────────────────────────────────────────────────────────────────

  return (
    <>
      {/* Floating Entry Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsModalOpen(true)}
        style={{
          position: 'fixed', bottom: 32, right: 32,
          width: 64, height: 64,
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 8px 32px rgba(99,102,241,0.4)',
          zIndex: 9000, border: 'none', cursor: 'pointer',
          color: 'white'
        }}
      >
        <Smartphone size={28} />
      </motion.button>

      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed', inset: 0, zIndex: 9999,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
              padding: 16
            }}
            onClick={() => !activeCall && setIsModalOpen(false)}
          >
            <motion.div
              initial={{ y: 100, scale: 0.9, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 100, scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', damping: 20 }}
              style={{
                width: '100%', maxWidth: 380,
                background: '#0a0a1a',
                borderRadius: 40,
                overflow: 'hidden',
                border: '1px solid rgba(255,255,255,0.08)',
                boxShadow: '0 0 80px rgba(0,0,0,0.6)',
                display: 'flex', flexDirection: 'column',
                maxHeight: '92vh'
              }}
              onClick={e => e.stopPropagation()}
            >
              {/* Header */}
              <div style={{
                padding: '16px 24px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                background: 'linear-gradient(to bottom, rgba(255,255,255,0.05), transparent)'
              }}>
                <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                  {[3, 4, 5, 6].map((h, i) => (
                    <div key={i} style={{ width: 6, height: h * 4, background: i === 3 ? 'white' : 'rgba(255,255,255,0.4)', borderRadius: 4 }} />
                  ))}
                  <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)', fontWeight: 700, marginLeft: 8 }}>LTE</span>
                </div>
                {!activeCall && (
                  <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', padding: 8, borderRadius: 8 }}>
                    <X size={20} />
                  </button>
                )}
              </div>

              {/* AI Info Area */}
              <div style={{ flex: 1, padding: '8px 24px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                <motion.div
                  animate={status === 'connected' ? { scale: [1, 1.05, 1] } : {}}
                  transition={{ repeat: Infinity, duration: 4 }}
                  style={{ position: 'relative', marginBottom: 16 }}
                >
                  <AIAvatar isConnected={status === 'connected'} />
                  {status === 'connected' && (
                    <motion.div
                      animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                      style={{
                        position: 'absolute', inset: -8,
                        borderRadius: '50%',
                        background: 'rgba(34,197,94,0.2)'
                      }}
                    />
                  )}
                </motion.div>

                <h2 style={{ fontSize: 22, fontWeight: 900, color: 'white', marginBottom: 4 }}>Virtual Guide AI</h2>
                <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8 }}>
                  MCC-MRF Innovation Park
                </p>

                {status === 'connected' ? (
                  <span style={{ color: '#22c55e', fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 1 }} style={{ width: 8, height: 8, background: '#22c55e', borderRadius: '50%' }} />
                    {formatTimer(timer)}
                  </span>
                ) : (
                  <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 8 }}>
                    {statusLabel[status]}
                  </span>
                )}

                <Waveform isActive={status === 'connected'} />

                {/* Error display */}
                {error && (
                  <div style={{ margin: '8px 0', padding: '8px 12px', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 12, fontSize: 11, color: '#f87171', maxWidth: '100%', wordBreak: 'break-word' }}>
                    {error}
                  </div>
                )}

                {/* Dialed Number */}
                <div style={{ marginTop: 8, marginBottom: 4, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: 32, fontWeight: 300, color: 'white', letterSpacing: '0.15em' }}>
                    {dialedNumber}
                  </span>
                </div>
              </div>

              {/* Controls */}
              <div style={{
                background: 'rgba(255,255,255,0.04)',
                backdropFilter: 'blur(20px)',
                padding: '16px 16px 24px',
                borderRadius: '40px 40px 0 0',
                borderTop: '1px solid rgba(255,255,255,0.08)',
                marginTop: 'auto'
              }}>
                {status === 'offline' || status === 'error' ? (
                  <button
                    onClick={initializeDevice}
                    style={{
                      width: '100%', padding: '20px',
                      borderRadius: 24, background: 'white',
                      color: 'black', border: 'none', cursor: 'pointer',
                      fontWeight: 900, fontSize: 12,
                      textTransform: 'uppercase', letterSpacing: '0.2em',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12
                    }}
                  >
                    <ShieldCheck size={18} /> Setup Secure Channel
                  </button>
                ) : status === 'initializing' ? (
                  <div style={{ textAlign: 'center', padding: 20 }}>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                      style={{ width: 32, height: 32, border: '3px solid rgba(255,255,255,0.2)', borderTop: '3px solid white', borderRadius: '50%', margin: '0 auto 12px' }}
                    />
                    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }}>Establishing secure channel...</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {/* Keypad */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px 16px', padding: '0 32px' }}>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, '*', 0, '#'].map((key) => (
                        <motion.button
                          key={key}
                          whileTap={{ scale: 0.85 }}
                          onClick={() => sendDigit(key.toString())}
                          style={{
                            width: 56, height: 56, borderRadius: '50%',
                            background: 'rgba(255,255,255,0.08)',
                            border: '1px solid rgba(255,255,255,0.05)',
                            color: 'white', fontSize: 20, fontWeight: 500,
                            cursor: 'pointer', display: 'flex',
                            flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                            margin: '0 auto'
                          }}
                        >
                          {key}
                        </motion.button>
                      ))}
                    </div>

                    {/* Action Row */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px' }}>
                      <button
                        onClick={toggleMute}
                        style={{
                          width: 64, height: 64, borderRadius: '50%',
                          background: isMuted ? 'white' : 'rgba(255,255,255,0.1)',
                          color: isMuted ? 'black' : 'white',
                          border: 'none', cursor: 'pointer',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          transition: 'all 0.2s'
                        }}
                      >
                        {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
                      </button>

                      {status === 'connected' || status === 'calling' ? (
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={hangup}
                          style={{
                            width: 80, height: 80, borderRadius: '50%',
                            background: '#ef4444',
                            border: 'none', cursor: 'pointer',
                            color: 'white',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: '0 8px 24px rgba(239,68,68,0.4)'
                          }}
                        >
                          <PhoneOff size={32} />
                        </motion.button>
                      ) : (
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={startCall}
                          style={{
                            width: 80, height: 80, borderRadius: '50%',
                            background: '#22c55e',
                            border: 'none', cursor: 'pointer',
                            color: 'white',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: '0 8px 24px rgba(34,197,94,0.4)'
                          }}
                        >
                          <Phone size={32} />
                        </motion.button>
                      )}

                      <button
                        onClick={deleteDigit}
                        onContextMenu={e => { e.preventDefault(); setDialedNumber(''); }}
                        style={{
                          width: 64, height: 64, borderRadius: '50%',
                          background: 'rgba(255,255,255,0.1)',
                          border: 'none', cursor: 'pointer',
                          color: 'white',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          transition: 'all 0.2s'
                        }}
                      >
                        <Delete size={24} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
