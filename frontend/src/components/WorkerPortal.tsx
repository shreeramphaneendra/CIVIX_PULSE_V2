'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase, Grievance, Worker } from '@/lib/supabase';

// ═══════════════════════════════════════
// TOAST COMPONENT
// ═══════════════════════════════════════
function Toast({ message, type = 'info', onClose }: { message: string; type?: 'info' | 'error'; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, 5000);
    return () => clearTimeout(t);
  }, [onClose]);

  const color = type === 'error' ? '#ff003c' : '#39ff14';
  const bg = type === 'error' ? 'bg-[#ff003c]/10' : 'bg-[#39ff14]/10';
  const glow = type === 'error' ? 'shadow-[0_0_30px_rgba(255,0,60,0.15)]' : 'shadow-[0_0_30px_rgba(57,255,20,0.15)]';

  return (
    <motion.div
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 100, opacity: 0 }}
      className={`fixed top-6 right-6 z-50 max-w-sm p-4 rounded-2xl backdrop-blur-xl ${bg} ${glow}`}
    >
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${color}33` }}>
          <svg className="w-4 h-4" style={{ color }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            {type === 'error' ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            )}
          </svg>
        </div>
        <p className="text-sm font-semibold" style={{ color }}>{message}</p>
      </div>
    </motion.div>
  );
}

// ═══════════════════════════════════════
// AUTH GATE — Compact premium login
// ═══════════════════════════════════════
function AuthGate({ onLogin, onBack }: { onLogin: (worker: Worker) => void; onBack: () => void }) {
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { data, error: dbError } = await supabase
        .from('workers')
        .select('*')
        .eq('worker_login_id', loginId.trim())
        .eq('password', password)
        .single();

      if (dbError || !data) {
        setError('Invalid credentials or access denied.');
      } else {
        onLogin(data as Worker);
      }
    } catch (err) {
      console.error(err);
      setError('Connection failed. Database offline?');
    }

    setLoading(false);
  };

  return (
    <div className="portal-overlay">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 22 }}
        className="portal-card-narrow glass-panel"
      >
        <div className="portal-content p-5 md:p-7">
          <button onClick={onBack} className="flex items-center gap-2 text-xs font-mono-data text-slate-500 hover:text-[#ffaa00] transition-colors mb-5">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Gateway
          </button>

          <div className="text-center mb-6">
            <div className="w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-[0_0_24px_rgba(255,170,0,0.12)]" style={{ background: '#1c1511' }}>
              <svg className="w-7 h-7 text-[#ffaa00]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h2 className="heading-lg text-white mb-2">
              Worker Deck
            </h2>
            <p className="text-[13px] text-slate-400 font-light leading-relaxed">
              Authenticate to access dispatch console
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[11px] font-mono-data text-slate-500 uppercase tracking-[0.2em] mb-2 block text-center">
                Worker Login ID
              </label>
              <input
                type="text"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                className="w-full rounded-xl px-5 py-3 text-center text-[14px] text-white placeholder-slate-600 glass-input"
                placeholder="e.g. w123"
              />
            </div>

            <div>
              <label className="text-[11px] font-mono-data text-slate-500 uppercase tracking-[0.2em] mb-2 block text-center">
                Access Code
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl px-5 py-3 text-center text-[14px] text-white placeholder-slate-600 glass-input"
                placeholder="Enter password"
              />
            </div>

            {error && (
              <p className="text-[13px] text-[#ff003c] font-mono-data text-center">⚠ {error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 text-[14px] font-bold text-center rounded-xl bg-gradient-to-r from-[#ffaa00]/80 to-[#ff5500]/80 text-white disabled:opacity-50 hover:shadow-[0_16px_40px_rgba(255,170,0,0.15)] transition-all duration-300 active:scale-[0.985]"
            >
              {loading ? 'Authenticating...' : 'Unlock Deck'}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}

// ═══════════════════════════════════════
// KANBAN TASK CARD
// ═══════════════════════════════════════
const priorityConfig: Record<string, { color: string; bg: string }> = {
  CRITICAL: { color: '#ff003c', bg: 'rgba(255,0,60,0.08)' },
  HIGH: { color: '#ffaa00', bg: 'rgba(255,170,0,0.08)' },
  LOW: { color: '#00f0ff', bg: 'rgba(0,240,255,0.08)' },
};

function TaskCard({
  grievance,
  workerId,
  onResolveStart,
  onResolveSuccess,
  onResolveError
}: {
  grievance: Grievance;
  workerId: string;
  onResolveStart: () => void;
  onResolveSuccess: () => void;
  onResolveError: (msg: string) => void;
}) {
  const p = priorityConfig[grievance.priority_level || 'LOW'] || priorityConfig.LOW;
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    onResolveStart();

    try {
      // 1. Upload to Supabase Storage 'resolutions'
      const fileExt = file.name.split('.').pop();
      const fileName = `${workerId}/${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from('resolutions')
        .upload(fileName, file);

      if (uploadError) throw new Error('Failed to upload image to Supabase');

      const { data: { publicUrl } } = supabase.storage
        .from('resolutions')
        .getPublicUrl(fileName);

      // 2. POST to backend AI verification
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';
      const res = await fetch(`${backendUrl}/agent-workflow/verify-resolution`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task_id: grievance.id,
          resolution_image_url: publicUrl,
          worker_id: workerId
        })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || 'Backend verification failed or offline.');
      }

      const result = await res.json();
      if (result.status === 'success') {
        onResolveSuccess();
      } else {
        throw new Error(result.reason || 'Verification rejected by AI.');
      }
    } catch (err: any) {
      console.error(err);
      onResolveError(err.message || 'An unknown error occurred.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div 
      className="rounded-2xl p-6 flex flex-col h-full glass-card glass-card-amber"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <span className="text-lg leading-none font-bold text-white tracking-tight block mb-1.5">{grievance.category?.replace('_', ' ') || 'General Issue'}</span>
          <span className="block text-[11px] font-mono-data text-[#ffaa00] uppercase tracking-widest">
            {grievance.extracted_location || 'Unknown Zone'}
          </span>
        </div>
        <span
          className="text-[10px] font-mono-data font-bold px-2.5 py-1 rounded-lg uppercase tracking-wider flex-shrink-0"
          style={{ color: p.color, background: p.bg }}
        >
          {grievance.priority_level}
        </span>
      </div>

      <p className="text-[13px] text-slate-400 mb-6 leading-relaxed flex-1">
        {grievance.original_complaint}
      </p>

      <div className="flex items-center justify-between text-[10px] font-mono-data text-slate-500 mb-4 border-t border-white/5 pt-4">
        <span className="px-2.5 py-1 rounded-md" style={{ background: 'rgba(255,255,255,0.05)' }}>📍 {grievance.lat?.toFixed(4)}, {grievance.lng?.toFixed(4)}</span>
        <span>{new Date(grievance.created_at).toLocaleDateString()}</span>
      </div>

      {grievance.status !== 'Resolved' ? (
        <>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileChange}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="w-full rounded-xl py-3.5 text-[13px] font-bold bg-[#39ff14]/10 hover:bg-[#39ff14]/20 text-[#39ff14] disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
          >
            {uploading ? (
              <>
                <div className="w-4 h-4 border-2 border-[#39ff14]/30 border-t-[#39ff14] rounded-full animate-spin" />
                Auditing & Verifying...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Capture Resolution
              </>
            )}
          </button>
        </>
      ) : (
        <div className="w-full rounded-xl py-3.5 text-[13px] font-bold bg-[#39ff14]/10 text-[#39ff14] pointer-events-none flex items-center justify-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Resolved & Broadcasted
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════
// MAIN WORKER PORTAL
// ═══════════════════════════════════════
export default function WorkerPortal({ onBack }: { onBack: () => void }) {
  const [authedUser, setAuthedUser] = useState<Worker | null>(null);
  const [tasks, setTasks] = useState<Grievance[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'info' | 'error' } | null>(null);
  const [filter, setFilter] = useState<'all' | 'Open' | 'Resolved'>('all');

  const fetchTasks = useCallback(async () => {
    if (!authedUser) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('grievances')
        .select('*')
        .eq('assigned_worker', authedUser.id)
        .order('created_at', { ascending: false });

      if (!error && data) setTasks(data);
    } catch (err) {
      console.error('Failed to fetch tasks:', err);
    }
    setLoading(false);
  }, [authedUser]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Auth Gate
  if (!authedUser) {
    return <AuthGate onLogin={setAuthedUser} onBack={onBack} />;
  }

  const filteredTasks = filter === 'all' ? tasks : tasks.filter(t => t.status === filter);
  const openCount = tasks.filter(t => t.status === 'Open' || t.status === 'In_Progress' || t.status === 'Merged').length;
  const resolvedCount = tasks.filter(t => t.status === 'Resolved').length;

  return (
    <div className="absolute inset-0 flex flex-col min-h-[100dvh] overflow-hidden">
      {/* Toast */}
      <AnimatePresence>
        {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      </AnimatePresence>

      {/* Deck Header */}
      <div className="px-4 md:px-8 py-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.05)', background: 'rgba(2,6,23,0.5)', backdropFilter: 'blur(20px)' }}>
        <div className="max-w-[1800px] mx-auto">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-1.5">
                <div className="w-2 h-2 rounded-full bg-[#39ff14] animate-pulse" />
                <span className="text-xs font-mono-data text-[#39ff14] uppercase tracking-[0.2em]">
                  Active Session
                </span>
              </div>
              <h2 className="text-xl md:text-2xl font-extrabold tracking-tighter text-white">
                Welcome, <span className="text-[#00f0ff]">{authedUser.name}</span>
              </h2>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="text-center px-5 py-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.025)' }}>
                <span className="block text-2xl font-bold font-mono-data text-[#ffaa00]">{openCount}</span>
                <span className="text-[10px] text-slate-500 uppercase tracking-widest mt-0.5 block">Active</span>
              </div>
              <div className="text-center px-5 py-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.025)' }}>
                <span className="block text-2xl font-bold font-mono-data text-[#39ff14]">{resolvedCount}</span>
                <span className="text-[10px] text-slate-500 uppercase tracking-widest mt-0.5 block">Resolved</span>
              </div>
              <button
                onClick={() => setAuthedUser(null)}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-400 bg-white/[0.02] hover:text-[#ff003c] transition-all"
              >
                Logout
              </button>
              <button
                onClick={onBack}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-300 bg-white/[0.04] hover:bg-white/[0.08] transition-all"
              >
                Exit
              </button>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-2 mt-4">
            {(['all', 'Open', 'Resolved'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${filter === f ? 'bg-[#00f0ff]/10 text-[#00f0ff]' : 'text-slate-500 hover:text-white hover:bg-white/[0.03]'}`}
              >
                {f === 'all' ? 'All Tasks' : f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Kanban Grid */}
      <div className="flex-1 overflow-y-auto py-6 px-4 md:px-6 lg:px-8 min-h-0">
        <div className="max-w-[1800px] mx-auto">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="w-10 h-10 border-2 border-[#00f0ff]/30 border-t-[#00f0ff] rounded-full animate-spin mx-auto mb-4" />
                <span className="text-sm text-slate-500 font-mono-data">SYNCING REGISTRY...</span>
              </div>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="w-14 h-14 rounded-full bg-white/[0.02] flex items-center justify-center mx-auto mb-4">
                  <svg className="w-7 h-7 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                  </svg>
                </div>
                <p className="text-base text-slate-400">No tasks currently assigned to you.</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-5">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  grievance={task}
                  workerId={authedUser.id}
                  onResolveStart={() => {}}
                  onResolveSuccess={() => {
                    setToast({ msg: 'Audit Approved: Resolution Broadcasted.', type: 'info' });
                    fetchTasks();
                  }}
                  onResolveError={(msg) => setToast({ msg, type: 'error' })}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
