'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { SpotifyTokens, SpotifyPlaylist, SpotifyTrackItem } from '@/types';
import { buildAuthUrl, exchangeCodeForToken, refreshAccessToken } from '@/lib/spotify';

export function useSpotify() {
  const [tokens, setTokens] = useState<SpotifyTokens | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<{ name: string; artist: string; albumArt: string } | null>(null);
  const [isPaused, setIsPaused] = useState(true);
  const [playlists, setPlaylists] = useState<SpotifyPlaylist[]>([]);
  const [selectedPlaylist, setSelectedPlaylist] = useState<SpotifyPlaylist | null>(null);
  const [tracks, setTracks] = useState<SpotifyTrackItem[]>([]);
  const [loadingPlaylists, setLoadingPlaylists] = useState(false);
  const [loadingTracks, setLoadingTracks] = useState(false);
  const playerRef = useRef<Spotify.Player | null>(null);
  const scriptRef = useRef<HTMLScriptElement | null>(null);
  const deviceIdRef = useRef<string | null>(null);
  const tokensRef = useRef<SpotifyTokens | null>(null);

  // Keep tokensRef in sync
  useEffect(() => {
    tokensRef.current = tokens;
  }, [tokens]);

  // Load tokens from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('spotify_tokens');
    if (stored) {
      try {
        const parsed: SpotifyTokens = JSON.parse(stored);
        if (parsed.expiresAt > Date.now()) {
          setTokens(parsed);
        } else if (parsed.refreshToken) {
          handleRefresh(parsed.refreshToken);
        }
      } catch {
        localStorage.removeItem('spotify_tokens');
      }
    }
  }, []);

  // Check URL for OAuth callback code
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('spotify_code');
    if (code) {
      const verifier = localStorage.getItem('spotify_code_verifier');
      if (verifier) {
        exchangeCodeForToken(code, verifier).then((data) => {
          if (data.access_token) {
            const newTokens: SpotifyTokens = {
              accessToken: data.access_token,
              refreshToken: data.refresh_token,
              expiresAt: Date.now() + data.expires_in * 1000,
            };
            setTokens(newTokens);
            localStorage.setItem('spotify_tokens', JSON.stringify(newTokens));
            localStorage.removeItem('spotify_code_verifier');
          }
        });
      }
      window.history.replaceState({}, '', '/');
    }
  }, []);

  // Initialize Spotify Web Playback SDK when tokens are available
  useEffect(() => {
    if (!tokens) return;

    const script = document.createElement('script');
    script.src = 'https://sdk.scdn.co/spotify-player.js';
    script.async = true;
    document.body.appendChild(script);
    scriptRef.current = script;

    window.onSpotifyWebPlaybackSDKReady = () => {
      const player = new window.Spotify.Player({
        name: 'Boxing Timer',
        getOAuthToken: (cb: (token: string) => void) => {
          const t = tokensRef.current;
          if (t && t.expiresAt < Date.now() + 60000 && t.refreshToken) {
            refreshAccessToken(t.refreshToken).then((data) => {
              if (data.access_token) {
                const newTokens: SpotifyTokens = {
                  accessToken: data.access_token,
                  refreshToken: data.refresh_token || t.refreshToken,
                  expiresAt: Date.now() + data.expires_in * 1000,
                };
                setTokens(newTokens);
                localStorage.setItem('spotify_tokens', JSON.stringify(newTokens));
                cb(data.access_token);
              } else {
                cb(t.accessToken);
              }
            });
          } else {
            cb(t?.accessToken || '');
          }
        },
        volume: 0.5,
      });

      player.addListener('ready', ({ device_id }: { device_id: string }) => {
        deviceIdRef.current = device_id;
        setIsReady(true);
        fetch('https://api.spotify.com/v1/me/player', {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${tokens.accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ device_ids: [device_id], play: false }),
        });
      });

      player.addListener('not_ready', () => {
        setIsReady(false);
      });

      player.addListener('player_state_changed', (state: Spotify.PlaybackState | null) => {
        if (state) {
          const track = state.track_window.current_track;
          setCurrentTrack({
            name: track.name,
            artist: track.artists.map((a: { name: string }) => a.name).join(', '),
            albumArt: track.album.images[0]?.url || '',
          });
          setIsPaused(state.paused);
        }
      });

      player.connect();
      playerRef.current = player;
    };

    return () => {
      playerRef.current?.disconnect();
      scriptRef.current?.remove();
    };
  }, [tokens]);

  // Fetch playlists when connected and ready
  useEffect(() => {
    if (tokens && isReady) {
      fetchPlaylists();
    }
  }, [tokens, isReady]);

  async function handleRefresh(refreshToken: string) {
    const data = await refreshAccessToken(refreshToken);
    if (data.access_token) {
      const newTokens: SpotifyTokens = {
        accessToken: data.access_token,
        refreshToken: data.refresh_token || refreshToken,
        expiresAt: Date.now() + data.expires_in * 1000,
      };
      setTokens(newTokens);
      localStorage.setItem('spotify_tokens', JSON.stringify(newTokens));
    }
  }

  const getAccessToken = useCallback(() => {
    return tokensRef.current?.accessToken || '';
  }, []);

  const fetchPlaylists = useCallback(async () => {
    const token = getAccessToken();
    if (!token) return;
    setLoadingPlaylists(true);
    try {
      const res = await fetch('https://api.spotify.com/v1/me/playlists?limit=50', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.items) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setPlaylists(data.items.map((p: any) => ({
          id: p.id,
          name: p.name,
          imageUrl: p.images?.[0]?.url ?? '',
          trackCount: p.tracks?.total ?? 0,
          uri: p.uri,
        })));
      }
    } catch {
      // Failed to fetch playlists
    }
    setLoadingPlaylists(false);
  }, [getAccessToken]);

  const fetchPlaylistTracks = useCallback(async (playlist: SpotifyPlaylist) => {
    const token = getAccessToken();
    if (!token) return;
    setSelectedPlaylist(playlist);
    setLoadingTracks(true);
    setTracks([]);
    try {
      const res = await fetch(`https://api.spotify.com/v1/playlists/${playlist.id}/tracks?limit=100`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.items) {
        const trackItems: SpotifyTrackItem[] = data.items
          .filter((item: { track: { id: string } | null }) => item.track?.id)
          .map((item: { track: { id: string; name: string; artists: { name: string }[]; album: { images: { url: string }[] }; uri: string; duration_ms: number } }) => ({
            id: item.track.id,
            name: item.track.name,
            artist: item.track.artists.map((a: { name: string }) => a.name).join(', '),
            albumArt: item.track.album.images?.[item.track.album.images.length - 1]?.url || '',
            uri: item.track.uri,
            durationMs: item.track.duration_ms,
          }));
        setTracks(trackItems);
      }
    } catch {
      // Failed to fetch tracks
    }
    setLoadingTracks(false);
  }, [getAccessToken]);

  const playTrack = useCallback(async (trackUri: string, contextUri?: string) => {
    const token = getAccessToken();
    const deviceId = deviceIdRef.current;
    if (!token || !deviceId) return;

    const body: { context_uri?: string; uris?: string[]; offset?: { uri: string } } = {};
    if (contextUri) {
      body.context_uri = contextUri;
      body.offset = { uri: trackUri };
    } else {
      body.uris = [trackUri];
    }

    await fetch(`https://api.spotify.com/v1/me/player/play?device_id=${deviceId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
  }, [getAccessToken]);

  const goBackToPlaylists = useCallback(() => {
    setSelectedPlaylist(null);
    setTracks([]);
  }, []);

  const connect = useCallback(async () => {
    const url = await buildAuthUrl();
    window.location.href = url;
  }, []);

  const togglePlay = useCallback(() => {
    playerRef.current?.togglePlay();
  }, []);

  const skipNext = useCallback(() => {
    playerRef.current?.nextTrack();
  }, []);

  const skipPrev = useCallback(() => {
    playerRef.current?.previousTrack();
  }, []);

  const disconnect = useCallback(() => {
    playerRef.current?.disconnect();
    playerRef.current = null;
    deviceIdRef.current = null;
    setTokens(null);
    setIsReady(false);
    setCurrentTrack(null);
    setPlaylists([]);
    setSelectedPlaylist(null);
    setTracks([]);
    localStorage.removeItem('spotify_tokens');
  }, []);

  return {
    isConnected: !!tokens,
    isReady,
    currentTrack,
    isPaused,
    playlists,
    selectedPlaylist,
    tracks,
    loadingPlaylists,
    loadingTracks,
    connect,
    disconnect,
    togglePlay,
    skipNext,
    skipPrev,
    fetchPlaylistTracks,
    playTrack,
    goBackToPlaylists,
  };
}
