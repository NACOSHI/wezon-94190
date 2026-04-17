/**
 * Proof of Presence — Signed Evidence Bundle
 * The agent's app captures a geotagged, timestamped photo.
 * The bundle (photo + GPS + time + device) is hashed (SHA-256) and stored immutably.
 * RLS prevents UPDATE/DELETE, making it tamper-evident.
 */
import { supabase } from '@/integrations/supabase/client';

async function sha256(input: string | ArrayBuffer): Promise<string> {
  const buf = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  const digest = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
}

export interface SubmitProofParams {
  propertyId: string;
  verificationId?: string;
  photoBlob: Blob;
  photoUrl: string;
  latitude: number;
  longitude: number;
}

export async function submitProofOfPresence(p: SubmitProofParams) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const photoBuf = await p.photoBlob.arrayBuffer();
  const photoHash = await sha256(photoBuf);
  const captured_at = new Date().toISOString();

  const device_metadata = {
    ua: navigator.userAgent,
    platform: navigator.platform,
    lang: navigator.language,
  };

  const bundleString = JSON.stringify({
    propertyId: p.propertyId,
    agent_id: user.id,
    photoHash,
    lat: p.latitude,
    lng: p.longitude,
    captured_at,
    device_metadata,
  });
  const bundle_hash = await sha256(bundleString);

  const { data, error } = await supabase.from('proof_of_presence').insert({
    property_id: p.propertyId,
    agent_id: user.id,
    verification_id: p.verificationId,
    photo_url: p.photoUrl,
    photo_hash: photoHash,
    latitude: p.latitude,
    longitude: p.longitude,
    captured_at,
    bundle_hash,
    device_metadata,
  }).select().single();
  if (error) throw error;
  return data;
}

export async function captureGeolocation(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) return reject(new Error('Geolocation unavailable'));
    navigator.geolocation.getCurrentPosition(
      pos => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      err => reject(err),
      { enableHighAccuracy: true, timeout: 15000 },
    );
  });
}
