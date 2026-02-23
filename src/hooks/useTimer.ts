'use client';
import { useState, useRef, useCallback, useEffect } from 'react';
import { TimerConfig, TimerState, TimerPhase } from '@/types';
import { useAudio } from './useAudio';

const DEFAULT_CONFIG: TimerConfig = {
  rounds: 12,
  roundDuration: 180,
  restDuration: 60,
};

export function useTimer(initialConfig?: Partial<TimerConfig>) {
  const [config, setConfig] = useState<TimerConfig>({
    ...DEFAULT_CONFIG,
    ...initialConfig,
  });

  const [state, setState] = useState<TimerState>({
    phase: 'idle',
    currentRound: 1,
    timeRemaining: config.roundDuration,
    isRunning: false,
  });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const configRef = useRef(config);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  const { play: playBell } = useAudio('/sounds/opening_bell.mp3');

  // Keep configRef in sync
  useEffect(() => {
    configRef.current = config;
  }, [config]);

  const requestWakeLock = useCallback(async () => {
    try {
      if ('wakeLock' in navigator) {
        wakeLockRef.current = await navigator.wakeLock.request('screen');
      }
    } catch {
      // Wake Lock not supported or denied
    }
  }, []);

  const releaseWakeLock = useCallback(() => {
    wakeLockRef.current?.release();
    wakeLockRef.current = null;
  }, []);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    releaseWakeLock();
  }, [releaseWakeLock]);

  const tick = useCallback(() => {
    setState((prev) => {
      if (prev.timeRemaining <= 1) {
        playBell();

        if (prev.phase === 'fight') {
          if (prev.currentRound >= configRef.current.rounds) {
            clearTimer();
            return { ...prev, timeRemaining: 0, phase: 'finished' as TimerPhase, isRunning: false };
          }
          return {
            ...prev,
            phase: 'rest' as TimerPhase,
            timeRemaining: configRef.current.restDuration,
          };
        }

        if (prev.phase === 'rest') {
          return {
            ...prev,
            phase: 'fight' as TimerPhase,
            currentRound: prev.currentRound + 1,
            timeRemaining: configRef.current.roundDuration,
          };
        }
      }

      return { ...prev, timeRemaining: prev.timeRemaining - 1 };
    });
  }, [playBell, clearTimer]);

  const start = useCallback(() => {
    setState((prev) => {
      if (prev.phase === 'finished') return prev;
      const newPhase = prev.phase === 'idle' ? 'fight' as TimerPhase : prev.phase;
      if (prev.phase === 'idle') {
        playBell();
      }
      return { ...prev, phase: newPhase, isRunning: true };
    });
    clearTimer();
    requestWakeLock();
    intervalRef.current = setInterval(tick, 1000);
  }, [tick, clearTimer, playBell, requestWakeLock]);

  const pause = useCallback(() => {
    clearTimer();
    setState((prev) => ({ ...prev, isRunning: false }));
  }, [clearTimer]);

  const reset = useCallback(() => {
    clearTimer();
    setState({
      phase: 'idle',
      currentRound: 1,
      timeRemaining: configRef.current.roundDuration,
      isRunning: false,
    });
  }, [clearTimer]);

  const updateConfig = useCallback((newConfig: Partial<TimerConfig>) => {
    setConfig((prev) => {
      const updated = { ...prev, ...newConfig };
      setState({
        phase: 'idle',
        currentRound: 1,
        timeRemaining: updated.roundDuration,
        isRunning: false,
      });
      clearTimer();
      return updated;
    });
  }, [clearTimer]);

  const skip = useCallback(() => {
    playBell();
    setState((prev) => {
      if (prev.phase === 'fight') {
        if (prev.currentRound >= configRef.current.rounds) {
          clearTimer();
          return { ...prev, timeRemaining: 0, phase: 'finished' as TimerPhase, isRunning: false };
        }
        return { ...prev, phase: 'rest' as TimerPhase, timeRemaining: configRef.current.restDuration };
      }
      if (prev.phase === 'rest') {
        return { ...prev, phase: 'fight' as TimerPhase, currentRound: prev.currentRound + 1, timeRemaining: configRef.current.roundDuration };
      }
      return prev;
    });
  }, [playBell, clearTimer]);

  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  return { state, config, start, pause, reset, skip, updateConfig };
}
