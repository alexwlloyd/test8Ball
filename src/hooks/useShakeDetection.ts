import { useCallback, useEffect, useRef, useState } from 'react';

export type MotionPermissionState = 'unsupported' | 'prompt' | 'granted' | 'denied';

interface DeviceMotionEventWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

interface UseShakeDetectionOptions {
  onShake: () => void;
  threshold?: number;
  cooldownMs?: number;
  enabled?: boolean;
}

export function useShakeDetection({
  onShake,
  threshold = 16,
  cooldownMs = 950,
  enabled = true,
}: UseShakeDetectionOptions) {
  const getInitialPermission = (): MotionPermissionState => {
    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
      return 'unsupported';
    }
    const dme = window.DeviceMotionEvent as unknown as DeviceMotionEventWithPermission;
    if (typeof dme.requestPermission === 'function') {
      return 'prompt';
    }
    return 'granted';
  };

  const [permission, setPermission] = useState<MotionPermissionState>(getInitialPermission);
  const onShakeRef = useRef(onShake);
  const lastShakeAtRef = useRef(0);
  const lastAccelRef = useRef<{ x: number; y: number; z: number } | null>(null);

  useEffect(() => {
    onShakeRef.current = onShake;
  }, [onShake]);

  const requestMotionPermission = useCallback(async (): Promise<MotionPermissionState> => {
    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
      setPermission('unsupported');
      return 'unsupported';
    }
    const dme = window.DeviceMotionEvent as unknown as DeviceMotionEventWithPermission;
    if (typeof dme.requestPermission !== 'function') {
      setPermission('granted');
      return 'granted';
    }

    try {
      const result = await dme.requestPermission();
      const nextState: MotionPermissionState = result === 'granted' ? 'granted' : 'denied';
      setPermission(nextState);
      return nextState;
    } catch {
      setPermission('denied');
      return 'denied';
    }
  }, []);

  useEffect(() => {
    if (!enabled || permission !== 'granted' || typeof window === 'undefined') {
      return;
    }

    const handleMotion = (event: DeviceMotionEvent) => {
      const now = Date.now();
      if (now - lastShakeAtRef.current < cooldownMs) {
        return;
      }

      const linear = event.acceleration;
      if (linear && linear.x !== null && linear.y !== null && linear.z !== null) {
        const magnitude = Math.sqrt(
          linear.x * linear.x + linear.y * linear.y + linear.z * linear.z
        );
        if (magnitude > threshold) {
          lastShakeAtRef.current = now;
          onShakeRef.current();
          return;
        }
      }

      const withGravity = event.accelerationIncludingGravity;
      if (
        withGravity &&
        withGravity.x !== null &&
        withGravity.y !== null &&
        withGravity.z !== null
      ) {
        const current = {
          x: withGravity.x,
          y: withGravity.y,
          z: withGravity.z,
        };
        const prev = lastAccelRef.current;
        lastAccelRef.current = current;

        if (prev) {
          const dx = current.x - prev.x;
          const dy = current.y - prev.y;
          const dz = current.z - prev.z;
          const delta = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (delta > threshold) {
            lastShakeAtRef.current = now;
            onShakeRef.current();
          }
        }
      }
    };

    window.addEventListener('devicemotion', handleMotion);
    return () => {
      window.removeEventListener('devicemotion', handleMotion);
    };
  }, [enabled, permission, threshold, cooldownMs]);

  return {
    permission,
    requestMotionPermission,
    needsPermissionPrompt: permission === 'prompt',
  };
}
