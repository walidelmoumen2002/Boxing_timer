'use client';
import { useState, useEffect, useRef, useCallback } from 'react';

declare global {
  interface Window {
    YT: typeof YT;
    onYouTubeIframeAPIReady: () => void;
  }
}

function extractPlaylistId(url: string): string | null {
  const match = url.match(/[?&]list=([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
}

function extractVideoId(url: string): string | null {
  const match = url.match(/(?:youtu\.be\/|[?&]v=)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

export function YouTubeEmbed() {
  const [url, setUrl] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackTitle, setTrackTitle] = useState('');
  const [trackAuthor, setTrackAuthor] = useState('');
  const playerRef = useRef<YT.Player | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const apiReadyRef = useRef(false);
  const pendingLoadRef = useRef<{ playlistId?: string; videoId?: string } | null>(null);

  // Load YouTube IFrame API
  useEffect(() => {
    if (document.getElementById('yt-iframe-api')) {
      if (window.YT && window.YT.Player) {
        apiReadyRef.current = true;
      }
      return;
    }

    const script = document.createElement('script');
    script.id = 'yt-iframe-api';
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    document.body.appendChild(script);

    window.onYouTubeIframeAPIReady = () => {
      apiReadyRef.current = true;
      if (pendingLoadRef.current) {
        createPlayer(pendingLoadRef.current);
        pendingLoadRef.current = null;
      }
    };
  }, []);

  // Restore saved URL on mount
  useEffect(() => {
    const saved = localStorage.getItem('youtube_url');
    if (saved) {
      setUrl(saved);
      loadFromUrl(saved);
    }
  }, []);

  function updateTrackInfo(player: YT.Player) {
    try {
      const data = player.getVideoData();
      setTrackTitle(data.title || 'Unknown');
      setTrackAuthor(data.author || '');
    } catch {
      // Player not ready yet
    }
  }

  const createPlayer = useCallback((opts: { playlistId?: string; videoId?: string }) => {
    // Destroy existing player
    if (playerRef.current) {
      playerRef.current.destroy();
      playerRef.current = null;
    }

    const playerOpts: YT.PlayerOptions = {
      height: '1',
      width: '1',
      playerVars: {
        autoplay: 1,
        controls: 0,
        disablekb: 1,
        fs: 0,
        modestbranding: 1,
        playsinline: 1,
      },
      events: {
        onReady: (event: YT.PlayerEvent) => {
          setIsLoaded(true);
          event.target.setVolume(100);
          updateTrackInfo(event.target);
        },
        onStateChange: (event: YT.OnStateChangeEvent) => {
          setIsPlaying(event.data === YT.PlayerState.PLAYING);
          if (event.data === YT.PlayerState.PLAYING || event.data === YT.PlayerState.PAUSED) {
            updateTrackInfo(event.target);
          }
        },
      },
    };

    if (opts.playlistId) {
      playerOpts.playerVars!.listType = 'playlist';
      playerOpts.playerVars!.list = opts.playlistId;
    } else if (opts.videoId) {
      playerOpts.videoId = opts.videoId;
    }

    if (containerRef.current) {
      // Create a div for the player inside the container
      const div = document.createElement('div');
      div.id = 'yt-player-' + Date.now();
      containerRef.current.innerHTML = '';
      containerRef.current.appendChild(div);
      playerRef.current = new window.YT.Player(div.id, playerOpts);
    }
  }, []);

  function loadFromUrl(input: string) {
    const playlistId = extractPlaylistId(input);
    const videoId = extractVideoId(input);

    if (!playlistId && !videoId) return;

    const opts = playlistId ? { playlistId } : { videoId: videoId! };

    if (apiReadyRef.current) {
      createPlayer(opts);
    } else {
      pendingLoadRef.current = opts;
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    loadFromUrl(url);
    localStorage.setItem('youtube_url', url);
  }

  function handleClear() {
    if (playerRef.current) {
      playerRef.current.destroy();
      playerRef.current = null;
    }
    setUrl('');
    setIsLoaded(false);
    setIsPlaying(false);
    setTrackTitle('');
    setTrackAuthor('');
    localStorage.removeItem('youtube_url');
  }

  function togglePlay() {
    if (!playerRef.current) return;
    if (isPlaying) {
      playerRef.current.pauseVideo();
    } else {
      playerRef.current.playVideo();
    }
  }

  function skipNext() {
    playerRef.current?.nextVideo();
  }

  function skipPrev() {
    playerRef.current?.previousVideo();
  }

  return (
    <div className="space-y-3">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste YouTube URL or playlist..."
          className="flex-1 bg-background border border-zinc-800 rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-zinc-600 focus:outline-none focus:border-zinc-600 transition-colors"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-surface hover:bg-surface-hover rounded-lg text-sm text-foreground transition-colors"
        >
          Load
        </button>
      </form>

      {/* Hidden YouTube player */}
      <div ref={containerRef} className="h-0 w-0 overflow-hidden absolute" />

      {isLoaded ? (
        <div className="space-y-3">
          {/* Track info */}
          <div className="flex items-center gap-3 p-3 bg-surface rounded-lg">
            <div className="h-10 w-10 rounded bg-red-600/20 flex items-center justify-center shrink-0">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="text-red-500">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.546 12 3.546 12 3.546s-7.505 0-9.377.504A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.504 9.376.504 9.376.504s7.505 0 9.377-.504a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {trackTitle || 'Loading...'}
              </p>
              {trackAuthor && (
                <p className="text-xs text-zinc-400 truncate">{trackAuthor}</p>
              )}
            </div>
          </div>

          {/* Playback controls */}
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={skipPrev}
              className="h-10 w-10 rounded-full bg-surface hover:bg-surface-hover transition-colors flex items-center justify-center text-foreground"
              aria-label="Previous"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="19,20 9,12 19,4" />
                <rect x="5" y="4" width="2" height="16" />
              </svg>
            </button>

            <button
              onClick={togglePlay}
              className="h-12 w-12 rounded-full bg-red-600 hover:bg-red-500 transition-colors flex items-center justify-center text-white"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="6" y="4" width="4" height="16" rx="1" />
                  <rect x="14" y="4" width="4" height="16" rx="1" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="6,3 20,12 6,21" />
                </svg>
              )}
            </button>

            <button
              onClick={skipNext}
              className="h-10 w-10 rounded-full bg-surface hover:bg-surface-hover transition-colors flex items-center justify-center text-foreground"
              aria-label="Next"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5,4 15,12 5,20" />
                <rect x="17" y="4" width="2" height="16" />
              </svg>
            </button>
          </div>

          {/* Remove */}
          <button
            onClick={handleClear}
            className="flex items-center gap-1 text-xs text-zinc-600 hover:text-zinc-400 transition-colors mx-auto"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
            Remove playlist
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-center h-24 rounded-lg border border-dashed border-zinc-800 text-zinc-600 text-sm">
          Paste a YouTube playlist URL above
        </div>
      )}
    </div>
  );
}
