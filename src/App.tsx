import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import type {
  Piece,
  PieceColor,
  PieceType,
  Position,
  Move,
  Tier,
  Augment,
  PlayerState,
  BoardTheme,
  PieceTheme,
  GamePhase,
  BoardState,
} from './types/chess';
import type { GameMode, AIDifficulty, OnlineRoomInfo, NetworkMessage } from './types/gameMode';
import {
  createInitialBoard,
  generateMatchSeedTiers,
  drawFourAugments,
  rerollOneCard,
  getLegalMoves,
  executeMoveOnBoard,
  isKingInCheck,
  hasAnyLegalMoves,
  isWithinBoard,
  findKing,
} from './engine/chessLogic';
import { AUGMENTS_DATABASE } from './data/augments';
import { sounds } from './engine/audio';
import { findBestMoveForBot, botChooseAugment } from './engine/aiBot';
import { networkManager } from './engine/network';
import { HeaderNav } from './components/HeaderNav';
import { ChessBoard } from './components/ChessBoard';
import { UpgradeModal } from './components/UpgradeModal';
import { PieceSelectionBar } from './components/PieceSelectionBar';
import { GameStatusPanel } from './components/GameStatusPanel';
import { RulesModal } from './components/RulesModal';
import { DodgeDiceModal } from './components/DodgeDiceModal';
import { RelocateKingModal } from './components/RelocateKingModal';
import { SubstituteModal } from './components/SubstituteModal';
import { MirrorQueenModal } from './components/MirrorQueenModal';
import { PieceAugmentCard } from './components/PieceAugmentCard';
import { ModeSelectModal } from './components/ModeSelectModal';
import { PromotionModal } from './components/PromotionModal';
import { Sparkles, ArrowRight, Shield, Dices, Heart, Flame, Eye, Bot, Users, Globe, Wifi } from 'lucide-react';

export function App() {
  // Theme & Audio settings
  const [boardTheme, setBoardTheme] = useState<BoardTheme>('green');
  const [pieceTheme, setPieceTheme] = useState<PieceTheme>('mayhem');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [showRules, setShowRules] = useState<boolean>(false);

  // Game Mode State (Chơi với máy / 2 người / Online)
  const [gameMode, setGameMode] = useState<GameMode>('local');
  const [aiPlayerColor, setAiPlayerColor] = useState<PieceColor>('w');
  const [aiDifficulty, setAiDifficulty] = useState<AIDifficulty>('medium');
  const [isBotThinking, setIsBotThinking] = useState<boolean>(false);
  const [showModeSelectModal, setShowModeSelectModal] = useState<boolean>(false);

  // Online Room State
  const [onlineRoom, setOnlineRoom] = useState<OnlineRoomInfo | null>(null);

  // Match State
  const [board, setBoard] = useState<BoardState>(createInitialBoard());
  const [currentTurn, setCurrentTurn] = useState<PieceColor>('w');
  const [matchSeedTiers, setMatchSeedTiers] = useState<Record<PieceType, Tier>>(generateMatchSeedTiers());
  
  // Trạng thái 2 người chơi
  const [playerStates, setPlayerStates] = useState<Record<PieceColor, PlayerState>>({
    w: {
      color: 'w',
      name: 'Người Chơi 1',
      chosenAugments: { p: null, n: null, b: null, r: null, q: null, k: null },
      exhaustedAugmentIds: [],
      unyieldingCount: 0,
      substituteUsesLeft: 5,
      mirrorCooldown: 0,
    },
    b: {
      color: 'b',
      name: 'Người Chơi 2',
      chosenAugments: { p: null, n: null, b: null, r: null, q: null, k: null },
      exhaustedAugmentIds: [],
      unyieldingCount: 0,
      substituteUsesLeft: 5,
      mirrorCooldown: 0,
    },
  });

  // Nước đi & Tương tác
  const [selectedPos, setSelectedPos] = useState<Position | null>(null);
  const [inspectedPos, setInspectedPos] = useState<Position | null>(null);
  const [validMoves, setValidMoves] = useState<Move[]>([]);
  const [lastMove, setLastMove] = useState<Move | null>(null);
  const [kingInCheckColor, setKingInCheckColor] = useState<PieceColor | null>(null);
  const [winner, setWinner] = useState<PieceColor | 'draw' | null>(null);
  const [capturedPieces, setCapturedPieces] = useState<{ w: Piece[]; b: Piece[] }>({ w: [], b: [] });
  const [moveHistory, setMoveHistory] = useState<string[]>([]);

  // Giai đoạn nâng cấp (Upgrade Phase)
  const [gamePhase, setGamePhase] = useState<GamePhase>('UPGRADE_CHOOSE_PIECE');
  const [activeUpgradePiece, setActiveUpgradePiece] = useState<PieceType | null>(null);
  const [upgradeCards, setUpgradeCards] = useState<Augment[]>([]);

  // Modal đặc biệt của các cơ chế
  const [dodgeState, setDodgeState] = useState<{
    isOpen: boolean;
    piece: Piece;
    capturedPos: Position;
    killerPiece: Piece;
  } | null>(null);

  const [showRelocateKing, setShowRelocateKing] = useState<boolean>(false);
  const [showSubstituteModal, setShowSubstituteModal] = useState<boolean>(false);
  const [substituteTargetColor, setSubstituteTargetColor] = useState<PieceColor | null>(null);
  const [showMirrorQueenModal, setShowMirrorQueenModal] = useState<boolean>(false);
  const [mirrorQueenPositions, setMirrorQueenPositions] = useState<Position[]>([]);
  const [combatAlert, setCombatAlert] = useState<string | null>(null);
  const [hasUsedDoubleTroubleThisTurn, setHasUsedDoubleTroubleThisTurn] = useState<boolean>(false);

  // Trạng thái phong cấp Tốt (Pawn Promotion)
  const [pendingPromotion, setPendingPromotion] = useState<{
    pos: Position;
    color: PieceColor;
  } | null>(null);

  // Tự động kiểm tra nếu trên bàn cờ có Tốt đã đến hàng cuối mà chưa được phong cấp
  useEffect(() => {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        if (piece && piece.type === 'p') {
          const reachesEnd = (piece.color === 'w' && r === 0) || (piece.color === 'b' && r === 7);
          if (reachesEnd && !pendingPromotion) {
            setPendingPromotion({
              pos: { row: r, col: c },
              color: piece.color,
            });
            return;
          }
        }
      }
    }
  }, [board, pendingPromotion]);

  // Xử lý chọn phong cấp quân Tốt
  const handleSelectPromotion = (newType: PieceType) => {
    if (!pendingPromotion) return;
    const { pos, color } = pendingPromotion;
    const newBoard = board.map((r) => [...r]);
    const targetPiece = newBoard[pos.row][pos.col];
    if (targetPiece) {
      newBoard[pos.row][pos.col] = {
        ...targetPiece,
        type: newType,
        promoted: true,
      };
      setBoard(newBoard);
      setCombatAlert(`🌟 Quân Tốt đã phong cấp thành công thành ${newType.toUpperCase()}!`);
      sounds.playTier3Fanfare();

      if (gameMode === 'online') {
        networkManager.sendMessage({ type: 'PROMOTION', pos, newType });
      }

      const enemyColor: PieceColor = color === 'w' ? 'b' : 'w';
      const isNextInCheck = isKingInCheck(newBoard, enemyColor, playerStates);
      if (isNextInCheck) {
        sounds.playCheck();
        setKingInCheckColor(enemyColor);

        // Play Time Is Over check
        const enemyKingAug = playerStates[enemyColor].chosenAugments.k;
        const hasPlayTime = enemyKingAug?.id.includes('play_time_is_over');
        const alreadyUsed = Boolean(playerStates[enemyColor].playTimeIsOverUsed);

        if (hasPlayTime && !alreadyUsed) {
          setPlayerStates((prev) => ({
            ...prev,
            [enemyColor]: { ...prev[enemyColor], playTimeIsOverUsed: true },
          }));
          setCurrentTurn(enemyColor);
          if (gameMode === 'ai' && enemyColor !== aiPlayerColor) {
            for (let r = 0; r < 8; r++) {
              for (let c = 0; c < 8; c++) {
                if (!newBoard[r][c]) {
                  const kingPos = findKing(newBoard, enemyColor);
                  if (kingPos) {
                    const kingPiece = newBoard[kingPos.row][kingPos.col]!;
                    newBoard[kingPos.row][kingPos.col] = null;
                    newBoard[r][c] = { ...kingPiece, isOmniKing: true };
                    setBoard(newBoard);
                    setCombatAlert('👑 VUA CỦA MÁY ĐÃ ĐẶT LẠI VỊ TRÍ VÀ THỨC TỈNH PLAY TIME IS OVER!');
                    sounds.playTier3Fanfare();
                    setPendingPromotion(null);
                    return;
                  }
                }
              }
            }
          }

          setGamePhase('RELOCATE_KING');
          setShowRelocateKing(true);
          sounds.playTier3Fanfare();
          setPendingPromotion(null);
          return;
        }

        // Vòng Tay Thế Thân khi đối thủ bị phong cấp chiếu
        const hasSubstitute = enemyKingAug?.id.includes('substitute_embrace');
        const substituteUses = playerStates[enemyColor].substituteUsesLeft ?? 5;
        if (hasSubstitute && substituteUses > 0) {
          if (gameMode === 'ai' && enemyColor !== aiPlayerColor) {
            handleBotSubstitute(enemyColor, newBoard);
          } else {
            setSubstituteTargetColor(enemyColor);
            setShowSubstituteModal(true);
          }
        }
      } else {
        setKingInCheckColor(null);
      }

      const nextHasMoves = hasAnyLegalMoves(newBoard, enemyColor, playerStates);
      if (!nextHasMoves) {
        const enemyKingAug = playerStates[enemyColor].chosenAugments.k;
        const hasSubstitute = enemyKingAug?.id.includes('substitute_embrace');
        const substituteUses = playerStates[enemyColor].substituteUsesLeft ?? 5;
        if (hasSubstitute && substituteUses > 0) {
          // Chưa thua, có Vòng Tay Thế Thân
        } else {
          if (isNextInCheck) {
            sounds.playVictory();
            setWinner(color);
            confetti({ particleCount: 150, spread: 90, origin: { y: 0.5 } });
          } else {
            setWinner('draw');
          }
          setPendingPromotion(null);
          return;
        }
      }

      setHasUsedDoubleTroubleThisTurn(false);
      setCurrentTurn(enemyColor);
      checkTurnPhase(enemyColor, playerStates);
    }
    setPendingPromotion(null);
  };

  // Kiểm tra phe đã có Hậu chưa (cho luật Gương Lừa Gạt)
  const checkHasQueenAlready = (color: PieceColor) => {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.color === color && p.type === 'q') return true;
      }
    }
    return false;
  };

  // Đếm số lõi đã chọn
  const getChosenCount = useCallback((color: PieceColor) => {
    return Object.values(playerStates[color].chosenAugments).filter((a) => a !== null).length;
  }, [playerStates]);

  const checkTurnPhase = useCallback(
    (turnColor: PieceColor, currentStates: Record<PieceColor, PlayerState>) => {
      const chosenCount = Object.values(currentStates[turnColor].chosenAugments).filter(
        (a) => a !== null
      ).length;

      if (chosenCount >= 6) {
        setGamePhase('PLAYING');
      } else {
        setGamePhase('UPGRADE_CHOOSE_PIECE');
      }
    },
    []
  );

  // Khởi động ván mới
  const handleNewGame = (customSeed?: Record<PieceType, Tier>) => {
    const newSeed = customSeed || generateMatchSeedTiers();
    setBoard(createInitialBoard());
    setCurrentTurn('w');
    setMatchSeedTiers(newSeed);
    setPlayerStates({
      w: {
        color: 'w',
        name: gameMode === 'ai' && aiPlayerColor === 'b' ? 'Máy (Bot Mayhem)' : 'Người Chơi 1',
        chosenAugments: { p: null, n: null, b: null, r: null, q: null, k: null },
        exhaustedAugmentIds: [],
        unyieldingCount: 0,
        substituteUsesLeft: 5,
        mirrorCooldown: 0,
      },
      b: {
        color: 'b',
        name: gameMode === 'ai' && aiPlayerColor === 'w' ? 'Máy (Bot Mayhem)' : 'Người Chơi 2',
        chosenAugments: { p: null, n: null, b: null, r: null, q: null, k: null },
        exhaustedAugmentIds: [],
        unyieldingCount: 0,
        substituteUsesLeft: 5,
        mirrorCooldown: 0,
      },
    });
    setSelectedPos(null);
    setInspectedPos(null);
    setValidMoves([]);
    setLastMove(null);
    setKingInCheckColor(null);
    setWinner(null);
    setCapturedPieces({ w: [], b: [] });
    setMoveHistory([]);
    setGamePhase('UPGRADE_CHOOSE_PIECE');
    setActiveUpgradePiece(null);
    setUpgradeCards([]);
    setDodgeState(null);
    setShowRelocateKing(false);
    setShowSubstituteModal(false);
    setSubstituteTargetColor(null);
    setShowMirrorQueenModal(false);
    setCombatAlert(null);
    setIsBotThinking(false);
    setHasUsedDoubleTroubleThisTurn(false);

    if (gameMode === 'online') {
      networkManager.sendMessage({ type: 'RESTART_GAME' });
    }
  };

  // Mở modal chọn 4 thẻ bài
  const handleOpenUpgradeForPiece = (pieceType: PieceType) => {
    const tier = matchSeedTiers[pieceType];
    const currentPlayer = playerStates[currentTurn];
    const cards = drawFourAugments(pieceType, tier, currentPlayer.exhaustedAugmentIds);

    sounds.playCardFlip();
    setActiveUpgradePiece(pieceType);
    setUpgradeCards(cards);
    setGamePhase('UPGRADE_ROLL_CARDS');
  };

  // Reroll 1 thẻ
  const handleRerollCard = (cardIdx: number) => {
    if (!activeUpgradePiece) return { updatedCards: upgradeCards, newlyExhaustedId: '' };
    const tier = matchSeedTiers[activeUpgradePiece];
    const currentPlayer = playerStates[currentTurn];

    const result = rerollOneCard(
      activeUpgradePiece,
      tier,
      upgradeCards,
      cardIdx,
      currentPlayer.exhaustedAugmentIds
    );

    setUpgradeCards(result.updatedCards);
    return result;
  };

  // Hàm giải quyết phản ứng dây chuyền: Vàng Giả -> Phép Màu -> Lõi 3★ Tối Thượng
  const resolveAugmentCascade = (
    selectedAugment: Augment,
    pieceType: PieceType
  ): { resolvedAugment: Augment; alertMessage?: string } => {
    let current = selectedAugment;
    let wasFoolsGold = false;
    let wasMiracle = false;

    // 1. Nếu là Vàng Giả -> Đột biến thành Bậc 2
    if (current.id.includes('_1_fools_gold')) {
      wasFoolsGold = true;
      const tier2Pool = AUGMENTS_DATABASE.filter(
        (a) => a.pieceType === pieceType && a.tier === 2 && !a.id.includes('_1_fools_gold')
      );
      if (tier2Pool.length > 0) {
        current = tier2Pool[Math.floor(Math.random() * tier2Pool.length)];
      }
    }

    // 2. Nếu là Phép Màu (kể cả vừa sinh ra từ Vàng Giả) -> Đột phá thành Bậc 3 TỐI THƯỢNG
    if (current.id.includes('_2_miracle')) {
      wasMiracle = true;
      const tier3Pool = AUGMENTS_DATABASE.filter(
        (a) => a.pieceType === pieceType && a.tier === 3 && !a.id.includes('_2_miracle') && !a.id.includes('_1_fools_gold')
      );
      if (tier3Pool.length > 0) {
        current = tier3Pool[Math.floor(Math.random() * tier3Pool.length)];
      }
    }

    let alertMessage: string | undefined = undefined;
    if (wasFoolsGold && wasMiracle) {
      alertMessage = `🌟 ĐẠI PHÉP MÀU: [Vàng Giả] ➜ [Phép Màu] ➜ Đột phá nhận Lõi 3★ TỐI THƯỢNG [${current.name}]!`;
    } else if (wasFoolsGold) {
      alertMessage = `✨ KÍCH HOẠT VÀNG GIẢ: Đột biến nhận được Lõi 2★ [${current.name}]!`;
    } else if (wasMiracle) {
      alertMessage = `🌟 PHÉP MÀU XUẤT HIỆN: Đột biến nhận được Lõi 3★ TỐI THƯỢNG [${current.name}]!`;
    }

    return { resolvedAugment: current, alertMessage };
  };

  // Chọn nâng cấp
  const handleSelectAugment = (augment: Augment, newlyExhaustedIds: string[]) => {
    if (!activeUpgradePiece) return;

    // Áp dụng chuỗi đột biến (Vàng Giả -> Phép Màu -> Bậc 3)
    const { resolvedAugment: finalAugment, alertMessage } = resolveAugmentCascade(
      augment,
      activeUpgradePiece
    );

    if (alertMessage) {
      setCombatAlert(alertMessage);
    }

    if (finalAugment.tier === 3) {
      confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#f59e0b', '#fbbf24', '#fef08a', '#ef4444'],
      });
    }

    setPlayerStates((prev) => {
      const currentPlayer = prev[currentTurn];
      return {
        ...prev,
        [currentTurn]: {
          ...currentPlayer,
          chosenAugments: {
            ...currentPlayer.chosenAugments,
            [activeUpgradePiece]: finalAugment,
          },
          exhaustedAugmentIds: [
            ...currentPlayer.exhaustedAugmentIds,
            augment.id,
            finalAugment.id,
            ...newlyExhaustedIds,
          ],
        },
      };
    });

    if (gameMode === 'online') {
      networkManager.sendMessage({
        type: 'UPGRADE_CHOSEN',
        pieceType: activeUpgradePiece,
        augment: finalAugment,
        exhaustedIds: newlyExhaustedIds,
      });
    }

    setGamePhase('PLAYING');
    setActiveUpgradePiece(null);
    setUpgradeCards([]);
  };

  // Xử lý Vòng Tay Thế Thân: Triệu Hồi Tốt Cản Chiếu
  const handleSubstituteSpawnPawn = (targetColor: PieceColor) => {
    const kPos = findKing(board, targetColor);
    if (!kPos) return;

    const dirs = [
      [-1, 0], [1, 0], [0, -1], [0, 1],
      [-1, -1], [-1, 1], [1, -1], [1, 1]
    ];
    let spawnPos: Position | null = null;
    for (const [dr, dc] of dirs) {
      const nr = kPos.row + dr;
      const nc = kPos.col + dc;
      if (isWithinBoard(nr, nc) && !board[nr][nc]) {
        spawnPos = { row: nr, col: nc };
        break;
      }
    }

    if (!spawnPos) {
      setCombatAlert('⚠️ Không còn ô trống quanh Vua để triệu hồi Tốt!');
      return;
    }

    const newBoard = board.map((r) => [...r]);
    newBoard[spawnPos.row][spawnPos.col] = {
      id: `sub_pawn_${Date.now()}`,
      type: 'p',
      color: targetColor,
      hasMoved: true,
    };

    const curUses = playerStates[targetColor].substituteUsesLeft ?? 5;
    const newUses = Math.max(0, curUses - 1);
    setPlayerStates((prev) => ({
      ...prev,
      [targetColor]: {
        ...prev[targetColor],
        substituteUsesLeft: newUses,
      },
    }));

    setBoard(newBoard);
    setShowSubstituteModal(false);
    setSubstituteTargetColor(null);
    sounds.playTier3Fanfare();
    setCombatAlert(`🛡️ VÒNG TAY THẾ THÂN: Đã triệu hồi 1 Tốt hộ giá cạnh Vua! (Còn ${newUses}/5 lần)`);

    if (gameMode === 'online') {
      networkManager.sendMessage({ type: 'SUBSTITUTE_ACTION', actionType: 'spawn' });
    }

    if (!isKingInCheck(newBoard, targetColor, playerStates)) {
      setKingInCheckColor(null);
    }
  };

  // Xử lý Vòng Tay Thế Thân: Hoán Đổi Vị Trí Với Tốt
  const handleSubstituteSwapWithPawn = (targetColor: PieceColor) => {
    const kPos = findKing(board, targetColor);
    if (!kPos) return;

    const allyPawns: Position[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.color === targetColor && p.type === 'p') {
          allyPawns.push({ row: r, col: c });
        }
      }
    }

    if (allyPawns.length === 0) {
      setCombatAlert('⚠️ Bạn không còn quân Tốt nào trên bàn cờ để đổi vị trí!');
      return;
    }

    let chosenPawnPos = allyPawns[0];
    for (const pPos of allyPawns) {
      const testBoard = board.map((r) => [...r]);
      const kingPiece = testBoard[kPos.row][kPos.col];
      const pawnPiece = testBoard[pPos.row][pPos.col];
      testBoard[kPos.row][kPos.col] = pawnPiece;
      testBoard[pPos.row][pPos.col] = kingPiece;
      if (!isKingInCheck(testBoard, targetColor, playerStates)) {
        chosenPawnPos = pPos;
        break;
      }
    }

    const newBoard = board.map((r) => [...r]);
    const kingPiece = newBoard[kPos.row][kPos.col];
    const pawnPiece = newBoard[chosenPawnPos.row][chosenPawnPos.col];
    newBoard[kPos.row][kPos.col] = pawnPiece;
    newBoard[chosenPawnPos.row][chosenPawnPos.col] = kingPiece;

    const curUses = playerStates[targetColor].substituteUsesLeft ?? 5;
    const newUses = Math.max(0, curUses - 1);
    setPlayerStates((prev) => ({
      ...prev,
      [targetColor]: {
        ...prev[targetColor],
        substituteUsesLeft: newUses,
      },
    }));

    setBoard(newBoard);
    setShowSubstituteModal(false);
    setSubstituteTargetColor(null);
    sounds.playTier3Fanfare();
    setCombatAlert(`🔄 VÒNG TAY THẾ THÂN: Vua hoán đổi vị trí với Tốt để thoát hiểm! (Còn ${newUses}/5 lần)`);

    if (gameMode === 'online') {
      networkManager.sendMessage({ type: 'SUBSTITUTE_ACTION', actionType: 'swap' });
    }

    if (!isKingInCheck(newBoard, targetColor, playerStates)) {
      setKingInCheckColor(null);
    }
  };

  // Bot tự kích hoạt Vòng Tay Thế Thân
  const handleBotSubstitute = (botColor: PieceColor, currentBoard: BoardState) => {
    const kPos = findKing(currentBoard, botColor);
    if (!kPos) return;

    const allyPawns: Position[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = currentBoard[r][c];
        if (p && p.color === botColor && p.type === 'p') {
          allyPawns.push({ row: r, col: c });
        }
      }
    }

    let safePawn: Position | null = null;
    for (const pPos of allyPawns) {
      const testBoard = currentBoard.map((r) => [...r]);
      testBoard[kPos.row][kPos.col] = currentBoard[pPos.row][pPos.col];
      testBoard[pPos.row][pPos.col] = currentBoard[kPos.row][kPos.col];
      if (!isKingInCheck(testBoard, botColor, playerStates)) {
        safePawn = pPos;
        break;
      }
    }

    if (safePawn) {
      handleSubstituteSwapWithPawn(botColor);
    } else {
      handleSubstituteSpawnPawn(botColor);
    }
  };

  // Đóng modal Vòng Tay Thế Thân
  const handleCloseSubstituteModal = () => {
    setShowSubstituteModal(false);
    if (substituteTargetColor) {
      const hasMoves = hasAnyLegalMoves(board, substituteTargetColor, playerStates);
      if (!hasMoves) {
        sounds.playVictory();
        setWinner(substituteTargetColor === 'w' ? 'b' : 'w');
        confetti({ particleCount: 150, spread: 90, origin: { y: 0.5 } });
      }
    }
    setSubstituteTargetColor(null);
  };

  // Click vào ô trên bàn cờ
  const handleSquareClick = (row: number, col: number) => {
    if (winner) return;

    // Nếu đang chế độ Online và không phải lượt của mình:
    if (gameMode === 'online' && onlineRoom && currentTurn !== onlineRoom.myColor) {
      // Chỉ cho phép xem thông tin quân cờ
      if (board[row][col]) {
        setInspectedPos({ row, col });
      }
      return;
    }

    // Nếu đang chơi với Bot và đang là lượt Bot suy nghĩ:
    if (gameMode === 'ai' && currentTurn !== aiPlayerColor) {
      if (board[row][col]) {
        setInspectedPos({ row, col });
      }
      return;
    }

    // Nếu đang ở giai đoạn đặt lại Vua (Play Time Is Over):
    if (gamePhase === 'RELOCATE_KING') {
      if (!board[row][col]) {
        const kingPos = findKing(board, currentTurn);
        if (kingPos) {
          const kingPiece = board[kingPos.row][kingPos.col]!;
          const newBoard = board.map((r) => [...r]);
          newBoard[kingPos.row][kingPos.col] = null;
          newBoard[row][col] = {
            ...kingPiece,
            isOmniKing: true,
          };
          setBoard(newBoard);
          setGamePhase('PLAYING');
          setShowRelocateKing(false);
          setKingInCheckColor(null);
          setCombatAlert(`👑 VUA CỦA ${playerStates[currentTurn].name.toUpperCase()} ĐÃ ĐẶT LẠI VỊ TRÍ VÀ THỨC TỈNH SỨC MẠNH TỐI THƯỢNG!`);
          sounds.playTier3Fanfare();

          if (gameMode === 'online') {
            networkManager.sendMessage({ type: 'RELOCATE_KING', targetPos: { row, col } });
          }
        }
      }
      return;
    }

    // Nếu chưa chọn nâng cấp ở đầu lượt
    if (gamePhase === 'UPGRADE_CHOOSE_PIECE') {
      const unchosen = (['p', 'n', 'b', 'r', 'q', 'k'] as PieceType[]).find(
        (t) => playerStates[currentTurn].chosenAugments[t] === null
      );
      if (unchosen) {
        handleOpenUpgradeForPiece(unchosen);
      }
      return;
    }

    const clickedPiece = board[row][col];

    // Nếu đang trong giai đoạn mở thẻ nâng cấp (đang tạm ẩn để xem thế trận):
    if (gamePhase === 'UPGRADE_ROLL_CARDS') {
      if (clickedPiece) {
        setInspectedPos({ row, col });
      }
      return;
    }

    // 1. Di chuyển tới ô đích hợp lệ
    if (selectedPos) {
      const chosenMove = validMoves.find((m) => m.to.row === row && m.to.col === col);
      if (chosenMove) {
        processMove(chosenMove);
        setSelectedPos(null);
        setValidMoves([]);
        setInspectedPos(null);
        return;
      }
    }

    // 2. Click vào ô có quân cờ: hiển thị nâng cấp của quân đó
    if (clickedPiece) {
      setInspectedPos({ row, col });

      if (clickedPiece.color === currentTurn) {
        const moves = getLegalMoves(board, { row, col }, clickedPiece, playerStates);
        setSelectedPos({ row, col });
        setValidMoves(moves);
      } else {
        setSelectedPos(null);
        setValidMoves([]);
      }
      return;
    }

    setSelectedPos(null);
    setValidMoves([]);
    setInspectedPos(null);
  };

  // Xử lý thực thi nước đi
  const processMove = (move: Move) => {
    let capturedPiece = move.captured;
    const enemyColor: PieceColor = currentTurn === 'w' ? 'b' : 'w';

    // Vua không thể né xúc xắc, lập tức thực thi nước đi
    if (capturedPiece?.type === 'k') {
      finalizeMove(move);
      return;
    }

    // Kiểm tra Né Xúc Xắc của quân bị ăn
    if (capturedPiece) {
      const enemyAug = playerStates[enemyColor].chosenAugments[capturedPiece.type];
      if (enemyAug?.id.includes('_1_dodge') && !capturedPiece.hasUsedDodge) {
        // Nếu quân bị ăn là của Bot: Bot tự động tung xúc xắc
        if (gameMode === 'ai' && enemyColor !== aiPlayerColor) {
          const isEven = Math.random() < 0.5;
          handleDiceRollResult(isEven);
          return;
        }

        setDodgeState({
          isOpen: true,
          piece: capturedPiece,
          capturedPos: move.to,
          killerPiece: move.piece,
        });
        return;
      }
    }

    finalizeMove(move);
  };

  const finalizeMove = (move: Move, sparedPiece: boolean = false) => {
    let newBoard = executeMoveOnBoard(board, move, true);
    let capturedPiece = sparedPiece ? null : move.captured;
    const enemyColor: PieceColor = currentTurn === 'w' ? 'b' : 'w';

    const movingPiece = newBoard[move.to.row][move.to.col]!;
    const myAugment = playerStates[currentTurn].chosenAugments[movingPiece.type];
    const myAugId = myAugment?.id || '';

    if (capturedPiece) {
      // KIỂM TRA ĐẶC BIỆT: NẾU VUA BỊ TIÊU DIỆT -> KẾT THÚC VÁN ĐẤU VÀ CHIẾN THẮNG NGAY
      if (capturedPiece.type === 'k') {
        sounds.playVictory();
        setWinner(currentTurn);
        setCombatAlert(`👑 CHIẾN THẮNG TUYỆT ĐỐI! ${playerStates[currentTurn].name.toUpperCase()} đã tiêu diệt Vua đối phương!`);
        confetti({ particleCount: 200, spread: 100, origin: { y: 0.5 } });
        setBoard(newBoard);
        setLastMove(move);
        if (gameMode === 'online') {
          networkManager.sendMessage({ type: 'MOVE', move });
        }
        return;
      }

      sounds.playCapture();

      // Tự phát nổ
      if (myAugId.includes('_1_self_destruct')) {
        const willExplode = Math.random() < 0.5;
        if (willExplode) {
          setCombatAlert('💥 TỰ PHÁT NỔ: Quân ăn tự hủy và nổ tung 8 ô xung quanh!');
          newBoard[move.to.row][move.to.col] = null;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = move.to.row + dr;
              const nc = move.to.col + dc;
              if (isWithinBoard(nr, nc)) newBoard[nr][nc] = null;
            }
          }
        }
      }

      // Nghịch ngu
      if (myAugId.includes('_1_reckless_folly')) {
        let sacrificePos: Position | null = null;
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const p = newBoard[r][c];
            if (p && p.color === currentTurn && p.type === movingPiece.type && (r !== move.to.row || c !== move.to.col)) {
              sacrificePos = { row: r, col: c };
              break;
            }
          }
          if (sacrificePos) break;
        }

        if (sacrificePos) {
          newBoard[sacrificePos.row][sacrificePos.col] = null;
          [-1, 1].forEach((dc) => {
            const sideCol = move.to.col + dc;
            if (isWithinBoard(move.to.row, sideCol)) newBoard[move.to.row][sideCol] = null;
          });
          setCombatAlert('💀 NGHỊCH NGU: Đã hiến tế 1 quân đồng minh cùng loại và nổ tung 2 cột bên cạnh!');
        } else {
          newBoard[move.to.row][move.to.col] = null;
          setCombatAlert('💀 NGHỊCH NGU: Không còn quân cùng loại để hiến tế, quân tấn công tự hủy!');
        }
      }

      // Doppelganger
      if (movingPiece.type === 'p' && myAugId === 'p_3_doppelganger') {
        newBoard[move.to.row][move.to.col] = {
          ...movingPiece,
          doppelgangerType: capturedPiece.type,
        };
        setCombatAlert(`👥 DOPPELGANGER: Tốt đã sao chép khả năng di chuyển của ${capturedPiece.type.toUpperCase()}!`);
      }

      const enemyAug = playerStates[enemyColor].chosenAugments[capturedPiece.type];
      const enemyAugId = enemyAug?.id || '';

      // Sa Lầy
      if (enemyAugId.includes('_1_quagmire')) {
        if (newBoard[move.to.row][move.to.col]) {
          newBoard[move.to.row][move.to.col] = {
            ...newBoard[move.to.row][move.to.col]!,
            miredCount: 5,
          };
          setCombatAlert('🌫️ SA LẦY: Kẻ tấn công bị dính bùn lầy, chỉ có thể di chuyển 1 ô trong 5 lượt tới!');
        }
      }

      // Ngưng Đọng
      if (enemyAugId.includes('_1_stasis')) {
        setCombatAlert('❄️ NGƯNG ĐỌNG: Mọi quân cờ trong phạm vi 2 ô bị phong ấn bất tử trong 3 lượt!');
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            if (Math.abs(r - move.to.row) <= 2 && Math.abs(c - move.to.col) <= 2) {
              const targetP = newBoard[r][c];
              if (targetP) newBoard[r][c] = { ...targetP, stasisTurns: 3 };
            }
          }
        }
      }

      // Thoái Hóa
      if (enemyAugId.includes('_1_degeneration') && !capturedPiece.hasDegenerated) {
        const startRow = enemyColor === 'w' ? 6 : 1;
        let respawnCol = move.to.col;
        if (newBoard[startRow][respawnCol]) {
          for (let c = 0; c < 8; c++) {
            if (!newBoard[startRow][c]) {
              respawnCol = c;
              break;
            }
          }
        }
        newBoard[startRow][respawnCol] = {
          id: `degen_${capturedPiece.id}`,
          type: 'p',
          color: enemyColor,
          hasDegenerated: true,
        };
        setCombatAlert(`♻️ THOÁI HÓA: Quân bị ăn biến thành Tốt và quay về hàng xuất phát!`);
      }

      // Bất Khuất
      if (capturedPiece.type === 'p' && enemyAugId === 'p_1_unyielding') {
        const unyieldingCount = playerStates[enemyColor].unyieldingCount ?? 0;
        if (unyieldingCount < 4) {
          const spawnRow = enemyColor === 'w' ? 6 : 1;
          for (let c = 0; c < 8; c++) {
            if (!newBoard[spawnRow][c]) {
              newBoard[spawnRow][c] = { ...capturedPiece, hasMoved: false };
              break;
            }
          }
          setPlayerStates((prev) => ({
            ...prev,
            [enemyColor]: { ...prev[enemyColor], unyieldingCount: unyieldingCount + 1 },
          }));
          setCombatAlert(`🛡️ BẤT KHUẤT: Quân Tốt hồi sinh về hàng xuất phát (${unyieldingCount + 1}/4 lần)!`);
        }
      }

      // Hi Sinh Cao Cả
      if (enemyAugId.includes('_1_noble_sacrifice')) {
        setPlayerStates((prev) => ({
          ...prev,
          [enemyColor]: { ...prev[enemyColor], nobleSacrificeMovesLeft: 3 },
        }));
        setCombatAlert('🕊️ HI SINH CAO CẢ: Các quân Tốt của đối phương được tăng tốc đi 2 ô trong 3 nước tới!');
      }

      // Báo Oán
      if (enemyAugId.includes('_3_vengeance')) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = move.to.row + dr;
            const nc = move.to.col + dc;
            if (isWithinBoard(nr, nc) && !newBoard[nr][nc]) {
              newBoard[nr][nc] = {
                id: `vengeance_pawn_${Date.now()}`,
                type: 'p',
                color: enemyColor,
              };
              setCombatAlert('🗡️ BÁO OÁN: Quân ngã xuống triệu hồi 1 Tốt thừa hưởng toàn bộ nâng cấp Tốt!');
              break;
            }
          }
        }
      }

      setCapturedPieces((prev) => ({
        ...prev,
        [currentTurn]: [...prev[currentTurn], capturedPiece!],
      }));
    } else {
      sounds.playMove();
    }

    // Hiệu ứng nước đi đặc biệt: Phản Chiếu Gương Vạn Hoa
    if (move.specialAction === 'mirror_bounce') {
      setCombatAlert('🪞 GƯƠNG VẠN HOA: Tượng nảy góc 90° từ mép ngoài bàn cờ tạo đòn tấn công ngoạn mục!');
      sounds.playTier3Fanfare();
    }

    if (movingPiece.type === 'p' && movingPiece.doppelgangerType) {
      if (newBoard[move.to.row][move.to.col]) {
        newBoard[move.to.row][move.to.col] = {
          ...newBoard[move.to.row][move.to.col]!,
          doppelgangerType: null,
        };
      }
    }

    // Xử lý Phong Cấp Tốt (Pawn Promotion)
    if (movingPiece.type === 'p' && newBoard[move.to.row][move.to.col]) {
      const isTitanMarch = myAugId === 'p_3_titan_march' && capturedPiece;
      const isEarlyPromo = myAugId === 'p_2_early_promotion';
      const reachesEarly = (movingPiece.color === 'w' && move.to.row <= 2) || (movingPiece.color === 'b' && move.to.row >= 5);
      const reachesEnd = (movingPiece.color === 'w' && move.to.row === 0) || (movingPiece.color === 'b' && move.to.row === 7);

      if (isTitanMarch) {
        newBoard[move.to.row][move.to.col] = { ...movingPiece, type: 'q', promoted: true };
        setCombatAlert('🔥 HÀNH QUÂN TITAN: Tốt ăn quân lập tức phong cấp thành HẬU HOÀNG GIA!');
        sounds.playTier3Fanfare();
      } else if (reachesEnd || (isEarlyPromo && reachesEarly)) {
        if (gameMode === 'ai' && currentTurn !== aiPlayerColor) {
          newBoard[move.to.row][move.to.col] = { ...movingPiece, type: 'q', promoted: true };
          setCombatAlert('🤖 Bot Mayhem đã phong cấp Tốt thành HẬU!');
          sounds.playTier3Fanfare();
        } else {
          setBoard(newBoard);
          setLastMove(move);
          if (gameMode === 'online') {
            networkManager.sendMessage({ type: 'MOVE', move });
          }
          setPendingPromotion({ pos: move.to, color: movingPiece.color });
          return;
        }
      }
    }

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = newBoard[r][c];
        if (p) {
          if ((p.stasisTurns ?? 0) > 0) newBoard[r][c] = { ...p, stasisTurns: p.stasisTurns! - 1 };
          if (p.id === movingPiece.id && (p.miredCount ?? 0) > 0) newBoard[r][c] = { ...p, miredCount: p.miredCount! - 1 };
        }
      }
    }

    if ((playerStates[currentTurn].nobleSacrificeMovesLeft ?? 0) > 0) {
      setPlayerStates((prev) => ({
        ...prev,
        [currentTurn]: {
          ...prev[currentTurn],
          nobleSacrificeMovesLeft: prev[currentTurn].nobleSacrificeMovesLeft! - 1,
        },
      }));
    }

    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];
    const notation = `${move.piece.type.toUpperCase()}${files[move.from.col]}${ranks[move.from.row]} → ${files[move.to.col]}${ranks[move.to.row]}${capturedPiece ? ' (Ăn)' : ''}`;
    setMoveHistory((prev) => [...prev, notation]);

    setBoard(newBoard);
    setLastMove(move);

    if (gameMode === 'online') {
      networkManager.sendMessage({ type: 'MOVE', move });
    }

    const isNextInCheck = isKingInCheck(newBoard, enemyColor, playerStates);
    if (isNextInCheck) {
      sounds.playCheck();
      setKingInCheckColor(enemyColor);

      // CƠ CHẾ ĐẶC BIỆT: "PLAY TIME IS OVER" (Kích hoạt độc lập cho CẢ 2 BÊN khi bị Chiếu lần đầu)
      const enemyKingAug = playerStates[enemyColor].chosenAugments.k;
      const hasPlayTime = enemyKingAug?.id.includes('play_time_is_over');
      const alreadyUsed = Boolean(playerStates[enemyColor].playTimeIsOverUsed);

      if (hasPlayTime && !alreadyUsed) {
        setPlayerStates((prev) => ({
          ...prev,
          [enemyColor]: { ...prev[enemyColor], playTimeIsOverUsed: true },
        }));
        setCurrentTurn(enemyColor);

        // Nếu là Bot: Bot tự động chọn ô an toàn
        if (gameMode === 'ai' && enemyColor !== aiPlayerColor) {
          for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
              if (!newBoard[r][c]) {
                const kingPos = findKing(newBoard, enemyColor);
                if (kingPos) {
                  const kingPiece = newBoard[kingPos.row][kingPos.col]!;
                  newBoard[kingPos.row][kingPos.col] = null;
                  newBoard[r][c] = { ...kingPiece, isOmniKing: true };
                  setBoard(newBoard);
                  setCombatAlert('👑 VUA CỦA MÁY ĐÃ ĐẶT LẠI VỊ TRÍ VÀ THỨC TỈNH PLAY TIME IS OVER!');
                  sounds.playTier3Fanfare();
                  return;
                }
              }
            }
          }
        }

        setGamePhase('RELOCATE_KING');
        setShowRelocateKing(true);
        sounds.playTier3Fanfare();
        return;
      }

      // CƠ CHẾ ĐẶC BIỆT: "VÒNG TAY THẾ THÂN" (5 lần/trận khi Vua bị chiếu)
      const hasSubstitute = enemyKingAug?.id.includes('substitute_embrace');
      const substituteUses = playerStates[enemyColor].substituteUsesLeft ?? 5;

      if (hasSubstitute && substituteUses > 0) {
        if (gameMode === 'ai' && enemyColor !== aiPlayerColor) {
          handleBotSubstitute(enemyColor, newBoard);
        } else {
          setSubstituteTargetColor(enemyColor);
          setShowSubstituteModal(true);
        }
      }
    } else {
      setKingInCheckColor(null);
    }

    const nextHasMoves = hasAnyLegalMoves(newBoard, enemyColor, playerStates);
    if (!nextHasMoves) {
      const enemyKingAug = playerStates[enemyColor].chosenAugments.k;
      const hasSubstitute = enemyKingAug?.id.includes('substitute_embrace');
      const substituteUses = playerStates[enemyColor].substituteUsesLeft ?? 5;

      if (hasSubstitute && substituteUses > 0) {
        // Còn lượt Vòng Tay Thế Thân -> Chưa thua ngay, người chơi có thể kích hoạt hộ giá để thoát hiểm
      } else {
        if (isNextInCheck) {
          sounds.playVictory();
          setWinner(currentTurn);
          confetti({ particleCount: 150, spread: 90, origin: { y: 0.5 } });
        } else {
          setWinner('draw');
        }
        return;
      }
    }

    // CƠ CHẾ NÂNG CẤP BẬC 3: "ĐÁNH 1 ĐƯỢC 2"
    // 1 lần mỗi lượt khi quân sở hữu nâng cấp này (Mã, Hậu, Xe, Tượng) ăn 1 quân không phải Tốt
    const hasDoubleTrouble = myAugId.includes('_3_double_trouble');
    const isEnemyNonPawn = capturedPiece && capturedPiece.type !== 'p';

    if (hasDoubleTrouble && isEnemyNonPawn && !hasUsedDoubleTroubleThisTurn) {
      setHasUsedDoubleTroubleThisTurn(true);
      setCombatAlert('⚡ ĐÁNH 1 ĐƯỢC 2: Ăn quân địch không phải Tốt! Bạn được đi thêm 1 nước cờ nữa ngay lập tức!');
      sounds.playTier3Fanfare();
      return;
    }

    setHasUsedDoubleTroubleThisTurn(false);
    setCurrentTurn(enemyColor);
    checkTurnPhase(enemyColor, playerStates);
  };

  const handleDiceRollResult = (isEven: boolean) => {
    if (!dodgeState) return;
    const { piece, capturedPos, killerPiece } = dodgeState;

    if (isEven) {
      let placed = false;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = capturedPos.row + dr;
          const nc = capturedPos.col + dc;
          if (isWithinBoard(nr, nc) && !board[nr][nc]) {
            const newBoard = board.map((r) => [...r]);
            newBoard[nr][nc] = { ...piece, hasUsedDodge: true };
            newBoard[capturedPos.row][capturedPos.col] = { ...killerPiece, hasMoved: true };
            setBoard(newBoard);
            placed = true;
            break;
          }
        }
        if (placed) break;
      }
      setCombatAlert('🎲 NÉ ĐÒN THÀNH CÔNG: Xúc xắc mặt chẵn, quân cờ dịch chuyển sang ô bên cạnh!');
    } else {
      setCombatAlert('💥 NÉ ĐÒN THẤT BẠI: Xúc xắc mặt lẻ, không có phép màu nào cả!');
      const newBoard = board.map((r) => [...r]);
      newBoard[capturedPos.row][capturedPos.col] = { ...killerPiece, hasMoved: true };
      setBoard(newBoard);
      setCapturedPieces((prev) => ({
        ...prev,
        [currentTurn]: [...prev[currentTurn], piece],
      }));
    }

    if (gameMode === 'online') {
      networkManager.sendMessage({ type: 'DODGE_RESULT', isEven, rolledNumber: isEven ? 4 : 3 });
    }

    setDodgeState(null);
    const enemyColor: PieceColor = currentTurn === 'w' ? 'b' : 'w';
    setCurrentTurn(enemyColor);
    checkTurnPhase(enemyColor, playerStates);
  };

  // ==========================================
  // VÒNG LẶP SUY NGHĨ CỦA BOT MAYHEM (AI LOOP)
  // ==========================================
  useEffect(() => {
    if (gameMode !== 'ai' || winner) return;

    const isBotTurn = currentTurn !== aiPlayerColor;
    if (!isBotTurn) return;

    // 1. Giai đoạn chọn nâng cấp của Bot
    if (gamePhase === 'UPGRADE_CHOOSE_PIECE') {
      setIsBotThinking(true);
      const timer = setTimeout(() => {
        const botState = playerStates[currentTurn];
        const unchosenType = (['p', 'n', 'b', 'r', 'q', 'k'] as PieceType[]).find(
          (t) => botState.chosenAugments[t] === null
        );

        if (unchosenType) {
          const tier = matchSeedTiers[unchosenType];
          const cards = drawFourAugments(unchosenType, tier, botState.exhaustedAugmentIds);
          if (cards.length > 0) {
            const chosenAug = botChooseAugment(botState, matchSeedTiers, cards, unchosenType);
            setPlayerStates((prev) => ({
              ...prev,
              [currentTurn]: {
                ...prev[currentTurn],
                chosenAugments: {
                  ...prev[currentTurn].chosenAugments,
                  [unchosenType]: chosenAug,
                },
                exhaustedAugmentIds: [
                  ...prev[currentTurn].exhaustedAugmentIds,
                  ...cards.map((c) => c.id),
                ],
              },
            }));
            setCombatAlert(`🤖 Bot Mayhem đã chọn lõi [${chosenAug.name}] cho ${unchosenType.toUpperCase()}!`);
          }
        }
        setGamePhase('PLAYING');
        setIsBotThinking(false);
      }, 700);

      return () => clearTimeout(timer);
    }

    // 2. Giai đoạn đi cờ của Bot
    if (gamePhase === 'PLAYING') {
      setIsBotThinking(true);
      const timer = setTimeout(() => {
        const bestMove = findBestMoveForBot(board, currentTurn, playerStates, aiDifficulty);
        if (bestMove) {
          processMove(bestMove);
        }
        setIsBotThinking(false);
      }, 800);

      return () => clearTimeout(timer);
    }
  }, [gameMode, currentTurn, gamePhase, aiPlayerColor, board, winner, playerStates, matchSeedTiers, aiDifficulty]);

  // ==========================================
  // XỬ LÝ ONLINE MULTIPLAYER (P2P NETWORK SYNC)
  // ==========================================
  useEffect(() => {
    networkManager.onMessageCallback = (msg: NetworkMessage) => {
      switch (msg.type) {
        case 'INIT_SYNC':
          setMatchSeedTiers(msg.matchSeedTiers);
          break;
        case 'UPGRADE_CHOSEN':
          setPlayerStates((prev) => {
            const enemyColor = onlineRoom?.myColor === 'w' ? 'b' : 'w';
            return {
              ...prev,
              [enemyColor]: {
                ...prev[enemyColor],
                chosenAugments: {
                  ...prev[enemyColor].chosenAugments,
                  [msg.pieceType]: msg.augment,
                },
                exhaustedAugmentIds: [
                  ...prev[enemyColor].exhaustedAugmentIds,
                  msg.augment.id,
                  ...msg.exhaustedIds,
                ],
              },
            };
          });
          setCombatAlert(`Đối thủ đã chọn lõi [${msg.augment.name}]!`);
          break;
        case 'MOVE':
          processMove(msg.move);
          break;
        case 'PROMOTION': {
          const { pos, newType } = msg;
          setBoard((prev) => {
            const nb = prev.map((r) => [...r]);
            const targetPiece = nb[pos.row][pos.col];
            if (targetPiece) {
              nb[pos.row][pos.col] = {
                ...targetPiece,
                type: newType,
                promoted: true,
              };
            }
            return nb;
          });
          break;
        }
        case 'DODGE_RESULT':
          handleDiceRollResult(msg.isEven);
          break;
        case 'SUBSTITUTE_ACTION': {
          const targetCol: PieceColor = onlineRoom?.myColor === 'w' ? 'b' : 'w';
          if (msg.actionType === 'spawn') {
            handleSubstituteSpawnPawn(targetCol);
          } else {
            handleSubstituteSwapWithPawn(targetCol);
          }
          break;
        }
        case 'RELOCATE_KING':
          const target = msg.targetPos;
          const kColor: PieceColor = onlineRoom?.myColor === 'w' ? 'b' : 'w';
          const kPos = findKing(board, kColor);
          if (kPos) {
            const kPiece = board[kPos.row][kPos.col]!;
            const nb = board.map((r) => [...r]);
            nb[kPos.row][kPos.col] = null;
            nb[target.row][target.col] = { ...kPiece, isOmniKing: true };
            setBoard(nb);
          }
          break;
        case 'RESTART_GAME':
          handleNewGame();
          break;
      }
    };
  }, [onlineRoom, board]);

  // Tự động nhận diện nếu có ?room= trong URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      setShowModeSelectModal(true);
    }
  }, []);

  // Chuyển sang chế độ Local 2 người
  const handleSelectLocalMode = () => {
    setGameMode('local');
    setOnlineRoom(null);
    networkManager.cleanup();
    setShowModeSelectModal(false);
    handleNewGame();
  };

  // Chuyển sang chế độ Chơi với máy
  const handleSelectAIMode = (playerColor: PieceColor, difficulty: AIDifficulty) => {
    setGameMode('ai');
    setAiPlayerColor(playerColor);
    setAiDifficulty(difficulty);
    setOnlineRoom(null);
    networkManager.cleanup();
    setShowModeSelectModal(false);
    handleNewGame();
  };

  // Chuyển sang chế độ Online Room
  const handleSelectOnlineMode = (roomId: string, isHost: boolean) => {
    const myColor: PieceColor = isHost ? 'w' : 'b';
    setGameMode('online');
    setOnlineRoom({
      roomId,
      isHost,
      myColor,
      isConnected: true,
      opponentConnected: true,
    });
    setShowModeSelectModal(false);

    if (isHost) {
      networkManager.sendMessage({
        type: 'INIT_SYNC',
        matchSeedTiers,
        hostColor: 'w',
      });
    }
    handleNewGame(matchSeedTiers);
  };

  const currentPlayer = playerStates[currentTurn];
  const chosenCount = getChosenCount(currentTurn);

  const inspectedPiece = inspectedPos ? board[inspectedPos.row][inspectedPos.col] : null;
  const inspectedAugment = inspectedPiece
    ? playerStates[inspectedPiece.color].chosenAugments[inspectedPiece.type]
    : null;
  const inspectedTier = inspectedPiece ? matchSeedTiers[inspectedPiece.type] : null;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-amber-500 selection:text-black">
      <HeaderNav
        boardTheme={boardTheme}
        pieceTheme={pieceTheme}
        gameMode={gameMode}
        onlineRoomId={onlineRoom?.roomId}
        soundEnabled={soundEnabled}
        onSetBoardTheme={setBoardTheme}
        onSetPieceTheme={setPieceTheme}
        onOpenModeSelect={() => setShowModeSelectModal(true)}
        onToggleSound={() => {
          sounds.enabled = !soundEnabled;
          setSoundEnabled(!soundEnabled);
        }}
        onNewGame={() => handleNewGame()}
        onOpenRules={() => setShowRules(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 flex flex-col items-center justify-start gap-3">
        {/* Thông báo sự kiện chiến đấu */}
        {combatAlert && (
          <div className="w-full bg-gradient-to-r from-red-950 via-zinc-900 to-red-950 border border-red-500/60 rounded-xl p-3 flex items-center justify-between text-xs sm:text-sm font-bold text-amber-300 shadow-lg animate-in slide-in-from-top-2">
            <span>{combatAlert}</span>
            <button
              onClick={() => setCombatAlert(null)}
              className="text-zinc-400 hover:text-white px-2 py-0.5 rounded text-xs bg-zinc-800"
            >
              Đóng
            </button>
          </div>
        )}

        {/* Thông báo Bot đang suy nghĩ */}
        {isBotThinking && (
          <div className="w-full bg-cyan-950/60 border border-cyan-500/40 rounded-xl p-2.5 flex items-center justify-center gap-2 text-xs font-bold text-cyan-300 shadow-md animate-pulse">
            <Bot className="w-4 h-4 animate-spin" />
            <span>MÁY (BOT MAYHEM) ĐANG TÍNH TOÁN NƯỚC ĐI TỐI ƯU...</span>
          </div>
        )}

        {/* Thanh chọn lõi nâng cấp */}
        <PieceSelectionBar
          playerState={currentPlayer}
          matchSeedTiers={matchSeedTiers}
          pieceTheme={pieceTheme}
          isCurrentPlayerTurn={gamePhase === 'UPGRADE_CHOOSE_PIECE' && (!isBotThinking)}
          onOpenUpgradeForPiece={handleOpenUpgradeForPiece}
        />

        {/* Banner hướng dẫn chọn nâng cấp */}
        {gamePhase === 'UPGRADE_CHOOSE_PIECE' && !winner && (!isBotThinking) && (
          <div className="w-full bg-gradient-to-r from-amber-950/60 via-zinc-900 to-amber-950/60 border border-amber-500/50 rounded-xl p-3 flex items-center justify-between shadow-lg animate-pulse">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400 flex-shrink-0" />
              <span className="text-xs sm:text-sm font-bold text-amber-300">
                Giai đoạn Đầu Lượt: Hãy chọn 1 quân cờ ở trên để mở 4 Lõi Nâng Cấp ({chosenCount}/6 quân đã có lõi).
              </span>
            </div>
            <button
              onClick={() => {
                const firstAvailable = (['p', 'n', 'b', 'r', 'q', 'k'] as PieceType[]).find(
                  (t) => currentPlayer.chosenAugments[t] === null
                );
                if (firstAvailable) handleOpenUpgradeForPiece(firstAvailable);
              }}
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-amber-950 text-xs font-black flex items-center gap-1 transition-all"
            >
              <span>Chọn nhanh</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Bàn Cờ và Bảng Trạng Thái */}
        <div className="w-full flex flex-col lg:flex-row items-center lg:items-start justify-center gap-6 mt-1">
          <div className="flex flex-col items-center">
            <ChessBoard
              board={board}
              selectedPos={selectedPos}
              inspectedPos={inspectedPos}
              validMoves={validMoves}
              lastMove={lastMove}
              kingInCheckColor={kingInCheckColor}
              boardTheme={boardTheme}
              pieceTheme={pieceTheme}
              playerStates={playerStates}
              onSquareClick={handleSquareClick}
              isFlipped={gameMode === 'online' && onlineRoom ? onlineRoom.myColor === 'b' : gameMode === 'ai' ? aiPlayerColor === 'b' : false}
            />
            <div className="text-[11px] text-zinc-500 mt-2 italic text-center">
              💡 Nhấn chuột vào bất kỳ quân cờ nào để xem lõi nâng cấp • Góc nhìn cố định không xoay bàn cờ khi đổi lượt.
            </div>
          </div>

          <div className="w-full lg:w-96 flex-shrink-0 flex flex-col gap-3">
            {/* Thẻ xem chi tiết nâng cấp của quân cờ được nhấn chuột */}
            {inspectedPiece && inspectedTier ? (
              <PieceAugmentCard
                piece={inspectedPiece}
                augment={inspectedAugment}
                tier={inspectedTier}
                pieceTheme={pieceTheme}
                playerName={playerStates[inspectedPiece.color].name}
                onClose={() => setInspectedPos(null)}
              />
            ) : (
              <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800/80 text-zinc-400 text-xs flex items-center gap-2">
                <Eye className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                <span>
                  <b>Mẹo chiến thuật:</b> Nhấn chuột vào bất kỳ quân cờ nào trên bàn cờ để xem lõi nâng cấp của quân đó (kể cả quân của đối thủ)!
                </span>
              </div>
            )}

            <GameStatusPanel
              currentTurn={currentTurn}
              playerStates={playerStates}
              kingInCheckColor={kingInCheckColor}
              winner={winner}
              capturedPieces={capturedPieces}
              moveHistory={moveHistory}
              pieceTheme={pieceTheme}
            />
          </div>
        </div>
      </main>

      {/* Modal Chọn Chế Độ Chơi */}
      <ModeSelectModal
        isOpen={showModeSelectModal}
        currentMode={gameMode}
        onSelectLocal={handleSelectLocalMode}
        onSelectAI={handleSelectAIMode}
        onSelectOnline={handleSelectOnlineMode}
        onClose={() => setShowModeSelectModal(false)}
      />

      {/* Modal 4 Thẻ Lõi Nâng Cấp */}
      {activeUpgradePiece && (
        <UpgradeModal
          isOpen={gamePhase === 'UPGRADE_ROLL_CARDS'}
          activeColor={currentTurn}
          playerName={currentPlayer.name}
          pieceType={activeUpgradePiece}
          tier={matchSeedTiers[activeUpgradePiece]}
          initialCards={upgradeCards}
          onSelectAugment={handleSelectAugment}
          onRerollCard={handleRerollCard}
        />
      )}

      {/* Modal Né Xúc Xắc */}
      {dodgeState && (
        <DodgeDiceModal
          isOpen={dodgeState.isOpen}
          pieceName={dodgeState.piece.type.toUpperCase()}
          onDiceRollResult={handleDiceRollResult}
        />
      )}

      {/* Modal Vua Tối Thượng (Play Time Is Over) */}
      <RelocateKingModal
        isOpen={showRelocateKing}
        playerName={playerStates[currentTurn].name}
      />

      {/* Modal Vòng Tay Thế Thân */}
      <SubstituteModal
        isOpen={showSubstituteModal}
        usesLeft={substituteTargetColor ? playerStates[substituteTargetColor].substituteUsesLeft ?? 5 : 5}
        onSpawnPawn={() => substituteTargetColor && handleSubstituteSpawnPawn(substituteTargetColor)}
        onSwapWithPawn={() => substituteTargetColor && handleSubstituteSwapWithPawn(substituteTargetColor)}
        onClose={handleCloseSubstituteModal}
      />

      {/* Modal Phong Cấp Tốt */}
      {pendingPromotion && (
        <PromotionModal
          isOpen={true}
          color={pendingPromotion.color}
          pieceTheme={pieceTheme}
          hasQueenAlready={checkHasQueenAlready(pendingPromotion.color)}
          hasMirrorDeception={playerStates[pendingPromotion.color].chosenAugments.q?.id === 'q_3_mirror_deception'}
          onSelectPromotion={handleSelectPromotion}
        />
      )}

      {/* Modal Hướng Dẫn Luật Chơi */}
      <RulesModal isOpen={showRules} onClose={() => setShowRules(false)} />
    </div>
  );
}
export default App;
