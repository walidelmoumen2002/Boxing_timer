export type TimerPhase = 'idle' | 'fight' | 'rest' | 'finished';

export interface TimerConfig {
  rounds: number;
  roundDuration: number; // seconds
  restDuration: number;  // seconds
}

export interface TimerState {
  phase: TimerPhase;
  currentRound: number;
  timeRemaining: number; // seconds
  isRunning: boolean;
}

export interface SpotifyTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number; // Unix timestamp ms
}

export interface SpotifyPlaylist {
  id: string;
  name: string;
  imageUrl: string;
  trackCount: number;
  uri: string;
}

export interface SpotifyTrackItem {
  id: string;
  name: string;
  artist: string;
  albumArt: string;
  uri: string;
  durationMs: number;
}
