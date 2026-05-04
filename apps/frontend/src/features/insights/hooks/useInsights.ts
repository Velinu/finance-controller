'use client';
import { useState, useCallback, useRef, useEffect } from 'react';

export type InsightsStatus = 'idle' | 'streaming' | 'done' | 'error';

const CHARS_PER_TICK = 2;
const TICK_MS = 16;

export function useInsights() {
  const [text, setText] = useState('');
  const [status, setStatus] = useState<InsightsStatus>('idle');

  const queueRef = useRef('');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const doneRef = useRef(false);

  const startDraining = useCallback(() => {
    if (timerRef.current) return;

    timerRef.current = setInterval(() => {
      if (queueRef.current.length === 0) {
        if (doneRef.current) {
          clearInterval(timerRef.current!);
          timerRef.current = null;
          setStatus('done');
        }
        return;
      }

      const chunk = queueRef.current.slice(0, CHARS_PER_TICK);
      queueRef.current = queueRef.current.slice(CHARS_PER_TICK);
      setText((prev) => prev + chunk);
    }, TICK_MS);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const generate = useCallback(async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    queueRef.current = '';
    doneRef.current = false;
    setText('');
    setStatus('streaming');

    try {
      const res = await fetch('/api/insights/stream');

      if (!res.ok || !res.body) {
        setStatus('error');
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;

          const payload = line.slice(6).trim();

          if (payload === '[DONE]') {
            doneRef.current = true;
            return;
          }

          try {
            const { text: chunk, error } = JSON.parse(payload) as {
              text?: string;
              error?: string;
            };
            if (error) { setStatus('error'); return; }
            if (chunk) {
              queueRef.current += chunk;
              startDraining();
            }
          } catch {
            // incomplete chunk
          }
        }
      }

      doneRef.current = true;
    } catch {
      setStatus('error');
    }
  }, [startDraining]);

  return { text, status, generate };
}
