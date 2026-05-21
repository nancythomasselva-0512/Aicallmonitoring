import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import { 
  X, MessageSquare, ShieldCheck, 
  ArrowLeft, Smartphone, History as HistoryIcon
} from 'lucide-react';
import WebVoiceButton from '../components/WebVoiceButton';

const socket = io('http://localhost:5000');

export default function SpeakWithPraveen() {
  const navigate = useNavigate();
  const [transcription, setTranscription] = useState<{role: string, text: string}[]>([]);
  
  useEffect(() => {
    // Listen for real transcripts from the backend
    socket.on('transcription', (data) => {
      setTranscription(prev => [...prev, { role: 'Caller', text: data.text }]);
    });

    socket.on('ai_response', (data) => {
      setTranscription(prev => [...prev, { role: 'Virtual Guide AI', text: data.response || data.text || '' }]);
    });

    return () => {
      socket.off('transcription');
      socket.off('ai_response');
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 font-['Outfit'] flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <ArrowLeft size={20} className="text-slate-600" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-slate-900">Live AI Session</h1>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">End-to-End Encrypted</p>
          </div>
        </div>
        <div className="text-xl font-black text-slate-900">
          MCC-MRF <span className="text-green-500">Innovation Park</span>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full grid grid-cols-1 md:grid-cols-[1fr_400px] gap-8 p-8">
        
        {/* Left: Transcript View */}
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <MessageSquare size={16} /> Realtime Transcript
            </h2>
            <div className="flex items-center gap-2 text-green-500 text-[10px] font-bold uppercase tracking-widest">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              Live Sync
            </div>
          </div>

          <div className="flex-1 bg-white rounded-[32px] border border-slate-200 shadow-sm p-6 overflow-y-auto min-h-[500px] max-h-[700px]">
            {transcription.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center gap-4">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center">
                  <Smartphone size={32} className="opacity-20" />
                </div>
                <p className="font-medium">Use the dialer button below to start a call.<br/>Your transcript will appear here in real-time.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {transcription.map((t, i) => (
                  <div 
                    key={i} 
                    className={`p-4 rounded-2xl border ${
                      t.role === 'Caller' ? 'bg-slate-50 border-slate-100' : 'bg-green-50 border-green-100 text-green-900'
                    }`}
                  >
                    <span className="text-[10px] font-black uppercase opacity-40 block mb-1">{t.role}</span>
                    <p className="text-sm leading-relaxed">{t.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Info Sidebar */}
        <div className="flex flex-col gap-6">
          <div className="bg-slate-900 rounded-[32px] p-6 text-white overflow-hidden relative">
            <div className="relative z-10">
              <ShieldCheck className="text-green-400 mb-4" size={32} />
              <h3 className="text-xl font-bold mb-2">Secure AI Gateway</h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-6">
                You are connected to the Virtual Guide AI via a secure WebRTC channel. 
                All interactions are analyzed and logged in the Innovation Park database.
              </p>
              <div className="space-y-3">
                {['IVR Navigation Active', 'Realtime DTMF Signaling', 'Voice Sentiment Analysis', 'Campus Facility Routing'].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-slate-300">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-primary/20 blur-[60px] rounded-full" />
          </div>

          <div className="bg-white rounded-[32px] border border-slate-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <HistoryIcon size={20} className="text-slate-400" />
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-900">Recent Activity</h4>
            </div>
            <div className="space-y-4">
              <p className="text-xs text-slate-500 italic">No activity recorded for this session yet.</p>
            </div>
          </div>
        </div>
      </main>

      {/* Reusable Dialer Component */}
      <WebVoiceButton />
    </div>
  );
}
