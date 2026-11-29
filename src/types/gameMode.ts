import { PieceColor } from './chess';

export type GameMode = 'local' | 'ai' | 'online';

export type AIDifficulty = 'easy' | 'medium' | 'hard';

export interface OnlineRoomInfo {
  roomId: string;
  isHost: boolean;
  myColor: PieceColor;
  isConnected: boolean;
  opponentConnected: boolean;
}

export type NetworkMessage =
  | { type: 'INIT_SYNC'; matchSeedTiers: any; hostColor: PieceColor }
  | { type: 'UPGRADE_CHOSEN'; pieceType: any; augment: any; exhaustedIds: string[] }
  | { type: 'MOVE'; move: any }
  | { type: 'PROMOTION'; pos: { row: number; col: number }; newType: any }
  | { type: 'DODGE_RESULT'; isEven: boolean; rolledNumber: number }
  | { type: 'SUBSTITUTE_ACTION'; actionType: 'spawn' | 'swap' }
  | { type: 'RELOCATE_KING'; targetPos: any }
  | { type: 'MIRROR_CLONES_ACTIVATED' }
  | { type: 'MIRROR_QUEEN_SURVIVED'; pos: any }
  | { type: 'RESTART_GAME' };
