'use client';

import dynamic from 'next/dynamic';
import { Grievance } from '@/lib/supabase';

interface SatelliteMapProps {
  grievances: Grievance[];
  center: [number, number];
  zoom: number;
  selectedGrievance: Grievance | null;
}

const MapInner = dynamic(() => import('./MapInner'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-black/50">
      <div className="text-center">
        <div className="w-10 h-10 border-2 border-[#00f0ff]/30 border-t-[#00f0ff] rounded-full animate-spin mx-auto mb-3" />
        <span className="text-xs font-mono-data text-slate-500">LOADING SATELLITE ENGINE...</span>
      </div>
    </div>
  ),
});

export default function SatelliteMap(props: SatelliteMapProps) {
  return <MapInner {...props} />;
}
