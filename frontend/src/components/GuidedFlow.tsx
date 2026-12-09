'use client';

import { motion } from 'framer-motion';

const STEPS = [
  {
    num: '01',
    label: 'Pick Category',
    desc: 'Choose the civic issue type from the bot menu',
    color: '#00f0ff',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 10h16M4 14h8M4 18h8" />
      </svg>
    ),
  },
  {
    num: '02',
    label: 'Describe It',
    desc: 'Type or send a voice note explaining the problem',
    color: '#6366f1',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
      </svg>
    ),
  },
  {
    num: '03',
    label: 'Upload Photo',
    desc: 'Share a clear photo — our Vision AI verifies it',
    color: '#ffaa00',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    num: '04',
    label: 'Share Location',
    desc: 'Pin your live location for immediate dispatch',
    color: '#39ff14',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
];

export default function GuidedFlow() {
  return (
    <div className="px-6 md:px-12 py-8" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
      <div className="max-w-[1800px] mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-8">
          <div>
            <p className="text-[10px] font-mono-data text-slate-500 uppercase tracking-[0.25em] mb-2">
              Reporting Workflow
            </p>
            <h3 className="text-xl font-extrabold tracking-tight text-white">How to File a Grievance</h3>
          </div>
          <motion.a
            href="https://t.me/civix_pulse_hyd_bot"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl font-bold text-sm bg-gradient-to-r from-[#00f0ff] to-[#0ea5e9] text-black hover:shadow-[0_0_40px_rgba(0,240,255,0.3)] transition-all duration-300 flex-shrink-0"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
            </svg>
            Open in Telegram
          </motion.a>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STEPS.map((step, i) => (
            <div key={i} className="rounded-2xl p-5 bg-white/[0.015] hover:bg-white/[0.03] transition-all duration-300 group">
              {/* Number + Icon */}
              <div className="flex items-center justify-between mb-4">
                <span
                  className="text-xs font-mono-data font-bold tracking-[0.2em]"
                  style={{ color: step.color }}
                >
                  {step.num}
                </span>
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300"
                  style={{ color: step.color, backgroundColor: `${step.color}12` }}
                >
                  {step.icon}
                </div>
              </div>
              {/* Text */}
              <h4 className="text-sm font-bold text-white tracking-tight mb-2">{step.label}</h4>
              <p className="text-xs text-slate-500 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
