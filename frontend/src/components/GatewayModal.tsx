'use client';

import { motion } from 'framer-motion';

interface GatewayModalProps {
  onSelect: (portal: 'citizen' | 'worker') => void;
  onClose: () => void;
}

export default function GatewayModal({
  onSelect,
  onClose,
}: GatewayModalProps) {
  return (
    <div className="portal-overlay">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.97 }}
        transition={{
          type: 'spring',
          stiffness: 120,
          damping: 22,
        }}
        className="portal-card glass-panel relative z-30"
      >
        <div className="portal-content p-5 md:p-8">
          {/* CLOSE */}
          <button
            onClick={onClose}
            aria-label="Close"
            className="
              absolute top-4 right-4 z-10
              p-2 rounded-full
              text-slate-400 hover:text-white
              bg-white/[0.05] hover:bg-white/[0.1]
              transition-all duration-200
            "
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* HEADER */}
          <div className="text-center mb-6 md:mb-8">
            <p className="font-mono-data text-[10px] uppercase tracking-[0.3em] text-slate-500">
              Clearance Gate · CIVIX-PULSE
            </p>
            <h2 className="mt-3 heading-xl text-white">
              System Access
            </h2>
            <p className="mt-3 font-mono-data text-[11px] uppercase tracking-[0.25em] text-slate-400">
              Select your clearance level to proceed
            </p>
          </div>

          {/* CARD GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
            {/* ── CITIZEN CARD ── */}
            <motion.button
              type="button"
              onClick={() => onSelect('citizen')}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.985 }}
              className="
                flex flex-col items-center justify-center
                gap-4
                p-6 md:p-8
                rounded-2xl cursor-pointer text-center
                glass-card glass-card-cyan
              "
            >
              <div
                className="w-14 h-14 rounded-xl grid place-items-center"
                style={{ background: '#0d1a2a' }}
              >
                <svg className="w-7 h-7 text-[#00f0ff]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <h3 className="heading-md text-white">
                Citizen Portal
              </h3>
              <div className="w-10 h-[2px] rounded-full bg-[#00f0ff]" />
              <p className="max-w-[240px] text-center text-[13px] leading-relaxed text-slate-400">
                Report civic issues and track real-time community grievances across your city.
              </p>
            </motion.button>

            {/* ── WORKER CARD ── */}
            <motion.button
              type="button"
              onClick={() => onSelect('worker')}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.985 }}
              className="
                flex flex-col items-center justify-center
                gap-4
                p-6 md:p-8
                rounded-2xl cursor-pointer text-center
                glass-card glass-card-amber
              "
            >
              <div
                className="w-14 h-14 rounded-xl grid place-items-center"
                style={{ background: '#1c1511' }}
              >
                <svg className="w-7 h-7 text-[#ffaa00]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
              </div>
              <h3 className="heading-md text-white">
                Worker Deck
              </h3>
              <div className="w-10 h-[2px] rounded-full bg-[#ffaa00]" />
              <p className="max-w-[240px] text-center text-[13px] leading-relaxed text-slate-400">
                Secure tactical command center for field crews to manage and resolve assigned tasks.
              </p>
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}