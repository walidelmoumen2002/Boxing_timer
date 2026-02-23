'use client';

import { useTimer } from '@/hooks/useTimer';
import { TimerDisplay } from '@/components/Timer/TimerDisplay';
import { TimerControls } from '@/components/Timer/TimerControls';
import { TimerSettings } from '@/components/Timer/TimerSettings';
import { YouTubeEmbed } from '@/components/Music/YouTubeEmbed';

export default function Home() {
  const timer = useTimer();

  return (
    <main className="min-h-screen flex flex-col items-center p-4 pb-8">
      {/* Header */}
      <h1 className="text-lg font-bold tracking-[0.2em] uppercase text-zinc-500 mt-4 mb-6">
        Boxing Timer
      </h1>

      {/* Timer section */}
      <div className="flex-1 flex flex-col items-center justify-center w-full max-w-lg">
        <TimerDisplay state={timer.state} config={timer.config} />
        <TimerControls
          state={timer.state}
          onStart={timer.start}
          onPause={timer.pause}
          onReset={timer.reset}
          onSkip={timer.skip}
        />
        <TimerSettings
          config={timer.config}
          onUpdateConfig={timer.updateConfig}
          disabled={timer.state.isRunning}
        />
      </div>

      {/* Music section */}
      <div className="w-full max-w-lg mt-8">
        <h2 className="text-xs font-bold tracking-[0.2em] uppercase text-zinc-500 mb-3">
          Music
        </h2>
        <YouTubeEmbed />
      </div>
    </main>
  );
}
