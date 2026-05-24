import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface DeviceInfo {
  fingerprint: string;
  browser: string;
  os: string;
  deviceName: string;
}

interface DeviceCheckResult {
  success: boolean;
  is_new_device?: boolean;
  is_trusted?: boolean;
  device_count?: number;
  error?: string;
}

// Generate a simple but effective device fingerprint
function generateFingerprint(): string {
  const components: string[] = [];
  
  // Screen properties
  components.push(`${screen.width}x${screen.height}`);
  components.push(`${screen.colorDepth}`);
  components.push(`${screen.pixelDepth}`);
  
  // Timezone
  components.push(Intl.DateTimeFormat().resolvedOptions().timeZone);
  
  // Language
  components.push(navigator.language);
  
  // Platform
  components.push(navigator.platform);
  
  // Hardware concurrency
  components.push(String(navigator.hardwareConcurrency || 0));
  
  // Device memory (if available)
  const nav = navigator as Navigator & { deviceMemory?: number };
  components.push(String(nav.deviceMemory || 0));
  
  // Touch support
  components.push(String('ontouchstart' in window));
  
  // WebGL renderer
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (gl && gl instanceof WebGLRenderingContext) {
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      if (debugInfo) {
        components.push(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '');
      }
    }
  } catch {
    components.push('no-webgl');
  }
  
  // Canvas fingerprint
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.textBaseline = 'top';
      ctx.font = '14px Arial';
      ctx.fillStyle = '#f60';
      ctx.fillRect(125, 1, 62, 20);
      ctx.fillStyle = '#069';
      ctx.fillText('Wezon Security', 2, 15);
      components.push(canvas.toDataURL().slice(-50));
    }
  } catch {
    components.push('no-canvas');
  }
  
  // Hash the components
  const raw = components.join('|');
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    const char = raw.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  
  // Convert to base36 and pad
  return Math.abs(hash).toString(36) + '-' + Date.now().toString(36).slice(-4);
}

function getBrowserInfo(): string {
  const ua = navigator.userAgent;
  
  if (ua.includes('Firefox')) return 'Firefox';
  if (ua.includes('SamsungBrowser')) return 'Samsung Browser';
  if (ua.includes('Opera') || ua.includes('OPR')) return 'Opera';
  if (ua.includes('Trident')) return 'Internet Explorer';
  if (ua.includes('Edge')) return 'Edge Legacy';
  if (ua.includes('Edg')) return 'Edge';
  if (ua.includes('Chrome')) return 'Chrome';
  if (ua.includes('Safari')) return 'Safari';
  
  return 'Unknown Browser';
}

function getOSInfo(): string {
  const ua = navigator.userAgent;
  
  if (ua.includes('Win')) return 'Windows';
  if (ua.includes('Mac')) return 'macOS';
  if (ua.includes('Linux')) return 'Linux';
  if (ua.includes('Android')) return 'Android';
  if (ua.includes('iOS') || ua.includes('iPhone') || ua.includes('iPad')) return 'iOS';
  
  return 'Unknown OS';
}

function getDeviceName(): string {
  const browser = getBrowserInfo();
  const os = getOSInfo();
  return `${browser} on ${os}`;
}

export function useDeviceFingerprint() {
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isNewDevice, setIsNewDevice] = useState<boolean | null>(null);

  // Generate fingerprint on mount
  useEffect(() => {
    const fingerprint = generateFingerprint();
    const browser = getBrowserInfo();
    const os = getOSInfo();
    const deviceName = getDeviceName();
    
    setDeviceInfo({
      fingerprint,
      browser,
      os,
      deviceName,
    });
  }, []);

  // Check device after successful login
  const checkDevice = useCallback(async (): Promise<DeviceCheckResult> => {
    if (!deviceInfo) {
      return { success: false, error: 'Device info not ready' };
    }

    setIsLoading(true);
    
    try {
      const { data, error } = await supabase.rpc('check_device_fingerprint', {
        p_device_fingerprint: deviceInfo.fingerprint,
        p_device_name: deviceInfo.deviceName,
        p_browser: deviceInfo.browser,
        p_os: deviceInfo.os,
        p_ip_address: null, // We don't have direct access to IP on client
      });

      if (error) {
        console.error('Device check error:', error);
        return { success: false, error: error.message };
      }

      const result = data as unknown as DeviceCheckResult;
      setIsNewDevice(result.is_new_device || false);
      
      return result;
    } catch (err) {
      console.error('Device fingerprint check failed:', err);
      return { success: false, error: 'Failed to check device' };
    } finally {
      setIsLoading(false);
    }
  }, [deviceInfo]);

  // Get user's known devices
  const getKnownDevices = useCallback(async () => {
    const { data, error } = await supabase
      .from('known_devices')
      .select('*')
      .order('last_seen_at', { ascending: false });

    if (error) {
      console.error('Failed to fetch known devices:', error);
      return [];
    }

    return data;
  }, []);

  // Remove a device
  const removeDevice = useCallback(async (deviceId: string) => {
    const { error } = await supabase
      .from('known_devices')
      .delete()
      .eq('id', deviceId);

    if (error) {
      console.error('Failed to remove device:', error);
      return false;
    }

    return true;
  }, []);

  // Trust a device
  const trustDevice = useCallback(async (deviceId: string) => {
    const { error } = await supabase
      .from('known_devices')
      .update({ is_trusted: true })
      .eq('id', deviceId);

    if (error) {
      console.error('Failed to trust device:', error);
      return false;
    }

    return true;
  }, []);

  return {
    deviceInfo,
    isLoading,
    isNewDevice,
    checkDevice,
    getKnownDevices,
    removeDevice,
    trustDevice,
  };
}
