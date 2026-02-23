'use client';
import { useState, useEffect } from 'react';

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
  const [embedSrc, setEmbedSrc] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('youtube_url');
    if (saved) {
      setUrl(saved);
      buildEmbed(saved);
    }
  }, []);

  function buildEmbed(input: string) {
    const playlistId = extractPlaylistId(input);
    if (playlistId) {
      setEmbedSrc(`https://www.youtube.com/embed/videoseries?list=${playlistId}`);
      return;
    }
    const videoId = extractVideoId(input);
    if (videoId) {
      setEmbedSrc(`https://www.youtube.com/embed/${videoId}`);
      return;
    }
    setEmbedSrc(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    buildEmbed(url);
    localStorage.setItem('youtube_url', url);
  }

  function handleClear() {
    setUrl('');
    setEmbedSrc(null);
    localStorage.removeItem('youtube_url');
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

      {embedSrc ? (
        <div className="space-y-2">
          <iframe
            src={embedSrc}
            className="w-full aspect-video rounded-lg"
            allow="autoplay; encrypted-media"
            allowFullScreen
          />
          <button
            onClick={handleClear}
            className="flex items-center gap-1 text-xs text-zinc-600 hover:text-zinc-400 transition-colors mx-auto"
            aria-label="Clear"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
            Remove video
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-center h-32 rounded-lg border border-dashed border-zinc-800 text-zinc-600 text-sm">
          Paste a YouTube video or playlist URL above
        </div>
      )}
    </div>
  );
}
