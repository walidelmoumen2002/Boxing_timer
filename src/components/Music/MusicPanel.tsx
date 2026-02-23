'use client';
import { useState } from 'react';
import { SpotifyPlayer } from './SpotifyPlayer';
import { YouTubeEmbed } from './YouTubeEmbed';

type Tab = 'spotify' | 'youtube';

export function MusicPanel() {
  const [activeTab, setActiveTab] = useState<Tab>('spotify');

  return (
    <div className="w-full">
      {/* Section header */}
      <h2 className="text-xs font-bold tracking-[0.2em] uppercase text-zinc-500 mb-3">
        Music
      </h2>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-surface rounded-lg mb-4">
        <button
          onClick={() => setActiveTab('spotify')}
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
            activeTab === 'spotify'
              ? 'bg-background text-foreground'
              : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          Spotify
        </button>
        <button
          onClick={() => setActiveTab('youtube')}
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
            activeTab === 'youtube'
              ? 'bg-background text-foreground'
              : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          YouTube
        </button>
      </div>

      {/* Tab content */}
      {activeTab === 'spotify' ? <SpotifyPlayer /> : <YouTubeEmbed />}
    </div>
  );
}
