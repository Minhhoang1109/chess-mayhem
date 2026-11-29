import React from 'react';
import { BoardState, Position, Move, PieceColor, BoardTheme, PieceTheme, PlayerState } from '../types/chess';
import { PieceSvg } from './PieceSvg';

interface ChessBoardProps {
  board: BoardState;
  selectedPos: Position | null;
  inspectedPos?: Position | null;
  validMoves: Move[];
  lastMove: Move | null;
  kingInCheckColor: PieceColor | null;
  boardTheme: BoardTheme;
  pieceTheme: PieceTheme;
  playerStates: Record<PieceColor, PlayerState>;
  onSquareClick: (row: number, col: number) => void;
  isFlipped?: boolean; // Lật bàn cờ khi chuyển lượt hoặc cố định
}

export const ChessBoard: React.FC<ChessBoardProps> = ({
  board,
  selectedPos,
  inspectedPos,
  validMoves,
  lastMove,
  kingInCheckColor,
  boardTheme,
  pieceTheme,
  playerStates,
  onSquareClick,
  isFlipped = false,
}) => {
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];

  // Cấu hình màu ô bàn cờ theo theme
  const getSquareColorClass = (row: number, col: number) => {
    const isLight = (row + col) % 2 === 0;

    switch (boardTheme) {
      case 'green':
        // Phong cách chuẩn bàn cờ 1.webp
        return isLight ? 'bg-[#eeeed2] text-[#769656]' : 'bg-[#769656] text-[#eeeed2]';
      case 'dark':
        // Phong cách bàn cờ 2.jpg
        return isLight ? 'bg-[#f4ebd0] text-[#1e2022]' : 'bg-[#2b2d42] text-[#f4ebd0]';
      case 'wood':
        // Phong cách gỗ bàn cờ 3.jpg
        return isLight ? 'bg-[#f0d9b5] text-[#b58863]' : 'bg-[#b58863] text-[#f0d9b5]';
      default:
        return isLight ? 'bg-[#eeeed2]' : 'bg-[#769656]';
    }
  };

  const rows = isFlipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const cols = isFlipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

  return (
    <div className="relative inline-block p-4 rounded-xl shadow-2xl bg-gradient-to-b from-zinc-800 to-zinc-950 border border-zinc-700/60 select-none">
      {/* Khung viền bàn cờ có toạ độ */}
      <div className="grid grid-cols-8 grid-rows-8 w-[340px] h-[340px] sm:w-[480px] sm:h-[480px] md:w-[560px] md:h-[560px] rounded-lg overflow-hidden border-2 border-zinc-900 shadow-inner">
        {rows.map((r) =>
          cols.map((c) => {
            const piece = board[r][c];
            const isSelected = selectedPos?.row === r && selectedPos?.col === c;
            const isInspected = inspectedPos?.row === r && inspectedPos?.col === c;
            const validMoveTarget = validMoves.find((m) => m.to.row === r && m.to.col === c);
            const isLastMoveSquare =
              (lastMove?.from.row === r && lastMove?.from.col === c) ||
              (lastMove?.to.row === r && lastMove?.to.col === c);
            const isKingInCheckSquare =
              piece?.type === 'k' && piece?.color === kingInCheckColor;

            const player = piece ? playerStates[piece.color as PieceColor] : null;
            const pieceAugment = piece ? player?.chosenAugments[piece.type] : null;

            return (
              <div
                key={`${r}-${c}`}
                onClick={() => onSquareClick(r, c)}
                className={`relative flex items-center justify-center cursor-pointer transition-colors duration-100 ${getSquareColorClass(
                  r,
                  c
                )} ${isSelected ? '!bg-amber-300/80 ring-4 ring-amber-400 inset-0 z-10' : ''} ${
                  isInspected && !isSelected ? 'ring-2 ring-cyan-400 inset-0 z-10' : ''
                } ${
                  isLastMoveSquare && !isSelected ? '!bg-yellow-200/50' : ''
                } ${isKingInCheckSquare ? '!bg-red-500/80 animate-pulse' : ''}`}
              >
                {/* Toạ độ hàng (Rank) ở cột đầu tiên */}
                {c === (isFlipped ? 7 : 0) && (
                  <span className="absolute top-0.5 left-1 text-[10px] sm:text-xs font-bold opacity-70 pointer-events-none">
                    {ranks[r]}
                  </span>
                )}
                {/* Toạ độ cột (File) ở hàng cuối cùng */}
                {r === (isFlipped ? 0 : 7) && (
                  <span className="absolute bottom-0.5 right-1 text-[10px] sm:text-xs font-bold opacity-70 pointer-events-none">
                    {files[c]}
                  </span>
                )}

                {/* Điểm chỉ thị nước đi hợp lệ */}
                {validMoveTarget && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                    {piece ? (
                      // Nếu có quân (nước ăn quân): vòng tròn đỏ/cam bao quanh
                      <div className="w-full h-full rounded-full border-4 border-red-500/80 animate-pulse" />
                    ) : (
                      // Nếu ô trống: chấm tròn nhỏ
                      <div className="w-3.5 h-3.5 sm:w-5 sm:h-5 rounded-full bg-emerald-500/80 shadow-md ring-2 ring-emerald-300/60" />
                    )}
                  </div>
                )}

                {/* Quân Cờ */}
                {piece && (
                  <div className="w-[84%] h-[84%] z-10 hover:scale-105 active:scale-95 transition-transform duration-100">
                    <PieceSvg
                      piece={piece}
                      theme={pieceTheme}
                      tier={pieceAugment?.tier}
                      hasAugment={Boolean(pieceAugment)}
                    />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
