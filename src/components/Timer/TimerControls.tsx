'use client';
import { TimerState } from '@/types';

interface TimerControlsProps {
  state: TimerState;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
}

export function TimerControls({ state, onStart, onPause, onReset }: TimerControlsProps) {
  const isFinished = state.phase === 'finished';

  return (
    <div className="flex items-center gap-4 mt-6">
      {/* Reset button */}
      <button
        onClick={onReset}
        className="flex items-center justify-center h-14 w-14 rounded-full bg-surface hover:bg-surface-hover active:bg-zinc-700 transition-colors text-zinc-400 hover:text-foreground"
        aria-label="Reset"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12a9 9 0 1 1 9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
          <path d="M3 22v-6h6" />
        </svg>
      </button>

      {/* Start/Pause button */}
      {state.isRunning ? (
        <button
          onClick={onPause}
          className="flex items-center justify-center h-16 w-16 rounded-full bg-rest hover:bg-rest/80 active:bg-rest/60 transition-colors text-background"
          aria-label="Pause"
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
        </button>
      ) : (
        <button
          onClick={onStart}
          disabled={isFinished}
          className="flex items-center justify-center h-16 w-16 rounded-full bg-fight hover:bg-fight/80 active:bg-fight/60 transition-colors text-background disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label="Start"
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="6,3 20,12 6,21" />
          </svg>
        </button>
      )}

      {/* Placeholder for symmetry */}
      <div className="h-14 w-14" />
    </div>
  );
}
