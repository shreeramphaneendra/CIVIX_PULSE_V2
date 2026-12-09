'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { supabase, Grievance, TELANGANA_CITIES } from '@/lib/supabase';
import GrievanceFeed from './GrievanceFeed'; // Force TS Server refresh
import SatelliteMap from './SatelliteMap';

type Stage = 'welcome' | 'city_select' | 'dashboard';

const STEPS = [
  { num: '01', label: 'Pick Category', desc: 'Choose the civic issue type from the bot menu', color: '#00f0ff', emoji: '📋' },
  { num: '02', label: 'Describe It', desc: 'Type or record a voice note about the problem', color: '#6366f1', emoji: '🎙️' },
  { num: '03', label: 'Upload Photo', desc: 'Share a clear photo — Vision AI verifies it', color: '#ffaa00', emoji: '📸' },
  { num: '04', label: 'Share Location', desc: 'Pin your live location for dispatch routing', color: '#39ff14', emoji: '📍' },
];

const PRIORITY_CFG: Record<string, { color: string; bg: string }> = {
  CRITICAL: { color: '#ff003c', bg: 'rgba(255,0,60,0.08)' },
  HIGH:     { color: '#ffaa00', bg: 'rgba(255,170,0,0.08)' },
  LOW:      { color: '#00f0ff', bg: 'rgba(0,240,255,0.08)' },
};
const STATUS_CFG: Record<string, { color: string; label: string }> = {
  Open:        { color: '#ffaa00', label: 'Open' },
  Merged:      { color: '#6366f1', label: 'Merged' },
  In_Progress: { color: '#00f0ff', label: 'In Progress' },
  Resolved:    { color: '#39ff14', label: 'Resolved' },
};
const CAT_ICONS: Record<string, string> = {
  Roads: '🛣️', Electricity: '⚡', Water: '💧',
  Sanitation: '🗑️', Public_Safety: '🛡️', Other: '📋',
};
function timeAgo(d: string) {
  const diff = Date.now() - new Date(d).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

const ITEMS_PER_PAGE = 10;

// ── Mobile Grievance Card ──────────────────────────────────────────
function MobileCard({ g, onClick, isSelected }: { g: Grievance; onClick: (g: Grievance) => void; isSelected: boolean }) {
  const p = PRIORITY_CFG[g.priority_level ?? 'LOW'] || PRIORITY_CFG.LOW;
  const s = STATUS_CFG[g.status] || STATUS_CFG.Open;
  return (
    <div
      onClick={() => onClick(g)}
      className="cursor-pointer rounded-2xl p-5 transition-all duration-200 active:scale-[0.98]"
      style={{ background: isSelected ? p.bg : 'rgba(255,255,255,0.015)', boxShadow: isSelected ? `0 0 30px ${p.color}20` : 'none' }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <span className="text-xl">{CAT_ICONS[g.category ?? 'Other'] ?? '📋'}</span>
          <div>
            <span className="text-sm font-bold text-white tracking-tight block">{g.category?.replace('_', ' ') ?? 'Unknown'}</span>
            <span className="text-xs font-mono-data text-slate-500">{g.extracted_location ?? 'Unknown Zone'}</span>
          </div>
        </div>
        <span className="text-[9px] font-mono-data font-bold px-2.5 py-1 rounded-lg uppercase tracking-wider flex-shrink-0"
          style={{ color: p.color, background: p.bg }}>
          {g.priority_level ?? 'LOW'}
        </span>
      </div>
      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-3">
        {g.original_complaint ?? 'No description'}
      </p>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: s.color }} />
          <span className="text-[10px] font-mono-data text-slate-500">{s.label}</span>
        </div>
        <span className="text-[10px] font-mono-data text-slate-600">{timeAgo(g.created_at)}</span>
      </div>
    </div>
  );
}

// ── Main Component ──────────────────────────────────────────────────
export default function CitizenPortal({ onBack }: { onBack: () => void }) {
  const [stage, setStage] = useState<Stage>('welcome');
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [grievances, setGrievances] = useState<Grievance[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedGrievance, setSelectedGrievance] = useState<Grievance | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([17.385, 78.4867]);
  const [mapZoom, setMapZoom] = useState(12);
  const [isMobile, setIsMobile] = useState(false);
  const [page, setPage] = useState(1);
  const [cityOpen, setCityOpen] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const feedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const fetchGrievances = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('grievances').select('*').order('created_at', { ascending: false });
      if (!error && data) setGrievances(data);
      else setGrievances([]);
    } catch { setGrievances([]); }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (stage === 'dashboard') {
      fetchGrievances();
      const ch = supabase.channel('cit_rt').on('postgres_changes', { event: '*', schema: 'public', table: 'grievances' }, () => fetchGrievances()).subscribe();
      return () => { supabase.removeChannel(ch); };
    }
  }, [fetchGrievances, stage]);

  const handleCitySelect = (city: string) => {
    setSelectedCity(city);
    const c = TELANGANA_CITIES[city];
    if (c) { setMapCenter([c.lat, c.lng]); setMapZoom(c.zoom); }
    setStage('dashboard');
    setCityOpen(false);
    setPage(1);
  };

  const handleGrievanceClick = (g: Grievance) => {
    setSelectedGrievance(g);
    if (g.lat && g.lng) { setMapCenter([g.lat, g.lng]); setMapZoom(17); }
    if (isMobile && mapRef.current) mapRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // ── WELCOME ────────────────────────────────────────────────────────
  if (stage === 'welcome') {
    return (
      <div className="portal-overlay">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 120, damping: 22 }}
          className="portal-card-wide glass-panel"
        >
          <div className="portal-content p-5 md:p-7 lg:p-8">
            <button onClick={onBack} className="flex items-center gap-2 text-xs font-mono-data text-slate-500 hover:text-[#00f0ff] transition-colors mb-5">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Gateway
            </button>

            {/* Header */}
            <div className="text-center mb-6">
              <p className="font-mono-data text-[10px] uppercase tracking-[0.3em] text-slate-500">
                Citizen Intelligence
              </p>
              <h2 className="mt-3 heading-xl text-white">
                Report a Civic Issue
              </h2>
              <p className="mt-3 font-mono-data text-[11px] uppercase tracking-[0.25em] text-slate-400">
                Use our AI-powered Telegram bot to file a grievance
              </p>
            </div>

            {/* Steps — 4 cols on md+, 2 on mobile */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
              {STEPS.map((s, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 + 0.15 }}
                  className="
                    flex flex-col items-center justify-center
                    gap-2.5 p-4 md:p-5
                    rounded-2xl text-center
                    glass-card
                  "
                >
                  <div className="w-11 h-11 md:w-12 md:h-12 rounded-xl grid place-items-center" style={{ background: '#0d1a2a' }}>
                    <span className="text-xl md:text-2xl">{s.emoji}</span>
                  </div>
                  <h4 className="w-full text-center text-sm md:text-[15px] leading-tight font-bold tracking-tight text-white">
                    <span className="text-[11px] font-mono-data block mb-1 opacity-80" style={{ color: s.color }}>{s.num}</span>
                    {s.label}
                  </h4>
                  <div className="w-8 h-[2px] rounded-full" style={{ background: s.color }} />
                  <p className="text-[12px] leading-relaxed text-slate-400">
                    {s.desc}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* CTAs */}
            <div className="flex flex-col items-center gap-3">
              <button
                onClick={() => setStage('city_select')}
                className="glass-button w-full max-w-md py-3.5 text-base font-bold text-center justify-center"
              >
                Explore Live Grievances
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
              <a
                href="https://t.me/civix_pulse_hyd_bot"
                target="_blank"
                rel="noopener noreferrer"
                className="glass-button w-full max-w-md py-3.5 text-sm font-bold text-center justify-center text-[#00f0ff]"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                </svg>
                Launch Telegram Bot
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // ── CITY SELECT ────────────────────────────────────────────────────
  if (stage === 'city_select') {
    return (
      <div className="portal-overlay">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 120, damping: 22 }}
          className="portal-card glass-panel"
        >
          <div className="portal-content p-5 md:p-7 lg:p-8">
            <button onClick={() => setStage('welcome')} className="flex items-center gap-2 text-xs font-mono-data text-slate-500 hover:text-[#00f0ff] transition-colors mb-5">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back
            </button>
          
            <div className="text-center mb-6">
              <p className="font-mono-data text-[10px] uppercase tracking-[0.3em] text-slate-500">Live Intelligence</p>
              <h2 className="mt-3 heading-xl text-white">Select Your Zone</h2>
              <p className="mt-3 font-mono-data text-[11px] uppercase tracking-[0.25em] text-slate-400">Pick a city to view its live civic grievance map</p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
              {Object.keys(TELANGANA_CITIES).map((city) => (
                <motion.button
                  key={city}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => handleCitySelect(city)}
                  className="
                    flex flex-col items-center justify-center
                    gap-3 p-5
                    rounded-2xl text-center
                    glass-card glass-card-cyan
                  "
                >
                  <div className="w-12 h-12 rounded-xl grid place-items-center" style={{ background: '#0d1a2a' }}>
                    <svg className="w-6 h-6 text-[#00f0ff]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  
                  <h3 className="w-full text-center text-base leading-none font-bold tracking-tight text-white">
                    {city}
                  </h3>
                  
                  <div className="w-6 h-[2px] rounded-full bg-[#00f0ff] opacity-60" />
                </motion.button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // ── DASHBOARD ──────────────────────────────────────────────────────
  const criticalCount = grievances.filter(g => g.priority_level === 'CRITICAL').length;
  const highCount = grievances.filter(g => g.priority_level === 'HIGH').length;
  const resolvedCount = grievances.filter(g => g.status === 'Resolved').length;
  const totalPages = Math.max(1, Math.ceil(grievances.length / ITEMS_PER_PAGE));
  const paginatedGrievances = grievances.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  return (
    <div className="absolute inset-0 flex flex-col min-h-[100dvh] overflow-hidden">
      {/* Header */}
      <div className="flex-shrink-0 px-4 md:px-8 py-3"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(2,6,23,0.6)', backdropFilter: 'blur(20px)' }}>
        <div className="max-w-[1800px] mx-auto flex items-center gap-3 flex-wrap">

          {/* City Dropdown */}
          <div className="relative">
            <button
              onClick={() => setCityOpen(!cityOpen)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-white transition-all"
              style={{ background: 'rgba(0,240,255,0.06)', boxShadow: 'inset 0 0 0 1px rgba(0,240,255,0.2)' }}
            >
              <svg className="w-4 h-4 text-[#00f0ff]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {selectedCity ?? 'Select Zone'}
              <svg className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${cityOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {cityOpen && (
              <div className="absolute top-full left-0 mt-2 z-50 rounded-2xl overflow-hidden min-w-[170px]"
                style={{ background: 'rgba(8,14,38,0.97)', backdropFilter: 'blur(20px)', boxShadow: '0 20px 60px rgba(0,0,0,0.6), inset 0 0 0 1px rgba(255,255,255,0.06)' }}>
                {Object.keys(TELANGANA_CITIES).map((city) => (
                  <button
                    key={city}
                    onClick={() => handleCitySelect(city)}
                    className="w-full text-left px-5 py-3 text-sm transition-colors hover:bg-[#00f0ff]/8"
                    style={{ color: selectedCity === city ? '#00f0ff' : '#94a3b8' }}
                  >
                    {selectedCity === city && '✓ '}{city}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-[#ff003c] animate-pulse flex-shrink-0" />
              <span className="text-sm font-bold font-mono-data text-[#ff003c]">{criticalCount}</span>
              <span className="text-xs text-slate-600 font-mono-data hidden sm:inline">Critical</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-[#ffaa00] flex-shrink-0" />
              <span className="text-sm font-bold font-mono-data text-[#ffaa00]">{highCount}</span>
              <span className="text-xs text-slate-600 font-mono-data hidden sm:inline">High</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-[#39ff14] flex-shrink-0" />
              <span className="text-sm font-bold font-mono-data text-[#39ff14]">{resolvedCount}</span>
              <span className="text-xs text-slate-600 font-mono-data hidden sm:inline">Resolved</span>
            </div>
          </div>

          {/* Report Button */}
          <button
            onClick={() => setStage('welcome')}
            className="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-black bg-gradient-to-r from-[#00f0ff] to-[#0ea5e9] hover:shadow-[0_0_30px_rgba(0,240,255,0.3)] transition-all duration-300"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span className="hidden sm:inline">Report a Grievance</span>
            <span className="sm:hidden">Report</span>
          </button>
          
          {/* Back to Gateway */}
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-slate-300 bg-white/[0.04] hover:bg-white/[0.08] transition-all duration-300"
          >
            Exit
          </button>
        </div>
      </div>

      {/* ── MOBILE LAYOUT ── */}
      {isMobile ? (
        <div className="flex-1 overflow-y-auto" ref={feedRef}>
          {/* Feed */}
          <div className="px-4 pt-4 pb-2">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-xs font-mono-data text-slate-400 uppercase tracking-[0.2em]">Live Reports</span>
                <div className="flex items-center gap-1.5 mt-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#ff003c] animate-pulse" />
                  <span className="text-[10px] font-mono-data text-slate-600">{grievances.length} total</span>
                </div>
              </div>
            </div>
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <div className="w-8 h-8 border-2 border-[#00f0ff]/20 border-t-[#00f0ff] rounded-full animate-spin" />
              </div>
            ) : grievances.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-sm text-slate-500">No grievances filed yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {paginatedGrievances.map(g => (
                  <MobileCard key={g.id} g={g} onClick={handleGrievanceClick} isSelected={selectedGrievance?.id === g.id} />
                ))}
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 py-4 px-4">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-400 disabled:opacity-30 transition-all"
                style={{ background: 'rgba(255,255,255,0.03)' }}>
                ← Prev
              </button>
              <span className="text-xs font-mono-data text-slate-500">{page} / {totalPages}</span>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-400 disabled:opacity-30 transition-all"
                style={{ background: 'rgba(255,255,255,0.03)' }}>
                Next →
              </button>
            </div>
          )}

          {/* Map Section */}
          <div ref={mapRef} className="px-4 pb-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono-data text-slate-400 uppercase tracking-[0.2em]">Live Map</span>
              <button
                onClick={() => feedRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="flex items-center gap-1.5 text-xs font-mono-data text-slate-500 hover:text-[#00f0ff] transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                </svg>
                Back to Reports
              </button>
            </div>
            <div className="rounded-2xl overflow-hidden" style={{ height: '380px' }}>
              <SatelliteMap grievances={grievances} center={mapCenter} zoom={mapZoom} selectedGrievance={selectedGrievance} />
            </div>
          </div>
        </div>
      ) : (
        /* ── DESKTOP LAYOUT ── */
        <div className="flex-1 flex overflow-hidden min-h-0 w-full max-w-full">
          {/* Feed */}
          <div className="w-[45%] lg:w-[38%] max-w-[500px] flex-shrink-0 overflow-y-auto flex flex-col min-w-0"
            style={{ borderRight: '1px solid rgba(255,255,255,0.04)' }}>
            <GrievanceFeed
              grievances={grievances}
              loading={loading}
              selectedId={selectedGrievance?.id}
              onSelect={handleGrievanceClick}
            />
          </div>
          {/* Map */}
          <div className="flex-1">
            <SatelliteMap grievances={grievances} center={mapCenter} zoom={mapZoom} selectedGrievance={selectedGrievance} />
          </div>
        </div>
      )}
    </div>
  );
}
