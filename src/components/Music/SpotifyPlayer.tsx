'use client';
import { useSpotify } from '@/hooks/useSpotify';

function formatDuration(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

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
      {/* Now playing bar */}
      {spotify.currentTrack && (
        <div className="flex items-center gap-3 p-2 bg-surface rounded-lg">
          {spotify.currentTrack.albumArt && (
            <img
              src={spotify.currentTrack.albumArt}
              alt="Album art"
              className="h-10 w-10 rounded"
            />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-foreground truncate">
              {spotify.currentTrack.name}
            </p>
            <p className="text-[10px] text-zinc-400 truncate">
              {spotify.currentTrack.artist}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={spotify.skipPrev}
              className="h-8 w-8 rounded-full hover:bg-surface-hover transition-colors flex items-center justify-center text-zinc-400 hover:text-foreground"
              aria-label="Previous"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="19,20 9,12 19,4" />
                <rect x="5" y="4" width="2" height="16" />
              </svg>
            </button>
            <button
              onClick={spotify.togglePlay}
              className="h-8 w-8 rounded-full bg-spotify hover:bg-spotify/80 transition-colors flex items-center justify-center text-white"
              aria-label={spotify.isPaused ? 'Play' : 'Pause'}
            >
              {spotify.isPaused ? (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="6,3 20,12 6,21" />
                </svg>
              ) : (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="6" y="4" width="4" height="16" rx="1" />
                  <rect x="14" y="4" width="4" height="16" rx="1" />
                </svg>
              )}
            </button>
            <button
              onClick={spotify.skipNext}
              className="h-8 w-8 rounded-full hover:bg-surface-hover transition-colors flex items-center justify-center text-zinc-400 hover:text-foreground"
              aria-label="Next"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5,4 15,12 5,20" />
                <rect x="17" y="4" width="2" height="16" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Playlist / Track browser */}
      <div className="bg-surface rounded-lg overflow-hidden">
        {spotify.selectedPlaylist ? (
          <>
            {/* Track list header */}
            <div className="flex items-center gap-2 p-3 border-b border-zinc-800">
              <button
                onClick={spotify.goBackToPlaylists}
                className="h-7 w-7 rounded-full hover:bg-surface-hover transition-colors flex items-center justify-center text-zinc-400 hover:text-foreground"
                aria-label="Back to playlists"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              {spotify.selectedPlaylist.imageUrl && (
                <img src={spotify.selectedPlaylist.imageUrl} alt="" className="h-7 w-7 rounded" />
              )}
              <span className="text-sm font-medium text-foreground truncate flex-1">
                {spotify.selectedPlaylist.name}
              </span>
              <span className="text-[10px] text-zinc-500">
                {spotify.tracks.length} songs
              </span>
            </div>

            {/* Track list */}
            {spotify.loadingTracks ? (
              <div className="flex items-center justify-center h-20 text-zinc-500 text-sm">
                <div className="h-4 w-4 border-2 border-spotify border-t-transparent rounded-full animate-spin mr-2" />
                Loading tracks...
              </div>
            ) : (
              <div className="max-h-64 overflow-y-auto">
                {spotify.tracks.map((track) => {
                  const isPlaying = spotify.currentTrack?.name === track.name && !spotify.isPaused;
                  return (
                    <button
                      key={track.id}
                      onClick={() => spotify.playTrack(track.uri, spotify.selectedPlaylist!.uri)}
                      className={`w-full flex items-center gap-2 px-3 py-2 hover:bg-surface-hover transition-colors text-left ${
                        isPlaying ? 'bg-spotify/10' : ''
                      }`}
                    >
                      {track.albumArt ? (
                        <img src={track.albumArt} alt="" className="h-8 w-8 rounded shrink-0" />
                      ) : (
                        <div className="h-8 w-8 rounded bg-zinc-800 shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs truncate ${isPlaying ? 'text-spotify font-medium' : 'text-foreground'}`}>
                          {track.name}
                        </p>
                        <p className="text-[10px] text-zinc-500 truncate">
                          {track.artist}
                        </p>
                      </div>
                      <span className="text-[10px] text-zinc-600 shrink-0">
                        {formatDuration(track.durationMs)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <>
            {/* Playlist list header */}
            <div className="px-3 py-2 border-b border-zinc-800">
              <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                Your Playlists
              </span>
            </div>

            {/* Playlist list */}
            {spotify.loadingPlaylists ? (
              <div className="flex items-center justify-center h-20 text-zinc-500 text-sm">
                <div className="h-4 w-4 border-2 border-spotify border-t-transparent rounded-full animate-spin mr-2" />
                Loading playlists...
              </div>
            ) : spotify.playlists.length === 0 ? (
              <div className="flex items-center justify-center h-20 text-zinc-500 text-sm">
                No playlists found
              </div>
            ) : (
              <div className="max-h-64 overflow-y-auto">
                {spotify.playlists.map((playlist) => (
                  <button
                    key={playlist.id}
                    onClick={() => spotify.fetchPlaylistTracks(playlist)}
                    className="w-full flex items-center gap-3 px-3 py-2 hover:bg-surface-hover transition-colors text-left"
                  >
                    {playlist.imageUrl ? (
                      <img src={playlist.imageUrl} alt="" className="h-10 w-10 rounded shrink-0" />
                    ) : (
                      <div className="h-10 w-10 rounded bg-zinc-800 flex items-center justify-center shrink-0">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-zinc-600">
                          <path d="M9 18V5l12-2v13" />
                          <circle cx="6" cy="18" r="3" />
                          <circle cx="18" cy="16" r="3" />
                        </svg>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground truncate">{playlist.name}</p>
                      {playlist.trackCount > 0 && (
                        <p className="text-[10px] text-zinc-500">{playlist.trackCount} songs</p>
                      )}
                    </div>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-600 shrink-0">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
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
