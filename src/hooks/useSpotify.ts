'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { SpotifyTokens } from '@/types';
import { buildAuthUrl, exchangeCodeForToken, refreshAccessToken } from '@/lib/spotify';

export function useSpotify() {
  const [tokens, setTokens] = useState<SpotifyTokens | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<{ name: string; artist: string; albumArt: string } | null>(null);
  const [isPaused, setIsPaused] = useState(true);
  const playerRef = useRef<Spotify.Player | null>(null);
  const scriptRef = useRef<HTMLScriptElement | null>(null);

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
          // Check if token needs refresh
          if (tokens.expiresAt < Date.now() + 60000 && tokens.refreshToken) {
            refreshAccessToken(tokens.refreshToken).then((data) => {
              if (data.access_token) {
                const newTokens: SpotifyTokens = {
                  accessToken: data.access_token,
                  refreshToken: data.refresh_token || tokens.refreshToken,
                  expiresAt: Date.now() + data.expires_in * 1000,
                };
                setTokens(newTokens);
                localStorage.setItem('spotify_tokens', JSON.stringify(newTokens));
                cb(data.access_token);
              } else {
                cb(tokens.accessToken);
              }
            });
          } else {
            cb(tokens.accessToken);
          }
        },
        volume: 0.5,
      });

      player.addListener('ready', ({ device_id }: { device_id: string }) => {
        setIsReady(true);
        // Transfer playback to this device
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
    setTokens(null);
    setIsReady(false);
    setCurrentTrack(null);
    localStorage.removeItem('spotify_tokens');
  }, []);

  return {
    isConnected: !!tokens,
    isReady,
    currentTrack,
    isPaused,
    connect,
    disconnect,
    togglePlay,
    skipNext,
    skipPrev,
  };
}
