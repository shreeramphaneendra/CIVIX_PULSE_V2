import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ── Types ────────────────────────────────────────────────────────

export interface Grievance {
  id: string;
  citizen_chat_id: string;
  original_complaint: string | null;
  category: string | null;
  priority_level: string | null;
  priority_score?: number | null;
  cluster_id: string | null;
  extracted_location: string | null;
  location_id: string | null;
  status: string;
  lat: number | null;
  lng: number | null;
  citizen_image_url: string | null;
  resolution_image_url: string | null;
  assigned_worker: string | null;
  text_embedding: number[] | null;
  image_hash: string | null;
  created_at: string;
}

export interface Worker {
  id: string;
  name: string;
  worker_login_id: string;
  password: string;
  skill_category: string;
  location_id: string;
  status: string;
  telegram_chat_id: string | null;
}

// ── City Presets ─────────────────────────────────────────────────

export const TELANGANA_CITIES: Record<string, { lat: number; lng: number; zoom: number }> = {
  Hyderabad:    { lat: 17.3850, lng: 78.4867, zoom: 12 },
  Warangal:     { lat: 17.9784, lng: 79.5941, zoom: 13 },
  Nizamabad:    { lat: 18.6725, lng: 78.0940, zoom: 13 },
  Karimnagar:   { lat: 18.4386, lng: 79.1288, zoom: 13 },
  Khammam:      { lat: 17.2473, lng: 80.1514, zoom: 13 },
  Mahbubnagar:  { lat: 16.7488, lng: 77.9850, zoom: 13 },
};
