import { useState, useEffect, useRef } from 'react';

/**
 * 値が変化したときに一時的にbounce状態をtrueにするhook
 * StatusBarのハート/ほし数値変化アニメーションに使用
 */
export function useBounceOnChange(value: number, durationMs = 600): boolean {
  const [bouncing, setBouncing] = useState(false);
  const prev = useRef(value);

  useEffect(() => {
    if (value !== prev.current) {
      setBouncing(true);
      const timer = setTimeout(() => setBouncing(false), durationMs);
      prev.current = value;
      return () => clearTimeout(timer);
    }
  }, [value, durationMs]);

  return bouncing;
}
