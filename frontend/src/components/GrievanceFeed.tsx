'use client';

import { motion } from 'framer-motion';
import { Grievance } from '@/lib/supabase';

interface GrievanceFeedProps {
  grievances: Grievance[];
  loading: boolean;
  selectedId?: string;
  onSelect: (g: Grievance) => void;
}

const priorityConfig: Record<string, { color: string; bg: string; glow: string }> = {
  CRITICAL: { color: '#ff003c', bg: 'rgba(255,0,60,0.07)', glow: '0 0 30px rgba(255,0,60,0.15)' },
  HIGH:     { color: '#ffaa00', bg: 'rgba(255,170,0,0.07)', glow: '0 0 30px rgba(255,170,0,0.15)' },
  LOW:      { color: '#00f0ff', bg: 'rgba(0,240,255,0.07)', glow: '0 0 30px rgba(0,240,255,0.15)' },
};

const statusConfig: Record<string, { color: string; label: string }> = {
  Open:        { color: '#ffaa00', label: 'Open' },
  Merged:      { color: '#6366f1', label: 'Merged' },
  In_Progress: { color: '#00f0ff', label: 'In Progress' },
  Resolved:    { color: '#39ff14', label: 'Resolved' },
};

const categoryIcons: Record<string, string> = {
  Roads: '🛣️',
  Electricity: '⚡',
  Water: '💧',
  Sanitation: '🗑️',
  Public_Safety: '🛡️',
  Other: '📋',
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function GrievanceFeed({ grievances, loading, selectedId, onSelect }: GrievanceFeedProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 border-2 border-[#00f0ff]/20 border-t-[#00f0ff] rounded-full animate-spin mx-auto" />
          <span className="text-xs font-mono-data text-slate-600 uppercase tracking-[0.2em]">Fetching Intel</span>
        </div>
      </div>
    );
  }

  if (grievances.length === 0) {
    return (
      <div className="flex items-center justify-center h-full px-8">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-white/[0.02] flex items-center justify-center mx-auto">
            <svg className="w-8 h-8 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-400 mb-1">No grievances filed</p>
            <p className="text-xs text-slate-600 leading-relaxed">Use the Telegram bot below to file your first report</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Feed Header */}
      <div className="px-6 py-4 flex items-center justify-between border-b border-white/[0.04]">
        <div>
          <span className="text-xs font-mono-data text-slate-400 uppercase tracking-[0.2em]">Live Feed</span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <div className="w-1.5 h-1.5 rounded-full bg-[#ff003c] animate-pulse" />
            <span className="text-[10px] font-mono-data text-slate-600">Real-time</span>
          </div>
        </div>
        <span className="text-lg font-extrabold font-mono-data text-slate-500">{grievances.length}</span>
      </div>

      {/* Cards */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {grievances.map((g) => {
          const priority = priorityConfig[g.priority_level ?? 'LOW'] || priorityConfig.LOW;
          const status = statusConfig[g.status] || statusConfig.Open;
          const isSelected = selectedId === g.id;

          return (
            <motion.div
              key={g.id}
              whileHover={{ y: -2, transition: { duration: 0.2 } }}
              onClick={() => onSelect(g)}
              className="cursor-pointer rounded-2xl p-5 transition-all duration-300"
              style={{
                background: isSelected ? priority.bg : 'rgba(255,255,255,0.01)',
                boxShadow: isSelected ? priority.glow : 'none',
              }}
            >
              {/* Category + Priority Row */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{categoryIcons[g.category ?? 'Other'] || '📋'}</span>
                  <div>
                    <span className="text-sm font-semibold text-white block leading-tight tracking-tight">
                      {g.category?.replace('_', ' ') ?? 'Unknown'}
                    </span>
                    <span className="text-[11px] font-mono-data text-slate-500 mt-0.5 block">
                      {g.extracted_location || 'Unknown Zone'}
                    </span>
                  </div>
                </div>
                <span
                  className="text-[9px] font-mono-data font-bold px-2.5 py-1 rounded-lg uppercase tracking-widest flex-shrink-0"
                  style={{ color: priority.color, background: priority.bg }}
                >
                  {g.priority_level ?? 'LOW'}
                </span>
              </div>

              {/* Complaint */}
              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">
                {g.original_complaint ?? 'No description'}
              </p>

              {/* Footer */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: status.color }} />
                  <span className="text-[10px] font-mono-data text-slate-500">{status.label}</span>
                </div>
                <span className="text-[10px] font-mono-data text-slate-600">
                  {timeAgo(g.created_at)}
                </span>
              </div>

              {/* Coordinates */}
              {g.lat && g.lng && (
                <div className="mt-3 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                  <span className="text-[10px] font-mono-data text-slate-700">
                    {g.lat.toFixed(4)}°N · {g.lng.toFixed(4)}°E
                  </span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
