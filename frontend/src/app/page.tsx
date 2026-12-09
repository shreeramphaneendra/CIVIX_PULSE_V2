'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CitizenPortal from '@/components/CitizenPortal';
import WorkerPortal from '@/components/WorkerPortal';
import GatewayModal from '@/components/GatewayModal';

type ViewState = 'hero' | 'gateway' | 'citizen' | 'worker';

// ═══════════════════════════════════════
// PULSE LOGO MARK — replaces bolt
// ═══════════════════════════════════════
function PulseMark({ size = 40 }: { size?: number }) {
  const id = `pg-${size}`;
  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      {/* Spinning gradient ring */}
      <motion.div
        className="absolute inset-0 rounded-full"
        animate={{ rotate: 360 }}
        transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
        style={{
          background: `conic-gradient(from 0deg, #00f0ff 0%, #6366f1 45%, transparent 70%, #00f0ff 100%)`,
          padding: 2,
          borderRadius: '50%',
        }}
      >
        <div className="w-full h-full rounded-full bg-[#020617]" />
      </motion.div>
      {/* Waveform inside */}
      <div className="absolute inset-0 flex items-center justify-center">
        <svg
          width={size * 0.65}
          height={size * 0.4}
          viewBox="0 0 26 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#00f0ff" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
          </defs>
          <path
            d="M1 8 L5 8 L6.5 2 L8.5 14 L10.5 5 L12.5 11 L14.5 8 L25 8"
            stroke={`url(#${id})`}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════
// HEADER LOGO
// ═══════════════════════════════════════
function CivixLogo({ onClick }: { onClick: () => void }) {
  return (
    <motion.div
      className="flex items-center gap-3 cursor-pointer group"
      onClick={onClick}
      whileHover="hover"
    >
      <PulseMark size={36} />
      <div className="hidden sm:block leading-none">
        <motion.div className="flex items-baseline gap-0">
          {'CIVIX'.split('').map((c, i) => (
            <motion.span key={i} className="text-sm font-extrabold tracking-[-0.01em] text-white"
              variants={{ hover: { y: [0, -3, 0], transition: { delay: i * 0.04, duration: 0.25 } } }}>{c}</motion.span>
          ))}
          <span className="text-sm font-thin text-[#00f0ff]/30 mx-1">·</span>
          {'PULSE'.split('').map((c, i) => (
            <motion.span key={i} className="text-sm font-extrabold tracking-[-0.01em] text-[#00f0ff]"
              variants={{ hover: { y: [0, -3, 0], transition: { delay: (i + 6) * 0.04, duration: 0.25 } } }}>{c}</motion.span>
          ))}
        </motion.div>
        <div className="text-[9px] font-mono-data text-slate-600 uppercase tracking-[0.2em] mt-0.5">
          Civic Intelligence
        </div>
      </div>
    </motion.div>
  );
}

// ═══════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════
export default function HomePage() {
  const [viewState, setViewState] = useState<ViewState>('hero');
  const [isMobile, setIsMobile] = useState(false);
  const scrollAccumulator = useRef(0);
  const isTransitioning = useRef(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const handleScroll = useCallback((deltaY: number) => {
    if (isTransitioning.current) return;
    if (viewState === 'hero') {
      scrollAccumulator.current += deltaY;
      if (scrollAccumulator.current > 50) {
        isTransitioning.current = true;
        setViewState('gateway');
        scrollAccumulator.current = 0;
        setTimeout(() => { isTransitioning.current = false; }, 600);
      }
      if (deltaY < 0 && scrollAccumulator.current > 0) scrollAccumulator.current = 0;
    } else if (viewState === 'gateway') {
      scrollAccumulator.current += deltaY;
      if (scrollAccumulator.current < -50) {
        isTransitioning.current = true;
        setViewState('hero');
        scrollAccumulator.current = 0;
        setTimeout(() => { isTransitioning.current = false; }, 600);
      }
      if (deltaY > 0 && scrollAccumulator.current < 0) scrollAccumulator.current = 0;
    }
  }, [viewState]);

  useEffect(() => {
    const onWheel = (e: WheelEvent) => { handleScroll(e.deltaY); };
    let touchStartY = 0;
    const onTouchStart = (e: TouchEvent) => { touchStartY = e.touches[0].clientY; };
    const onTouchMove = (e: TouchEvent) => {
      handleScroll(touchStartY - e.touches[0].clientY);
      touchStartY = e.touches[0].clientY;
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [handleScroll]);

  const uiVisible = viewState !== 'hero';
  const portalOpen = viewState === 'citizen' || viewState === 'worker';

  return (
    <div className="relative w-full min-h-[100dvh] h-[100dvh] overflow-hidden bg-[#020617]">

      {/* BACKGROUND VIDEO */}
      <motion.div
        className="absolute inset-0 z-0"
        animate={{
          opacity: uiVisible ? 0.95 : 1,
          filter: uiVisible ? 'blur(3px) brightness(0.55)' : 'blur(0px) brightness(1)',
        }}
        transition={{ duration: 1, ease: 'easeOut' }}
      >
        <video
          key={isMobile ? 'mobile' : 'desktop'}
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover"
        >
          <source src={isMobile ? '/hero-mobile.mp4' : '/hero-desktop.mp4'} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-black/40" />
      </motion.div>

      {/* HERO */}
      <AnimatePresence>
        {!uiVisible && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="text-center flex flex-col items-center justify-center px-8"
            >
              {/* Separator line */}
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.4, duration: 0.7 }}
                className="mx-auto mb-10 h-px w-24 bg-gradient-to-r from-transparent via-[#00f0ff]/50 to-transparent"
              />

              {/* Wordmark */}
              <h1 className="text-6xl md:text-8xl lg:text-[7rem] font-extrabold tracking-tighter leading-none mb-8 text-center">
                <span className="gradient-text">CIVIX</span>
                <span className="text-white/15 mx-4 font-thin">·</span>
                <span className="text-white">PULSE</span>
              </h1>

              <p className="text-base md:text-lg text-slate-400 max-w-md mx-auto font-light tracking-wide mb-20 text-center px-4">
                AI-Powered Civic Intelligence for Telangana
              </p>

              {/* Scroll CTA */}
              <motion.div
                className="flex flex-col items-center justify-center gap-4 cursor-pointer"
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                onClick={() => setViewState('gateway')}
              >
                <div className="w-7 h-11 rounded-full flex items-start justify-center pt-2"
                  style={{ boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.15)' }}>
                  <motion.div
                    className="w-1.5 h-1.5 rounded-full bg-[#00f0ff]"
                    animate={{ y: [0, 14, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                  />
                </div>
                <span className="font-mono-data text-[10px] text-slate-500 tracking-[0.3em] uppercase text-center">Scroll to Enter</span>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* GATEWAY */}
      <AnimatePresence>
        {viewState === 'gateway' && (
          <GatewayModal onSelect={(p) => setViewState(p)} onClose={() => setViewState('hero')} />
        )}
      </AnimatePresence>

      {/* PORTALS */}
      <AnimatePresence>
        {viewState === 'citizen' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute inset-0 z-30"
          >
            <CitizenPortal onBack={() => setViewState('gateway')} />
          </motion.div>
        )}
        {viewState === 'worker' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute inset-0 z-30"
          >
            <WorkerPortal onBack={() => setViewState('gateway')} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
