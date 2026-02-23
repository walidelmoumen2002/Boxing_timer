'use client';
import { TimerState, TimerConfig } from '@/types';
import { formatTime } from '@/lib/timer-utils';

interface TimerDisplayProps {
  state: TimerState;
  config: TimerConfig;
}

export function TimerDisplay({ state, config }: TimerDisplayProps) {
  const phaseLabel = () => {
    switch (state.phase) {
      case 'idle': return 'GET READY';
      case 'fight': return 'FIGHT';
      case 'rest': return 'REST';
      case 'finished': return 'FINISHED';
    }
  };

  const phaseColor = () => {
    switch (state.phase) {
      case 'idle': return 'text-foreground';
      case 'fight': return 'text-fight';
      case 'rest': return 'text-rest';
      case 'finished': return 'text-danger';
    }
  };

  const phaseBorderColor = () => {
    switch (state.phase) {
      case 'idle': return 'border-foreground/20';
      case 'fight': return 'border-fight/30';
      case 'rest': return 'border-rest/30';
      case 'finished': return 'border-danger/30';
    }
  };

  const phaseGlow = () => {
    switch (state.phase) {
      case 'fight': return 'shadow-[0_0_60px_rgba(34,197,94,0.15)]';
      case 'rest': return 'shadow-[0_0_60px_rgba(245,158,11,0.15)]';
      default: return '';
    }
  };

  return (
    <div className={`flex flex-col items-center gap-2 w-full rounded-2xl border ${phaseBorderColor()} ${phaseGlow()} p-6 transition-all duration-500`}>
      {/* Phase label */}
      <span className={`text-sm font-bold tracking-[0.3em] uppercase ${phaseColor()} transition-colors duration-500`}>
        {phaseLabel()}
      </span>

      {/* Round info */}
      <span className="text-zinc-400 text-sm">
        Round {state.currentRound} of {config.rounds}
      </span>

      {/* Timer */}
      <div className={`font-mono text-7xl sm:text-8xl md:text-9xl font-bold tabular-nums tracking-tight ${phaseColor()} transition-colors duration-500`}>
        {formatTime(state.timeRemaining)}
      </div>

      {/* Progress bar */}
      <div className="w-full h-1.5 bg-surface rounded-full mt-2 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-linear ${
            state.phase === 'fight' ? 'bg-fight' :
            state.phase === 'rest' ? 'bg-rest' :
            'bg-foreground/30'
          }`}
          style={{
            width: `${
              state.phase === 'fight'
                ? ((config.roundDuration - state.timeRemaining) / config.roundDuration) * 100
                : state.phase === 'rest'
                ? ((config.restDuration - state.timeRemaining) / config.restDuration) * 100
                : 0
            }%`,
          }}
        />
      </div>
    </div>
  );
}
