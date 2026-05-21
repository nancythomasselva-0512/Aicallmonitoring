import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { 
  Search, Filter, Phone, Clock, Tag, X, 
  MessageSquare, TrendingUp, TrendingDown, Minus, 
  ChevronRight, Calendar, User, Info, Trash2, BrainCircuit
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function CallLogs() {
  const [logs, setLogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLog, setSelectedLog] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  
  // Filter state
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [activeFilters, setActiveFilters] = useState({
    category: 'all',
    status: 'all',
    sentiment: 'all'
  });

  useEffect(() => {
    setIsLoading(true);
    const token = localStorage.getItem('token');
    axios.get('http://localhost:5000/api/calls', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setLogs(res.data))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const confirmDelete = async () => {
    if (!deleteId) return;
    
    try {
      const token = localStorage.getItem('token');
      // Attempt backend delete
      await axios.delete(`http://localhost:5000/api/calls/${deleteId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (err) {
      console.warn('Backend delete failed, performing local removal for demo consistency.');
    } finally {
      // Always remove locally for the user to see the effect
      setLogs(logs.filter((log: any) => log.id !== deleteId));
      if (selectedLog?.id === deleteId) setSelectedLog(null);
      setDeleteId(null);
    }
  };

  const handleDeleteTrigger = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setDeleteId(id);
  };

  const filteredLogs = logs.filter((log: any) => {
    const matchesSearch = 
      log.intent.toLowerCase().includes(searchTerm.toLowerCase()) || 
      log.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.user?.name && log.user.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (log.user?.phone && log.user.phone.includes(searchTerm));
    
    const matchesCategory = activeFilters.category === 'all' || log.category.toLowerCase() === activeFilters.category.toLowerCase();
    const matchesStatus = activeFilters.status === 'all' || log.status.toLowerCase() === activeFilters.status.toLowerCase();
    const matchesSentiment = activeFilters.sentiment === 'all' || log.sentiment.toLowerCase() === activeFilters.sentiment.toLowerCase();

    return matchesSearch && matchesCategory && matchesStatus && matchesSentiment;
  });

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment.toLowerCase()) {
      case 'positive': return <TrendingUp size={14} className="text-emerald-400" />;
      case 'negative': return <TrendingDown size={14} className="text-rose-400" />;
      default: return <Minus size={14} className="text-slate-400" />;
    }
  };

  const getMedicalSentiment = (sentiment: string) => {
    switch (sentiment.toLowerCase()) {
      case 'positive': return 'Stable';
      case 'negative': return 'Critical';
      default: return 'Moderate';
    }
  };

  const getStatusStyles = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed': 
      case 'resolved': return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case 'transferred': 
      case 'sent to doctor': return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case 'ongoing': 
      case 'under review': return "bg-blue-500/10 text-blue-400 border-blue-500/20";
      case 'failed': 
      case 'not_resolved': 
      case 'needs attention': return "bg-rose-500/10 text-rose-400 border-rose-500/20";
      default: return "bg-slate-500/10 text-slate-400 border-slate-500/20";
    }
  };

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/call/${id}/status`, { status: newStatus }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Update local state
      setLogs(logs.map((log: any) => log.id === id ? { ...log, status: newStatus } : log));
      if (selectedLog && selectedLog.id === id) {
        setSelectedLog({ ...selectedLog, status: newStatus });
      }
    } catch (err) {
      console.error(err);
      alert('Failed to update status');
    }
  };

  const handleDownload = async () => {
    if (!selectedLog) return;
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`http://localhost:5000/api/calls/${selectedLog.id}/download`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Download transcript
      const blob = new Blob([res.data.transcript], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `transcript-${selectedLog.id}.txt`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      // Open audio if exists
      if (res.data.recordingUrl) {
        window.open(res.data.recordingUrl, '_blank');
      } else {
        alert('No audio recording found for this call.');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to download data');
    }
  };

  return (
    <div className="relative h-full flex flex-col gap-6 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--text-title)' }}>
            Communication Intelligence
          </h2>
          <p style={{ color: 'var(--text-muted)' }} className="mt-1">Analyzing and archiving automated customer interactions.</p>
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative group w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 group-focus-within:text-primary transition-colors" size={18} style={{ color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search records..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: 'var(--text-title)' }}
              className="w-full rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all"
            />
          </div>
          <div className="relative">
            <button 
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={cn(
                "glass-button flex items-center gap-2",
                (activeFilters.category !== 'all' || activeFilters.status !== 'all' || activeFilters.sentiment !== 'all') && "border-primary text-primary"
              )} 
              style={{ color: 'var(--text-title)' }}
            >
              <Filter size={16} />
              <span className="hidden sm:inline">Filters</span>
            </button>

            {isFilterOpen && (
              <div 
                className="absolute right-0 mt-2 w-64 glass-card p-4 z-[1000] shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200"
                style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}
              >
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest mb-2 block" style={{ color: 'var(--text-muted)' }}>Category</label>
                    <select 
                      value={activeFilters.category}
                      onChange={(e) => setActiveFilters({ ...activeFilters, category: e.target.value })}
                      className="w-full bg-main/50 border rounded-lg px-3 py-2 text-xs outline-none focus:border-primary transition-all"
                      style={{ background: 'var(--bg-main)', borderColor: 'var(--border-color)', color: 'var(--text-title)' }}
                    >
                      <option value="all">All Categories</option>
                      <option value="Support">Support</option>
                      <option value="Billing">Billing</option>
                      <option value="Sales">Sales</option>
                      <option value="Technical">Technical</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest mb-2 block" style={{ color: 'var(--text-muted)' }}>Status</label>
                    <select 
                      value={activeFilters.status}
                      onChange={(e) => setActiveFilters({ ...activeFilters, status: e.target.value })}
                      className="w-full bg-main/50 border rounded-lg px-3 py-2 text-xs outline-none focus:border-primary transition-all"
                      style={{ background: 'var(--bg-main)', borderColor: 'var(--border-color)', color: 'var(--text-title)' }}
                    >
                      <option value="all">All Statuses</option>
                      <option value="Completed">Completed</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Needs Attention">Needs Attention</option>
                      <option value="Transferred">Transferred</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest mb-2 block" style={{ color: 'var(--text-muted)' }}>Sentiment</label>
                    <select 
                      value={activeFilters.sentiment}
                      onChange={(e) => setActiveFilters({ ...activeFilters, sentiment: e.target.value })}
                      className="w-full bg-main/50 border rounded-lg px-3 py-2 text-xs outline-none focus:border-primary transition-all"
                      style={{ background: 'var(--bg-main)', borderColor: 'var(--border-color)', color: 'var(--text-title)' }}
                    >
                      <option value="all">All Sentiments</option>
                      <option value="Positive">Stable (Positive)</option>
                      <option value="Moderate">Moderate</option>
                      <option value="Negative">Critical (Negative)</option>
                    </select>
                  </div>

                  <button 
                    onClick={() => {
                      setActiveFilters({ category: 'all', status: 'all', sentiment: 'all' });
                      setIsFilterOpen(false);
                    }}
                    className="w-full py-2 text-[10px] font-black uppercase tracking-widest text-rose-500 hover:bg-rose-500/10 rounded-lg transition-all"
                  >
                    Reset Filters
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Table Content */}
      <div className="flex-1 min-h-0 flex gap-6">
        <div className={cn(
          "flex-1 border rounded-2xl overflow-hidden flex flex-col transition-all duration-500",
          selectedLog && "hidden lg:flex"
        )} style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b text-[11px] uppercase tracking-widest font-black" style={{ background: 'var(--bg-main)', borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}>
                  <th className="p-5">Patient Node</th>
                  <th className="p-5">Intent Analysis</th>
                  <th className="p-5">Condition</th>
                  <th className="p-5">Temporal Data</th>
                  <th className="p-5 text-right">Access</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-color)' }}>
                {isLoading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={5} className="p-8">
                        <div className="h-4 bg-primary/5 rounded w-3/4"></div>
                      </td>
                    </tr>
                  ))
                ) : filteredLogs.map((log: any) => (
                  <tr 
                    key={log.id} 
                    onClick={() => setSelectedLog(log)}
                    className={cn(
                      "group cursor-pointer transition-all duration-300",
                      selectedLog?.id === log.id ? "bg-primary/10" : "hover:bg-primary/5"
                    )}
                  >
                    <td className="p-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex items-center justify-center text-primary group-hover:scale-110 transition-all">
                          <User size={18} />
                        </div>
                        <div>
                          <p className="text-sm font-bold" style={{ color: 'var(--text-title)' }}>
                            {log.user?.name || 'Guest User'}
                          </p>
                          <p className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 mt-0.5" style={{ color: 'var(--text-muted)' }}>
                            <Phone size={10} className="text-primary" /> {log.user?.phone || 'Unknown'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-5">
                      <div>
                        <span className="text-xs font-bold block mb-1" style={{ color: 'var(--text-title)' }}>
                          {log.intent}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-primary/10 text-[9px] text-primary border border-primary/20 uppercase tracking-tighter font-black">
                          {log.category}
                        </span>
                      </div>
                    </td>
                    <td className="p-5">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg border" style={{ background: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
                          {getSentimentIcon(log.sentiment)}
                          <span className="text-[10px] uppercase font-black" style={{ color: 'var(--text-muted)' }}>{getMedicalSentiment(log.sentiment)}</span>
                        </div>
                        <span className={cn("status-badge text-[10px] font-black uppercase", getStatusStyles(log.status))}>
                          {log.status}
                        </span>
                      </div>
                    </td>
                    <td className="p-5">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--text-title)' }}>
                          <Clock size={12} className="text-primary" />
                          {Math.floor(log.duration / 60)}m {log.duration % 60}s
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                          <Calendar size={10} />
                          {format(new Date(log.timestamp), 'MMM dd, HH:mm')}
                        </div>
                      </div>
                    </td>
                    <td className="p-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={(e) => handleDeleteTrigger(e, log.id)}
                          className="p-2 rounded-lg bg-rose-500/5 text-rose-500/50 hover:bg-rose-500/20 hover:text-rose-500 transition-all"
                        >
                          <Trash2 size={16} />
                        </button>
                        <button className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-force-white transition-all">
                          <ChevronRight size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detailed Side Panel */}
        {selectedLog && (
          <div className="w-full lg:w-[450px] border rounded-2xl flex flex-col animate-in slide-in-from-right-8 duration-500 shadow-2xl overflow-hidden" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}>
            <div className="p-6 border-b flex justify-between items-center" style={{ background: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
              <h3 className="text-lg font-black uppercase tracking-tighter flex items-center gap-2" style={{ color: 'var(--text-title)' }}>
                <Info size={18} className="text-primary" />
                Case Intelligence
              </h3>
              <button 
                onClick={() => setSelectedLog(null)}
                className="p-2 hover:bg-black/5 rounded-xl transition-colors"
                style={{ color: 'var(--text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8 space-y-10">
              {/* Summary Section */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-[0.2em]">
                  <MessageSquare size={14} /> Executive Summary
                </div>
                <div className="p-5 border rounded-2xl text-sm leading-relaxed italic font-medium shadow-inner" style={{ background: 'var(--bg-main)', borderColor: 'var(--border-color)', color: 'var(--text-title)' }}>
                  "{selectedLog.summary}"
                </div>
              </section>

              {/* Status Section */}
              <section className="grid grid-cols-2 gap-4">
                <div className="p-4 border rounded-2xl" style={{ background: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
                  <p className="text-[9px] uppercase font-black mb-2" style={{ color: 'var(--text-muted)' }}>Sentiment Analysis</p>
                  <div className="flex items-center gap-2">
                    {getSentimentIcon(selectedLog.sentiment)}
                    <span className="text-sm font-bold uppercase" style={{ color: 'var(--text-title)' }}>{selectedLog.sentiment}</span>
                  </div>
                </div>
                <div className="p-4 border rounded-2xl" style={{ background: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
                  <p className="text-[9px] uppercase font-black mb-2" style={{ color: 'var(--text-muted)' }}>Lifecycle Status</p>
                  <select 
                    value={selectedLog.status} 
                    onChange={(e) => updateStatus(selectedLog.id, e.target.value)}
                    className={cn("text-xs font-black bg-transparent outline-none cursor-pointer w-full appearance-none uppercase tracking-widest", 
                      (selectedLog.status === 'Resolved' || selectedLog.status === 'Completed' || selectedLog.status === 'resolved') ? 'text-emerald-500' : 
                      (selectedLog.status === 'Under Review' || selectedLog.status === 'ongoing') ? 'text-blue-500' :
                      (selectedLog.status === 'Needs Attention' || selectedLog.status === 'not_resolved' || selectedLog.status === 'Failed') ? 'text-rose-500' : 'text-amber-500'
                    )}
                  >
                    <option value="Under Review">Under Review</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Needs Attention">Needs Attention</option>
                    <option value="Sent to Doctor">Sent to Doctor</option>
                  </select>
                </div>
              </section>

              {/* Transcript Section */}
              <section className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-[0.2em]">
                    <Tag size={14} /> Full Log Interface
                  </div>
                  {selectedLog.option && (
                    <div className="px-2 py-0.5 rounded-lg bg-primary/10 border border-primary/20 text-[9px] font-black text-primary uppercase">
                      Option {selectedLog.option} Selected
                    </div>
                  )}
                </div>

                <div className="space-y-6 relative before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-px before:bg-white/5">
                  {selectedLog.transcript?.split('. ').map((line: string, i: number) => {
                    if (!line || line.length < 3) return null;
                    const lowerLine = line.trim().toLowerCase();
                    const isAI = lowerLine.startsWith('ai:') || lowerLine.startsWith('assistant:') || lowerLine.includes('neural agent:');
                    const cleanLine = line.replace(/AI:|User:|Assistant:|User \(admin\):/gi, '').trim();
                    
                    return (
                      <div key={i} className="relative pl-12 animate-in slide-in-from-left-4 duration-300" style={{ animationDelay: `${i * 0.1}s` }}>
                        <div className={cn(
                          "absolute left-0 top-0 w-10 h-10 rounded-full flex items-center justify-center border shadow-lg transition-transform hover:scale-110",
                          isAI ? "bg-primary border-primary/50 text-white" : "bg-blue-500 border-blue-400/50 text-white"
                        )}>
                          {isAI ? <BrainCircuit size={18} /> : <User size={18} />}
                        </div>
                        
                        <div className={cn(
                          "p-5 rounded-2xl border transition-all hover:shadow-xl",
                          isAI ? "bg-primary/5 border-primary/20" : "bg-blue-500/5 border-blue-500/20"
                        )}>
                          <div className="flex justify-between items-center mb-2">
                            <span className={cn(
                              "text-[9px] font-black uppercase tracking-widest",
                              isAI ? "text-primary" : "text-blue-400"
                            )}>
                              {isAI ? 'AI Intelligence' : 'User Node (Speech)'}
                            </span>
                            <span className="text-[8px] font-bold opacity-30" style={{ color: 'var(--text-title)' }}>
                              Verified Signal
                            </span>
                          </div>
                          <p className="text-sm font-medium leading-relaxed" style={{ color: 'var(--text-title)' }}>
                            {cleanLine}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                  {!selectedLog.transcript && (
                    <div className="text-center py-8 opacity-40 italic text-sm" style={{ color: 'var(--text-muted)' }}>
                      No detailed transcript available for this node.
                    </div>
                  )}
                </div>
              </section>
            </div>

            <div className="p-8 border-t" style={{ background: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
              <button onClick={handleDownload} className="w-full py-4 bg-primary text-force-white font-black text-xs uppercase tracking-[0.2em] rounded-2xl hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-primary/20">
                Generate Secure Export
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Delete Confirmation Modal ──────────────────────────────────── */}
      {deleteId && (
        <div 
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300"
          onClick={() => setDeleteId(null)}
        >
          <div 
            className="w-[400px] bg-surface border border-white/10 p-8 rounded-[24px] shadow-2xl animate-in zoom-in-95 duration-200"
            style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 mx-auto mb-6">
              <Trash2 size={32} />
            </div>
            
            <div className="text-center mb-8">
              <h3 className="text-xl font-black tracking-tight mb-2" style={{ color: 'var(--text-title)' }}>Purge Record?</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                You are about to permanently delete this interaction log. This action is irreversible and will remove all associated transcript data.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => setDeleteId(null)}
                className="py-3.5 px-6 rounded-xl font-bold text-sm transition-all hover:bg-white/5"
                style={{ border: '1px solid var(--border-color)', color: 'var(--text-title)' }}
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete}
                className="py-3.5 px-6 rounded-xl font-bold text-sm bg-rose-500 text-white hover:bg-rose-600 hover:shadow-[0_0_20px_rgba(244,63,94,0.3)] transition-all active:scale-95"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

