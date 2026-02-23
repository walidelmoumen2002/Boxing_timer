'use client';
import { useSpotify } from '@/hooks/useSpotify';

export function SpotifyPlayer() {
  const spotify = useSpotify();

  if (!spotify.isConnected) {
    return (
      <div className="space-y-3">
        <button
          onClick={spotify.connect}
          className="w-full flex items-center justify-center gap-2 h-12 rounded-lg bg-spotify hover:bg-spotify/80 transition-colors text-white font-medium"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
          </svg>
          Connect Spotify
        </button>
        <p className="text-xs text-zinc-600 text-center">
          Requires Spotify Premium
        </p>
      </div>
    );
  }

  if (!spotify.isReady) {
    return (
      <div className="flex items-center justify-center h-24 text-zinc-400 text-sm">
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 border-2 border-spotify border-t-transparent rounded-full animate-spin" />
          Connecting to Spotify...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Current track */}
      {spotify.currentTrack ? (
        <div className="flex items-center gap-3 p-3 bg-surface rounded-lg">
          {spotify.currentTrack.albumArt && (
            <img
              src={spotify.currentTrack.albumArt}
              alt="Album art"
              className="h-12 w-12 rounded"
            />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {spotify.currentTrack.name}
            </p>
            <p className="text-xs text-zinc-400 truncate">
              {spotify.currentTrack.artist}
            </p>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center h-12 text-zinc-500 text-sm">
          Play something on your Spotify account
        </div>
      )}

      {/* Playback controls */}
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={spotify.skipPrev}
          className="h-10 w-10 rounded-full bg-surface hover:bg-surface-hover transition-colors flex items-center justify-center text-foreground"
          aria-label="Previous track"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="19,20 9,12 19,4" />
            <rect x="5" y="4" width="2" height="16" />
          </svg>
        </button>

        <button
          onClick={spotify.togglePlay}
          className="h-12 w-12 rounded-full bg-spotify hover:bg-spotify/80 transition-colors flex items-center justify-center text-white"
          aria-label={spotify.isPaused ? 'Play' : 'Pause'}
        >
          {spotify.isPaused ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="6,3 20,12 6,21" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          )}
        </button>

        <button
          onClick={spotify.skipNext}
          className="h-10 w-10 rounded-full bg-surface hover:bg-surface-hover transition-colors flex items-center justify-center text-foreground"
          aria-label="Next track"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="5,4 15,12 5,20" />
            <rect x="17" y="4" width="2" height="16" />
          </svg>
        </button>
      </div>

      {/* Disconnect */}
      <button
        onClick={spotify.disconnect}
        className="w-full text-xs text-zinc-600 hover:text-zinc-400 transition-colors py-1"
      >
        Disconnect Spotify
      </button>
    </div>
  );
}
