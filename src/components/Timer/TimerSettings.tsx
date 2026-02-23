'use client';
import { useState } from 'react';
import { TimerConfig } from '@/types';

interface TimerSettingsProps {
  config: TimerConfig;
  onUpdateConfig: (config: Partial<TimerConfig>) => void;
  disabled: boolean;
}

export function TimerSettings({ config, onUpdateConfig, disabled }: TimerSettingsProps) {
  const [isOpen, setIsOpen] = useState(false);

  const roundMinutes = Math.floor(config.roundDuration / 60);
  const roundSeconds = config.roundDuration % 60;
  const restMinutes = Math.floor(config.restDuration / 60);
  const restSeconds = config.restDuration % 60;

  return (
    <div className="w-full mt-6">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-sm text-zinc-400 hover:text-foreground transition-colors mx-auto"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
        </svg>
        Settings
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={`transition-transform ${isOpen ? 'rotate-180' : ''}`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {isOpen && (
        <div className={`mt-4 p-4 bg-surface rounded-xl space-y-4 ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
          {/* Rounds */}
          <div className="flex items-center justify-between">
            <label className="text-sm text-zinc-400">Rounds</label>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onUpdateConfig({ rounds: Math.max(1, config.rounds - 1) })}
                className="h-8 w-8 rounded-lg bg-background hover:bg-surface-hover transition-colors flex items-center justify-center text-foreground"
              >
                -
              </button>
              <span className="w-8 text-center font-mono text-foreground">{config.rounds}</span>
              <button
                onClick={() => onUpdateConfig({ rounds: Math.min(99, config.rounds + 1) })}
                className="h-8 w-8 rounded-lg bg-background hover:bg-surface-hover transition-colors flex items-center justify-center text-foreground"
              >
                +
              </button>
            </div>
          </div>

          {/* Round Duration */}
          <div className="flex items-center justify-between">
            <label className="text-sm text-zinc-400">Round time</label>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onUpdateConfig({ roundDuration: Math.max(10, config.roundDuration - 30) })}
                className="h-8 w-8 rounded-lg bg-background hover:bg-surface-hover transition-colors flex items-center justify-center text-foreground"
              >
                -
              </button>
              <span className="w-16 text-center font-mono text-foreground">
                {roundMinutes}:{roundSeconds.toString().padStart(2, '0')}
              </span>
              <button
                onClick={() => onUpdateConfig({ roundDuration: Math.min(600, config.roundDuration + 30) })}
                className="h-8 w-8 rounded-lg bg-background hover:bg-surface-hover transition-colors flex items-center justify-center text-foreground"
              >
                +
              </button>
            </div>
          </div>

          {/* Rest Duration */}
          <div className="flex items-center justify-between">
            <label className="text-sm text-zinc-400">Rest time</label>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onUpdateConfig({ restDuration: Math.max(10, config.restDuration - 15) })}
                className="h-8 w-8 rounded-lg bg-background hover:bg-surface-hover transition-colors flex items-center justify-center text-foreground"
              >
                -
              </button>
              <span className="w-16 text-center font-mono text-foreground">
                {restMinutes}:{restSeconds.toString().padStart(2, '0')}
              </span>
              <button
                onClick={() => onUpdateConfig({ restDuration: Math.min(300, config.restDuration + 15) })}
                className="h-8 w-8 rounded-lg bg-background hover:bg-surface-hover transition-colors flex items-center justify-center text-foreground"
              >
                +
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
