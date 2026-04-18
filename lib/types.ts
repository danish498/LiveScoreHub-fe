export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting' | 'error';

export interface Match {
  id: number;
  sport: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  status: string;
  startTime: string;
  endTime: string;
  createdAt: string;
}

export type CommentEventType = 'start' | 'end' | 'goal' | 'wicket' | 'foul' | 'substitution' | string;

export interface Comment {
  id: number;
  matchId: number;
  actor: string;
  message: string;
  eventType: CommentEventType;
  minute: number;
  period: string;
  sequence: number;
  tags: string[];
  team: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface WSMessage {
  type: string;
  [key: string]: unknown;
}
