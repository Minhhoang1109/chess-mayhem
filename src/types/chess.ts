export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type PieceColor = 'w' | 'b';
export type Tier = 1 | 2 | 3;

export interface Piece {
  id: string;
  type: PieceType;
  color: PieceColor;
  hasMoved?: boolean;
  shieldCount?: number; // Cho lõi chống bị ăn 1 lần
  specialCooldown?: number;
  promoted?: boolean;
  // Các hiệu ứng mới:
  doppelgangerType?: PieceType | null; // Tốt sao chép khả năng quân bị ăn
  stasisTurns?: number;               // Ngưng đọng (không thể đi và không thể bị ăn)
  miredCount?: number;                // Sa lầy: chỉ đi tối đa 1 ô trong N lần đi
  boostedPawnTurns?: number;          // Hi sinh cao cả: Tốt đi 2 ô
  isClone?: boolean;                  // Bản sao Gương lừa gạt
  hasUsedDodge?: boolean;             // Đã dùng cơ chế Né xúc xắc 1 lần chưa
  hasDegenerated?: boolean;           // Đã Thoái hóa thành tốt 1 lần chưa
  isOmniKing?: boolean;               // Play time is over: Vua tối thượng
}

export interface Position {
  row: number; // 0 to 7 (0 is rank 8, 7 is rank 1)
  col: number; // 0 to 7 (0 is 'a', 7 is 'h')
}

export interface Move {
  from: Position;
  to: Position;
  piece: Piece;
  captured?: Piece | null;
  isEnPassant?: boolean;
  isCastling?: 'kingside' | 'queenside';
  promotion?: PieceType;
  specialAction?: string;
  leapOverEnemy?: boolean; // Khinh thường kẻ yếu
}

export interface Augment {
  id: string;
  name: string;
  pieceType: PieceType;
  tier: Tier;
  icon: string;
  description: string;
  shortDesc: string;
  flavor: string;
  subType?: string;
}

export interface PlayerState {
  color: PieceColor;
  name: string;
  chosenAugments: Record<PieceType, Augment | null>;
  exhaustedAugmentIds: string[]; // Các augment đã reroll hoặc bỏ qua, không bao giờ xuất hiện lại
  dragonKingUsed?: boolean;
  sniperUsed?: boolean;
  // Trạng thái các nâng cấp mới:
  unyieldingCount?: number;           // Đã hồi sinh bao nhiêu Tốt (tối đa 4)
  substituteUsesLeft?: number;        // Vòng tay thế thân còn mấy lần (tối đa 5)
  mirrorCooldown?: number;            // Hồi chiêu gương lừa gạt (9)
  mirrorClonesTurnsLeft?: number;     // Số lượt đối thủ trước khi hết hạn bản sao (3)
  playTimeIsOverUsed?: boolean;       // Lần đầu bị chiếu hết đã kích hoạt chưa
  nobleSacrificeMovesLeft?: number;   // Hi sinh cao cả: số nước đi Tốt được đi 2 ô (3)
}

export type BoardState = (Piece | null)[][];

export type BoardTheme = 'green' | 'dark' | 'wood';
export type PieceTheme = 'mayhem' | 'classic';

export type GamePhase = 
  | 'UPGRADE_CHOOSE_PIECE' // Người chơi chọn quân nào để nhận lõi
  | 'UPGRADE_ROLL_CARDS'   // Đang mở 4 thẻ, có thể reroll từng thẻ
  | 'PLAYING'              // Giai đoạn đi cờ bình thường
  | 'RELOCATE_KING'        // Play time is over: đặt Vua ở vị trí an toàn
  | 'CHOOSE_CLONE_QUEEN'   // Gương lừa gạt: chọn 1 Hậu giữ lại sau 3 lượt
  | 'SUBSTITUTE_ACTION'    // Vòng tay thế thân: chọn tạo Tốt hay đổi vị trí
  | 'DODGE_MODAL'          // Đổ xúc xắc né
  | 'CHECKMATE'            // Chiếu bí
  | 'STALEMATE';           // Hòa cờ
