'use client';

import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Grievance } from '@/lib/supabase';

interface MapInnerProps {
  grievances: Grievance[];
  center: [number, number];
  zoom: number;
  selectedGrievance: Grievance | null;
}

// ═══════════════════════════════════════
// Custom glowing HTML DivIcon markers
// ═══════════════════════════════════════
const priorityColors: Record<string, string> = {
  CRITICAL: '#ff003c',
  HIGH: '#ffaa00',
  LOW: '#00f0ff',
};

function createGlowIcon(priority: string | undefined, isSelected: boolean) {
  const color = priorityColors[priority ?? 'LOW'] || '#00f0ff';
  const size = isSelected ? 20 : 14;
  const ringSize = isSelected ? 44 : 36;

  return L.divIcon({
    className: '',
    iconSize: [ringSize, ringSize],
    iconAnchor: [ringSize / 2, ringSize / 2],
    popupAnchor: [0, -ringSize / 2],
    html: `
      <div style="position:relative;width:${ringSize}px;height:${ringSize}px;display:flex;align-items:center;justify-content:center;">
        <div class="radar-ping" style="position:absolute;inset:0;border-radius:50%;border:2px solid ${color};opacity:0.6;"></div>
        <div class="radar-ping-delay" style="position:absolute;inset:0;border-radius:50%;border:1px solid ${color};opacity:0.3;"></div>
        <div style="
          width:${size}px;height:${size}px;border-radius:50%;
          background:${color};
          box-shadow:0 0 ${isSelected ? 30 : 15}px ${color}, 0 0 ${isSelected ? 60 : 30}px ${color}40;
          border:2px solid rgba(255,255,255,0.8);
          position:relative;z-index:2;
        "></div>
      </div>
    `,
  });
}

// ═══════════════════════════════════════
// FlyTo controller component
// ═══════════════════════════════════════
function FlyToController({ center, zoom, selectedGrievance }: {
  center: [number, number];
  zoom: number;
  selectedGrievance: Grievance | null;
}) {
  const map = useMap();
  const prevCenter = useRef(center);
  const prevZoom = useRef(zoom);

  useEffect(() => {
    if (center[0] !== prevCenter.current[0] || center[1] !== prevCenter.current[1] || zoom !== prevZoom.current) {
      map.flyTo(center, zoom, { duration: 1.5 });
      prevCenter.current = center;
      prevZoom.current = zoom;
    }
  }, [map, center, zoom]);

  // Auto-open popup for selected grievance
  useEffect(() => {
    if (selectedGrievance && selectedGrievance.lat != null && selectedGrievance.lng != null) {
      const timeout = setTimeout(() => {
        map.eachLayer((layer) => {
          if (layer instanceof L.Marker) {
            const ll = layer.getLatLng();
            if (
              Math.abs(ll.lat - selectedGrievance.lat!) < 0.0001 &&
              Math.abs(ll.lng - selectedGrievance.lng!) < 0.0001
            ) {
              layer.openPopup();
            }
          }
        });
      }, 1600);
      return () => clearTimeout(timeout);
    }
  }, [map, selectedGrievance]);

  return null;
}

// ═══════════════════════════════════════
// Popup Content
// ═══════════════════════════════════════
function PopupContent({ g }: { g: Grievance }) {
  const color = priorityColors[g.priority_level ?? 'LOW'] || '#00f0ff';
  const supabaseStorageBase = 'https://smkrassnncrlczpwjisl.supabase.co/storage/v1/object/public/';

  // Try to build image URL from citizen_image_url
  let imageUrl: string | null = null;
  if (g.citizen_image_url) {
    if (g.citizen_image_url.startsWith('http')) {
      imageUrl = g.citizen_image_url;
    } else {
      imageUrl = `${supabaseStorageBase}${g.citizen_image_url}`;
    }
  }

  return (
    <div style={{ width: '280px', fontFamily: "'Inter', sans-serif" }}>
      {/* Image */}
      {imageUrl && (
        <div style={{ width: '100%', height: '140px', overflow: 'hidden', borderRadius: '16px 16px 0 0' }}>
          <img
            src={imageUrl}
            alt="Grievance"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        </div>
      )}

      <div style={{ padding: '16px' }}>
        {/* Priority badge */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span style={{
            fontSize: '9px',
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 700,
            padding: '3px 8px',
            borderRadius: '6px',
            color: color,
            background: `${color}15`,
            border: `1px solid ${color}40`,
            textTransform: 'uppercase' as const,
            letterSpacing: '0.1em',
          }}>
            {g.priority_level}
          </span>
          <span style={{
            fontSize: '10px',
            fontFamily: "'JetBrains Mono', monospace",
            color: '#94a3b8',
          }}>
            {g.category?.replace('_', ' ')}
          </span>
        </div>

        {/* AI Summary / Complaint */}
        <p style={{
          fontSize: '12px',
          color: '#e2e8f0',
          lineHeight: 1.5,
          marginBottom: '10px',
        }}>
          {g.original_complaint}
        </p>

        {/* Location */}
        <div style={{
          fontSize: '10px',
          fontFamily: "'JetBrains Mono', monospace",
          color: '#64748b',
          borderTop: '1px solid rgba(255,255,255,0.05)',
          paddingTop: '8px',
        }}>
          📍 {g.extracted_location || 'Unknown'} &bull; {g.lat?.toFixed(4)}, {g.lng?.toFixed(4)}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════
// Main Map Component
// ═══════════════════════════════════════
export default function MapInner({ grievances, center, zoom, selectedGrievance }: MapInnerProps) {
  const geoGrievances = grievances.filter(g => g.lat && g.lng);

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      className="w-full h-full"
      zoomControl={true}
      attributionControl={false}
    >
      <TileLayer
        url="https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}"
      />

      <FlyToController center={center} zoom={zoom} selectedGrievance={selectedGrievance} />

      {geoGrievances.map((g) => (
        <Marker
          key={g.id}
          position={[g.lat!, g.lng!]}
          icon={createGlowIcon(g.priority_level, selectedGrievance?.id === g.id)}
        >
          <Popup maxWidth={300} minWidth={280}>
            <PopupContent g={g} />
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
