import type { Piece, PieceColor, PieceType, Position, Move, Tier, Augment, PlayerState, BoardState } from '../types/chess';
import { AUGMENTS_DATABASE } from '../data/augments';

export const INITIAL_PIECE_ORDER: PieceType[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];

// Khởi tạo bàn cờ chuẩn quốc tế với ID duy nhất cho từng quân
export function createInitialBoard(): BoardState {
  const board: BoardState = Array(8).fill(null).map(() => Array(8).fill(null));

  // Quân Đen (hàng 0 và 1)
  for (let c = 0; c < 8; c++) {
    board[0][c] = {
      id: `b_${INITIAL_PIECE_ORDER[c]}_${c}`,
      type: INITIAL_PIECE_ORDER[c],
      color: 'b',
      hasMoved: false,
    };
    board[1][c] = {
      id: `b_p_${c}`,
      type: 'p',
      color: 'b',
      hasMoved: false,
    };
  }

  // Quân Trắng (hàng 6 và 7)
  for (let c = 0; c < 8; c++) {
    board[6][c] = {
      id: `w_p_${c}`,
      type: 'p',
      color: 'w',
      hasMoved: false,
    };
    board[7][c] = {
      id: `w_${INITIAL_PIECE_ORDER[c]}_${c}`,
      type: INITIAL_PIECE_ORDER[c],
      color: 'w',
      hasMoved: false,
    };
  }

  return board;
}

// Sinh ngẫu nhiên bậc sao (1, 2, hoặc 3 sao) cho 6 loại quân cờ
export function generateMatchSeedTiers(): Record<PieceType, Tier> {
  const types: PieceType[] = ['p', 'n', 'b', 'r', 'q', 'k'];
  const result: Partial<Record<PieceType, Tier>> = {};

  const tiersPool: Tier[] = [1, 1, 2, 2, 3, 3];
  for (let i = tiersPool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiersPool[i], tiersPool[j]] = [tiersPool[j], tiersPool[i]];
  }

  types.forEach((type, idx) => {
    result[type] = tiersPool[idx];
  });

  return result as Record<PieceType, Tier>;
}

// Lấy danh sách augment khả dụng cho 1 loại quân ở 1 bậc sao nhất định
export function getAugmentPool(
  pieceType: PieceType,
  tier: Tier,
  exhaustedIds: string[]
): Augment[] {
  const exhaustedSet = new Set(exhaustedIds);
  return AUGMENTS_DATABASE.filter(
    (aug) => aug.pieceType === pieceType && aug.tier === tier && !exhaustedSet.has(aug.id)
  );
}

// Bốc ngẫu nhiên 4 lựa chọn không trùng lặp cho 1 loại quân
export function drawFourAugments(
  pieceType: PieceType,
  tier: Tier,
  exhaustedIds: string[]
): Augment[] {
  const pool = [...getAugmentPool(pieceType, tier, exhaustedIds)];
  const drawn: Augment[] = [];
  
  while (drawn.length < 4 && pool.length > 0) {
    const randIdx = Math.floor(Math.random() * pool.length);
    drawn.push(pool[randIdx]);
    pool.splice(randIdx, 1);
  }

  return drawn;
}

// Reroll 1 lá bài: lấy 1 lá mới từ pool thay thế cho lá cũ
export function rerollOneCard(
  pieceType: PieceType,
  tier: Tier,
  currentFour: Augment[],
  cardIndexToReroll: number,
  exhaustedIds: string[]
): { updatedCards: Augment[]; newlyExhaustedId: string } {
  const oldAug = currentFour[cardIndexToReroll];
  const excludedIds = new Set([...exhaustedIds, ...currentFour.map(c => c.id)]);
  
  const pool = AUGMENTS_DATABASE.filter(
    (aug) => aug.pieceType === pieceType && aug.tier === tier && !excludedIds.has(aug.id)
  );

  let newAug = oldAug;
  if (pool.length > 0) {
    const randIdx = Math.floor(Math.random() * pool.length);
    newAug = pool[randIdx];
  }

  const updatedCards = [...currentFour];
  updatedCards[cardIndexToReroll] = newAug;

  return {
    updatedCards,
    newlyExhaustedId: oldAug.id,
  };
}

export function isWithinBoard(row: number, col: number): boolean {
  return row >= 0 && row < 8 && col >= 0 && col < 8;
}

// Tìm vị trí của Vua
export function findKing(board: BoardState, color: PieceColor): Position | null {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.type === 'k' && piece.color === color) {
        return { row: r, col: c };
      }
    }
  }
  return null;
}

// Kiểm tra xem ô (row, col) có đang bị quân của đối phương tấn công không
export function isSquareAttacked(
  board: BoardState,
  target: Position,
  byColor: PieceColor,
  playerStates: Record<PieceColor, PlayerState>,
  forKingColor?: PieceColor
): boolean {
  // Lấy nâng cấp Khiên Vàng Thượng Giới của Vua (nếu đang kiểm tra ô của Vua hoặc ô Vua sẽ đi tới)
  const kingAugId = forKingColor ? playerStates[forKingColor]?.chosenAugments?.k?.id || '' : '';

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.color === byColor) {
        // Quân đang bị ngưng đọng không thể tấn công
        if ((piece.stasisTurns ?? 0) > 0) continue;

        // MIỄN NHIỄM CHIẾU TỪ KHIÊN VÀNG THƯỢNG GIỚI:
        if (forKingColor) {
          // Bậc 1: Vua không thể bị chiếu bởi Tốt
          if (kingAugId === 'k_1_celestial_shield' && piece.type === 'p') {
            continue;
          }
          // Bậc 2: Vua không thể bị chiếu bởi Tốt và Xe
          if (kingAugId === 'k_2_celestial_shield_plus' && (piece.type === 'p' || piece.type === 'r')) {
            continue;
          }
          // Bậc 3: Vua không thể bị chiếu bởi Tốt, Xe, Mã và Tượng
          if (
            kingAugId === 'k_3_celestial_shield_plus_plus' &&
            (piece.type === 'p' || piece.type === 'r' || piece.type === 'n' || piece.type === 'b')
          ) {
            continue;
          }
        }

        const moves = getRawMoves(board, { row: r, col: c }, piece, playerStates);
        if (moves.some((m) => m.to.row === target.row && m.to.col === target.col)) {
          return true;
        }
      }
    }
  }
  return false;
}

// Kiểm tra Vua của một bên có đang bị chiếu không
export function isKingInCheck(
  board: BoardState,
  kingColor: PieceColor,
  playerStates: Record<PieceColor, PlayerState>
): boolean {
  const kingPos = findKing(board, kingColor);
  if (!kingPos) return false;

  const enemyColor: PieceColor = kingColor === 'w' ? 'b' : 'w';
  return isSquareAttacked(board, kingPos, enemyColor, playerStates, kingColor);
}

// Lấy tất cả nước đi thô (raw moves) của một quân cờ
export function getRawMoves(
  board: BoardState,
  from: Position,
  piece: Piece,
  playerStates: Record<PieceColor, PlayerState>
): Move[] {
  // Nếu quân bị Ngưng Đọng: không thể di chuyển
  if ((piece.stasisTurns ?? 0) > 0) {
    return [];
  }

  const moves: Move[] = [];
  const player = playerStates[piece.color];
  const enemyColor: PieceColor = piece.color === 'w' ? 'b' : 'w';
  const augment = player.chosenAugments[piece.type];
  const augId = augment?.id || '';

  const addMove = (to: Position, special?: string, leapOver?: boolean) => {
    if (!isWithinBoard(to.row, to.col)) return;
    const destPiece = board[to.row][to.col];

    // Quân đích đang bị Ngưng Đọng thì không thể bị ăn!
    if (destPiece && (destPiece.stasisTurns ?? 0) > 0) {
      return;
    }

    // Nếu quân bị Sa Lầy (miredCount > 0): chỉ đi được tối đa 1 ô
    if ((piece.miredCount ?? 0) > 0) {
      const dRow = Math.abs(to.row - from.row);
      const dCol = Math.abs(to.col - from.col);
      if (dRow > 1 || dCol > 1) {
        return;
      }
    }
    
    // Nếu gặp quân đồng minh
    if (destPiece && destPiece.color === piece.color) {
      if (special === 'swap') {
        moves.push({ from, to, piece, captured: null, specialAction: 'swap' });
      }
      return;
    }

    // MIỄN NHIỄM VUA: Nếu ô đích là Vua đối phương được bảo vệ bởi Khiên Vàng Thượng Giới
    if (destPiece && destPiece.type === 'k' && destPiece.color === enemyColor) {
      const enemyKingAugId = playerStates[enemyColor]?.chosenAugments?.k?.id || '';
      if (enemyKingAugId === 'k_1_celestial_shield' && piece.type === 'p') {
        return;
      }
      if (enemyKingAugId === 'k_2_celestial_shield_plus' && (piece.type === 'p' || piece.type === 'r')) {
        return;
      }
      if (
        enemyKingAugId === 'k_3_celestial_shield_plus_plus' &&
        (piece.type === 'p' || piece.type === 'r' || piece.type === 'n' || piece.type === 'b')
      ) {
        return;
      }
    }

    moves.push({
      from,
      to,
      piece,
      captured: destPiece,
      specialAction: special,
      leapOverEnemy: leapOver,
    });
  };

  // Helper hàm đi thẳng / chéo theo các hướng có hỗ trợ lõi "Khinh thường kẻ yếu"
  const walkRay = (dirs: number[][], canLeapEnemy: boolean = false) => {
    for (const [dr, dc] of dirs) {
      let r = from.row + dr;
      let c = from.col + dc;
      let passedOneEnemy = false;

      while (isWithinBoard(r, c)) {
        const dest = board[r][c];
        if (!dest) {
          addMove({ row: r, col: c });
        } else if (dest.color === enemyColor) {
          addMove({ row: r, col: c }, undefined, passedOneEnemy);
          // Lõi: Khinh thường kẻ yếu (bỏ qua 1 quân địch để ăn quân sau)
          if (canLeapEnemy && !passedOneEnemy) {
            passedOneEnemy = true;
          } else {
            break;
          }
        } else {
          // Quân đồng minh: bị cản
          break;
        }
        r += dr;
        c += dc;
      }
    }
  };

  // -------------------------------------------------------------
  // TRƯỜNG HỢP ĐẶC BIỆT: VUA TỐI THƯỢNG (PLAY TIME IS OVER)
  // -------------------------------------------------------------
  if (piece.type === 'k' && piece.isOmniKing) {
    // Vua sở hữu nước đi của Hậu + Mã + Xe + Tượng
    const allStraightDiag = [
      [-1, -1], [-1, 1], [1, -1], [1, 1],
      [-1, 0], [1, 0], [0, -1], [0, 1]
    ];
    walkRay(allStraightDiag, false);

    const knightJumps = [
      { dr: -2, dc: -1 }, { dr: -2, dc: 1 },
      { dr: -1, dc: -2 }, { dr: -1, dc: 2 },
      { dr: 1, dc: -2 },  { dr: 1, dc: 2 },
      { dr: 2, dc: -1 },  { dr: 2, dc: 1 },
    ];
    for (const j of knightJumps) {
      addMove({ row: from.row + j.dr, col: from.col + j.dc });
    }
    return moves;
  }

  // -------------------------------------------------------------
  // TRƯỜNG HỢP ĐẶC BIỆT: TỐT SỬ DỤNG DOPPELGANGER
  // -------------------------------------------------------------
  if (piece.type === 'p' && piece.doppelgangerType) {
    const copyType = piece.doppelgangerType;
    if (copyType === 'n') {
      const knightJumps = [
        { dr: -2, dc: -1 }, { dr: -2, dc: 1 },
        { dr: -1, dc: -2 }, { dr: -1, dc: 2 },
        { dr: 1, dc: -2 },  { dr: 1, dc: 2 },
        { dr: 2, dc: -1 },  { dr: 2, dc: 1 },
      ];
      for (const j of knightJumps) {
        addMove({ row: from.row + j.dr, col: from.col + j.dc });
      }
      return moves;
    } else if (copyType === 'b') {
      walkRay([[-1, -1], [-1, 1], [1, -1], [1, 1]]);
      return moves;
    } else if (copyType === 'r') {
      walkRay([[-1, 0], [1, 0], [0, -1], [0, 1]]);
      return moves;
    } else if (copyType === 'q') {
      walkRay([
        [-1, -1], [-1, 1], [1, -1], [1, 1],
        [-1, 0], [1, 0], [0, -1], [0, 1]
      ]);
      return moves;
    }
  }

  // -------------------------------------------------------------
  // 1. TỐT (PAWN)
  // -------------------------------------------------------------
  if (piece.type === 'p') {
    const dir = piece.color === 'w' ? -1 : 1;
    const startRow = piece.color === 'w' ? 6 : 1;

    // Đi thẳng 1 bước
    const oneStep = { row: from.row + dir, col: from.col };
    if (isWithinBoard(oneStep.row, oneStep.col)) {
      if (!board[oneStep.row][oneStep.col]) {
        addMove(oneStep);

        // Đi thẳng 2 bước: mặc định ở hàng xuất phát; HOẶC có lõi Bước Dài / Hi Sinh Cao Cả
        const canDouble =
          from.row === startRow ||
          augId === 'p_1_stride' ||
          (player.nobleSacrificeMovesLeft ?? 0) > 0 ||
          (piece.boostedPawnTurns ?? 0) > 0;

        const twoStep = { row: from.row + dir * 2, col: from.col };
        if (canDouble && isWithinBoard(twoStep.row, twoStep.col) && !board[twoStep.row][twoStep.col]) {
          addMove(twoStep);
        }
      } else if (augId === 'p_1_blind_strike') {
        // Lõi Mới: "Nhắm Mắt Đánh Bừa" - Quân Tốt có thể ăn quân trước mặt!
        const frontPiece = board[oneStep.row][oneStep.col];
        if (frontPiece && frontPiece.color === enemyColor) {
          addMove(oneStep, 'blind_strike');
        }
      }
    }

    // Lõi Mới: "Nhát Gan" - Tốt có thể đi lùi 1 ô (nếu trống)
    if (augId === 'p_1_coward') {
      const backStep = { row: from.row - dir, col: from.col };
      if (isWithinBoard(backStep.row, backStep.col) && !board[backStep.row][backStep.col]) {
        addMove(backStep, 'coward_retreat');
      }
    }

    // Lõi Mới: "Phá Cách" - sau khi qua hàng 5 (Trắng: row <= 3) hoặc hàng 4 (Đen: row >= 4) có thể đi ngang
    const passedThreshold = piece.color === 'w' ? from.row <= 3 : from.row >= 4;
    if (augId === 'p_1_unorthodox' && passedThreshold) {
      [-1, 1].forEach((dc) => {
        const sidePos = { row: from.row, col: from.col + dc };
        if (isWithinBoard(sidePos.row, sidePos.col) && !board[sidePos.row][sidePos.col]) {
          addMove(sidePos, 'unorthodox_side');
        }
      });
    }

    // Ăn chéo thông thường
    const captureCols = [from.col - 1, from.col + 1];
    for (const c of captureCols) {
      const capPos = { row: from.row + dir, col: c };
      if (isWithinBoard(capPos.row, capPos.col)) {
        const target = board[capPos.row][capPos.col];
        if (target && target.color === enemyColor) {
          addMove(capPos);
        }
      }
    }

    // Lõi: Đoản Đao Cạnh Sườn (ăn ngang)
    if (augId === 'p_1_sidestep') {
      [-1, 1].forEach((dc) => {
        const sidePos = { row: from.row, col: from.col + dc };
        if (isWithinBoard(sidePos.row, sidePos.col)) {
          const target = board[sidePos.row][sidePos.col];
          if (target && target.color === enemyColor) {
            addMove(sidePos, 'side_capture');
          }
        }
      });
    }

    // Lõi: Lưỡi Hái Đa Hướng (ăn chéo lùi)
    if (augId === 'p_2_omni_slash') {
      const backDir = -dir;
      captureCols.forEach((c) => {
        const backCap = { row: from.row + backDir, col: c };
        if (isWithinBoard(backCap.row, backCap.col)) {
          const target = board[backCap.row][backCap.col];
          if (target && target.color === enemyColor) {
            addMove(backCap, 'back_diagonal_capture');
          }
        }
      });
    }
  }

  // -------------------------------------------------------------
  // 2. MÃ (KNIGHT)
  // -------------------------------------------------------------
  else if (piece.type === 'n') {
    let jumps = [
      { dr: -2, dc: -1 }, { dr: -2, dc: 1 },
      { dr: -1, dc: -2 }, { dr: -1, dc: 2 },
      { dr: 1, dc: -2 },  { dr: 1, dc: 2 },
      { dr: 2, dc: -1 },  { dr: 2, dc: 1 },
    ];

    if (augId === 'n_1_extended_reach') {
      jumps.push(
        { dr: -3, dc: -1 }, { dr: -3, dc: 1 },
        { dr: -1, dc: -3 }, { dr: -1, dc: 3 },
        { dr: 1, dc: -3 },  { dr: 1, dc: 3 },
        { dr: 3, dc: -1 },  { dr: 3, dc: 1 }
      );
    }

    if (augId === 'n_2_pegasus_wings') {
      jumps.push(
        { dr: -2, dc: -2 }, { dr: -2, dc: 2 },
        { dr: 2, dc: -2 },  { dr: 2, dc: 2 }
      );
    }

    for (const j of jumps) {
      const targetPos = { row: from.row + j.dr, col: from.col + j.dc };
      if (!isWithinBoard(targetPos.row, targetPos.col)) continue;
      
      const dest = board[targetPos.row][targetPos.col];
      if (!dest) {
        addMove(targetPos);
      } else if (dest.color === enemyColor) {
        addMove(targetPos);
      }
    }
  }

  // -------------------------------------------------------------
  // 3. TƯỢNG (BISHOP)
  // -------------------------------------------------------------
  else if (piece.type === 'b') {
    // Lõi Mới: "Say Rượu" - Nếu Tượng say rượu thì đi như XE!
    const isDrunken = augId === 'b_1_drunken_bishop';
    const canLeapEnemy = augId === 'b_3_contempt_for_weak';
    const isMirrorBounce = augId === 'b_2_mirror_bounce';

    if (isDrunken) {
      walkRay([[-1, 0], [1, 0], [0, -1], [0, 1]], canLeapEnemy);
    } else if (isMirrorBounce) {
      // Lõi Bậc 2: "Phản Chiếu Gương Vạn Hoa" - Nảy góc 90 độ khi chạm biên bàn cờ
      const diagDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
      for (const [dr, dc] of diagDirs) {
        let r = from.row + dr;
        let c = from.col + dc;

        while (isWithinBoard(r, c)) {
          const dest = board[r][c];
          if (!dest) {
            addMove({ row: r, col: c });

            // Kiểm tra xem ô này có chạm mép ngoài bàn cờ không để nảy góc 90 độ
            const isTopOrBottom = r === 0 || r === 7;
            const isLeftOrRight = c === 0 || c === 7;

            // Nảy khi chạm biên (nếu không phải góc chết cả 2 biên)
            if (isTopOrBottom || isLeftOrRight) {
              let bounceDr = dr;
              let bounceDc = dc;

              if (isTopOrBottom && !isLeftOrRight) {
                // Nảy qua mép trên/dưới: phản xạ theo chiều dọc (đảo dr)
                bounceDr = -dr;
              } else if (isLeftOrRight && !isTopOrBottom) {
                // Nảy qua mép trái/phải: phản xạ theo chiều ngang (đảo dc)
                bounceDc = -dc;
              }

              // Đi tiếp trên đường chéo mới nảy trong cùng 1 nước đi
              let br = r + bounceDr;
              let bc = c + bounceDc;
              while (isWithinBoard(br, bc)) {
                const bDest = board[br][bc];
                if (!bDest) {
                  addMove({ row: br, col: bc }, 'mirror_bounce');
                } else if (bDest.color === enemyColor) {
                  addMove({ row: br, col: bc }, 'mirror_bounce');
                  break;
                } else {
                  break; // Bị quân đồng minh cản
                }
                br += bounceDr;
                bc += bounceDc;
              }
            }
          } else if (dest.color === enemyColor) {
            addMove({ row: r, col: c });
            break;
          } else {
            break; // Bị quân đồng minh cản
          }

          r += dr;
          c += dc;
        }
      }
    } else {
      walkRay([[-1, -1], [-1, 1], [1, -1], [1, 1]], canLeapEnemy);
    }

    // Lõi: Lăng Kính Đổi Màu
    if (augId === 'b_1_prism_step') {
      const orthoDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      for (const [dr, dc] of orthoDirs) {
        addMove({ row: from.row + dr, col: from.col + dc });
      }
    }
  }

  // -------------------------------------------------------------
  // 4. XE (ROOK)
  // -------------------------------------------------------------
  else if (piece.type === 'r') {
    // Lõi Mới: "Say Rượu" - Nếu Xe say rượu thì đi như TƯỢNG!
    const isDrunken = augId === 'r_1_drunken_rook';
    const canLeapEnemy = augId === 'r_3_contempt_for_weak';

    if (isDrunken) {
      walkRay([[-1, -1], [-1, 1], [1, -1], [1, 1]], canLeapEnemy);
    } else {
      walkRay([[-1, 0], [1, 0], [0, -1], [0, 1]], canLeapEnemy);
    }

    // Lõi: Pháo Đài Di Động Dreadnought
    if (augId === 'r_3_dreadnought_rook') {
      const knightJumps = [
        { dr: -2, dc: -1 }, { dr: -2, dc: 1 },
        { dr: -1, dc: -2 }, { dr: -1, dc: 2 },
        { dr: 1, dc: -2 },  { dr: 1, dc: 2 },
        { dr: 2, dc: -1 },  { dr: 2, dc: 1 },
      ];
      knightJumps.forEach((j) => {
        addMove({ row: from.row + j.dr, col: from.col + j.dc });
      });
    }

    // Lõi: Dịch Chuyển Pháo Đài
    if (augId === 'r_2_swap_castle') {
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const target = board[r][c];
          if (target && target.color === piece.color && (target.type === 'r' || target.type === 'q') && (r !== from.row || c !== from.col)) {
            addMove({ row: r, col: c }, 'swap');
          }
        }
      }
    }
  }

  // -------------------------------------------------------------
  // 5. HẬU (QUEEN)
  // -------------------------------------------------------------
  else if (piece.type === 'q') {
    walkRay([
      [-1, -1], [-1, 1], [1, -1], [1, 1],
      [-1, 0], [1, 0], [0, -1], [0, 1]
    ]);

    // Lõi: Bão Tố Mayhem (nhảy cả Mã)
    if (augId === 'q_3_mayhem_tempest') {
      const knightJumps = [
        { dr: -2, dc: -1 }, { dr: -2, dc: 1 },
        { dr: -1, dc: -2 }, { dr: -1, dc: 2 },
        { dr: 1, dc: -2 },  { dr: 1, dc: 2 },
        { dr: 2, dc: -1 },  { dr: 2, dc: 1 },
      ];
      knightJumps.forEach((j) => {
        addMove({ row: from.row + j.dr, col: from.col + j.dc });
      });
    }

    // Lõi: Hoán Vị Hoàng Gia
    if (augId === 'q_2_royal_swap') {
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const target = board[r][c];
          if (target && target.color === piece.color && target.id !== piece.id) {
            addMove({ row: r, col: c }, 'swap');
          }
        }
      }
    }
  }

  // -------------------------------------------------------------
  // 6. VUA (KING)
  // -------------------------------------------------------------
  else if (piece.type === 'k') {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        addMove({ row: from.row + dr, col: from.col + dc });
      }
    }

    // Lõi: Bước Chân Đế Vương (đi 2 ô thẳng)
    if (augId === 'k_1_imperial_step') {
      const orthoDirs = [[-2, 0], [2, 0], [0, -2], [0, 2]];
      for (const [dr, dc] of orthoDirs) {
        const midRow = from.row + dr / 2;
        const midCol = from.col + dc / 2;
        if (!board[midRow][midCol]) {
          addMove({ row: from.row + dr, col: from.col + dc });
        }
      }
    }

    // Lõi: Trảm Tướng (ăn 2 ô)
    if (augId === 'k_2_slayer_king') {
      const reachDirs = [
        [-2, -2], [-2, 0], [-2, 2],
        [0, -2],           [0, 2],
        [2, -2],  [2, 0],  [2, 2],
      ];
      for (const [dr, dc] of reachDirs) {
        const r = from.row + dr;
        const c = from.col + dc;
        if (isWithinBoard(r, c)) {
          const target = board[r][c];
          if (target && target.color === enemyColor) {
            addMove({ row: r, col: c }, 'slayer_slash');
          }
        }
      }
    }

    // Nhập thành (Castling)
    if (!piece.hasMoved) {
      const row = from.row;
      const rookKingSide = board[row][7];
      if (rookKingSide && rookKingSide.type === 'r' && !rookKingSide.hasMoved) {
        if (!board[row][5] && !board[row][6]) {
          moves.push({
            from,
            to: { row, col: 6 },
            piece,
            isCastling: 'kingside',
          });
        }
      }

      const rookQueenSide = board[row][0];
      if (rookQueenSide && rookQueenSide.type === 'r' && !rookQueenSide.hasMoved) {
        if (!board[row][1] && !board[row][2] && !board[row][3]) {
          moves.push({
            from,
            to: { row, col: 2 },
            piece,
            isCastling: 'queenside',
          });
        }
      }
    }
  }

  return moves;
}

// Lọc các nước đi hợp lệ
export function getLegalMoves(
  board: BoardState,
  from: Position,
  piece: Piece,
  playerStates: Record<PieceColor, PlayerState>
): Move[] {
  const rawMoves = getRawMoves(board, from, piece, playerStates);
  const legalMoves: Move[] = [];

  for (const move of rawMoves) {
    const simulatedBoard = executeMoveOnBoard(board, move, false);

    // Kiểm tra Vua của mình có bị chiếu không
    if (!isKingInCheck(simulatedBoard, piece.color, playerStates)) {
      legalMoves.push(move);
    }
  }

  return legalMoves;
}

// Thực thi nước đi trên bảng cờ
export function executeMoveOnBoard(
  board: BoardState,
  move: Move,
  modifyPieces: boolean = true
): BoardState {
  const newBoard: BoardState = board.map((row) => [...row]);
  const { from, to, piece, specialAction, isCastling } = move;

  if (specialAction === 'swap') {
    const targetPiece = newBoard[to.row][to.col];
    newBoard[to.row][to.col] = { ...piece, hasMoved: true };
    newBoard[from.row][from.col] = targetPiece ? { ...targetPiece } : null;
    return newBoard;
  }

  const movingPiece: Piece = {
    ...piece,
    hasMoved: modifyPieces ? true : piece.hasMoved,
  };

  newBoard[from.row][from.col] = null;
  newBoard[to.row][to.col] = movingPiece;

  if (isCastling === 'kingside') {
    const rook = newBoard[from.row][7];
    if (rook) {
      newBoard[from.row][7] = null;
      newBoard[from.row][5] = { ...rook, hasMoved: true };
    }
  } else if (isCastling === 'queenside') {
    const rook = newBoard[from.row][0];
    if (rook) {
      newBoard[from.row][0] = null;
      newBoard[from.row][3] = { ...rook, hasMoved: true };
    }
  }

  return newBoard;
}

// Kiểm tra xem người chơi còn nước đi hợp lệ nào không
export function hasAnyLegalMoves(
  board: BoardState,
  color: PieceColor,
  playerStates: Record<PieceColor, PlayerState>
): boolean {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.color === color) {
        const moves = getLegalMoves(board, { row: r, col: c }, piece, playerStates);
        if (moves.length > 0) return true;
      }
    }
  }
  return false;
}
