export interface Session {
  id: string;
  type: 'breathing' | 'pitch' | 'capacity';
  timestamp: number;
  duration: number;
  score?: number;
  data?: SessionData;
}

export interface SessionData {
  pitchData?: PitchDataPoint[];
  breathData?: BreathDataPoint[];
  timingData?: TimingDataPoint[];
}

export interface PitchDataPoint {
  timestamp: number;
  pitch: number;
  note: string;
  deviation: number;
}

export interface BreathDataPoint {
  timestamp: number;
  pressure: number;
}

export interface TimingDataPoint {
  timestamp: number;
  phase: 'inhale' | 'hold' | 'exhale';
}

export interface UserProgress {
  bestCapacity: number;
  avgStability: number;
  currentStreak: number;
  lastSessionDate: string;
  sessionsCompleted: number;
  adaptiveSettings: AdaptiveSettings;
}

export interface AdaptiveSettings {
  breathingCycleDuration: number;
  pitchWindowSize: number;
  capacityTarget: number;
  difficulty: number;
}

export interface AppSettings {
  audioCuesEnabled: boolean;
  hapticCuesEnabled: boolean;
  whisperMode: boolean;
  micSensitivity: number;
  theme: 'light' | 'dark';
}

export interface BreathingPreset {
  id: string;
  name: string;
  inhaleDuration: number;
  holdDuration: number;
  exhaleDuration: number;
  cycles: number;
}

