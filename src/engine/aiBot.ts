import type {
  BoardState,
  Piece,
  PieceColor,
  PieceType,
  Move,
  PlayerState,
  Tier,
  Augment,
} from '../types/chess';
import { getLegalMoves, isWithinBoard } from './chessLogic';
import { AUGMENTS_DATABASE } from '../data/augments';

const PIECE_VALUES: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Đánh giá nước đi cho Bot Mayhem
export function findBestMoveForBot(
  board: BoardState,
  botColor: PieceColor,
  playerStates: Record<PieceColor, PlayerState>,
  difficulty: 'easy' | 'medium' | 'hard' = 'medium'
): Move | null {
  const allMoves: Move[] = [];

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.color === botColor) {
        const moves = getLegalMoves(board, { row: r, col: c }, piece, playerStates);
        allMoves.push(...moves);
      }
    }
  }

  if (allMoves.length === 0) return null;

  // Cấp độ Dễ: 70% ngẫu nhiên, 30% chọn nước ăn quân
  if (difficulty === 'easy') {
    const captureMoves = allMoves.filter((m) => m.captured !== null && m.captured !== undefined);
    if (captureMoves.length > 0 && Math.random() < 0.4) {
      return captureMoves[Math.floor(Math.random() * captureMoves.length)];
    }
    return allMoves[Math.floor(Math.random() * allMoves.length)];
  }

  // Cấp độ Vừa & Khó: Đánh giá điểm chiến thuật
  let bestScore = -Infinity;
  let bestMoves: Move[] = [];

  for (const move of allMoves) {
    let score = 0;

    // 1. Điểm ăn quân
    if (move.captured) {
      score += PIECE_VALUES[move.captured.type] * 1.5;
    }

    // 2. Điểm kiểm soát trung tâm
    const centerDist = Math.abs(move.to.row - 3.5) + Math.abs(move.to.col - 3.5);
    score += (7 - centerDist) * 8;

    // 3. Tiến quân Tốt
    if (move.piece.type === 'p') {
      const advance = botColor === 'b' ? move.to.row - move.from.row : move.from.row - move.to.row;
      score += advance * 15;
    }

    // 4. Lõi đặc biệt
    if (move.specialAction === 'blind_strike') score += 50;
    if (move.specialAction === 'side_capture') score += 40;
    if (move.specialAction === 'slayer_slash') score += 200;

    // Random nhẹ để không bị đoán trước
    score += Math.random() * (difficulty === 'hard' ? 10 : 30);

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [move];
    } else if (score === bestScore) {
      bestMoves.push(move);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)] || allMoves[0];
}

// Bot tự động chọn 1 loại quân chưa có lõi và chọn thẻ tốt nhất
export function botChooseAugment(
  playerState: PlayerState,
  matchSeedTiers: Record<PieceType, Tier>,
  availableCards: Augment[],
  pieceType: PieceType
): Augment {
  if (availableCards.length === 0) {
    throw new Error('No available cards for bot');
  }

  // Ưu tiên thẻ bậc 3 sao > 2 sao > 1 sao
  const sorted = [...availableCards].sort((a, b) => b.tier - a.tier);

  // 80% chọn thẻ đầu bảng, 20% chọn thẻ thứ 2
  let chosen = sorted.length > 1 && Math.random() < 0.2 ? sorted[1] : sorted[0];

  // Xử lý chuỗi đột biến Vàng Giả -> Phép Màu -> Bậc 3 cho Bot
  if (chosen.id.includes('_1_fools_gold')) {
    const tier2Pool = AUGMENTS_DATABASE.filter(
      (a) => a.pieceType === pieceType && a.tier === 2 && !a.id.includes('_1_fools_gold')
    );
    if (tier2Pool.length > 0) {
      chosen = tier2Pool[Math.floor(Math.random() * tier2Pool.length)];
    }
  }

  if (chosen.id.includes('_2_miracle')) {
    const tier3Pool = AUGMENTS_DATABASE.filter(
      (a) => a.pieceType === pieceType && a.tier === 3 && !a.id.includes('_2_miracle') && !a.id.includes('_1_fools_gold')
    );
    if (tier3Pool.length > 0) {
      chosen = tier3Pool[Math.floor(Math.random() * tier3Pool.length)];
    }
  }

  return chosen;
}
