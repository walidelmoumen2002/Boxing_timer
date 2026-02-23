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
