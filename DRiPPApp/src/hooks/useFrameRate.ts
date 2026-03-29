/**
 * useFrameRate — Real-time FPS monitoring hook.
 */

import {useState, useEffect, useRef} from 'react';
import {FPSCounter} from '../utils/math';

export function useFrameRate(enabled: boolean = true): number {
  const [fps, setFps] = useState(0);
  const counter = useRef(new FPSCounter()).current;
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const tick = () => {
      setFps(counter.tick());
      animFrameRef.current = requestAnimationFrame(tick);
    };

    animFrameRef.current = requestAnimationFrame(tick);

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [enabled, counter]);

  return fps;
}
