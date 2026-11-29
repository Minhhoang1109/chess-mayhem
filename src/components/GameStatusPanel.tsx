import React from 'react';
import { PieceColor, PlayerState, Piece, PieceTheme } from '../types/chess';
import { PieceSvg } from './PieceSvg';
import { AlertTriangle, Trophy, Swords, History } from 'lucide-react';

interface GameStatusPanelProps {
  currentTurn: PieceColor;
  playerStates: Record<PieceColor, PlayerState>;
  kingInCheckColor: PieceColor | null;
  winner: PieceColor | 'draw' | null;
  capturedPieces: { w: Piece[]; b: Piece[] };
  moveHistory: string[];
  pieceTheme: PieceTheme;
}

export const GameStatusPanel: React.FC<GameStatusPanelProps> = ({
  currentTurn,
  playerStates,
  kingInCheckColor,
  winner,
  capturedPieces,
  moveHistory,
  pieceTheme,
}) => {
  const isWhiteTurn = currentTurn === 'w';

  return (
    <div className="w-full flex flex-col gap-3 bg-zinc-900/90 border border-zinc-800 rounded-xl p-4 shadow-xl backdrop-blur-sm">
      {/* Thông tin Lượt Hiện Tại */}
      <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-950 border border-zinc-800">
        <div className="flex items-center gap-3">
          <div
            className={`w-4 h-4 rounded-full ring-4 ${
              isWhiteTurn
                ? 'bg-red-500 ring-red-500/30 shadow-[0_0_12px_rgba(239,68,68,0.8)]'
                : 'bg-zinc-100 ring-zinc-100/30 shadow-[0_0_12px_rgba(255,255,255,0.8)]'
            }`}
          />
          <div>
            <div className="text-[11px] text-zinc-400 font-bold uppercase tracking-wider">
              Lượt Đi Hiện Tại
            </div>
            <div className="text-sm font-black text-white">
              {playerStates[currentTurn].name} ({isWhiteTurn ? 'Quân Trắng / Đỏ' : 'Quân Đen'})
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-800 text-zinc-300 text-xs font-semibold border border-zinc-700">
          <Swords className="w-3.5 h-3.5 text-amber-400" />
          <span>Lượt #{Math.floor(moveHistory.length / 2) + 1}</span>
        </div>
      </div>

      {/* Cảnh Báo Chiếu Tướng (Check) */}
      {kingInCheckColor && !winner && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-red-950/80 border border-red-500/80 text-red-200 text-xs font-bold animate-pulse">
          <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
          <span>
            VUA CỦA {playerStates[kingInCheckColor].name.toUpperCase()} ĐANG BỊ CHIẾU TƯỚNG!
          </span>
        </div>
      )}

      {/* Banner Chiến Thắng (Winner) */}
      {winner && (
        <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-gradient-to-r from-amber-900/80 via-yellow-900/80 to-amber-900/80 border-2 border-yellow-400 text-center shadow-xl animate-in zoom-in-95">
          <Trophy className="w-8 h-8 text-yellow-300 mb-1 animate-bounce" />
          <div className="text-lg font-black text-yellow-300">
            {winner === 'draw' ? 'HÒA CỜ!' : `CHIẾN THẮNG THUỘC VỀ ${playerStates[winner].name.toUpperCase()}!`}
          </div>
          <div className="text-xs text-yellow-100/80 font-medium mt-1">
            {winner === 'draw'
              ? 'Thế cờ bế tắc không còn nước đi hợp lệ.'
              : 'Chiếu bí thành công đối thủ bằng chiến thuật Mayhem!'}
          </div>
        </div>
      )}

      {/* Quân Cờ Đã Bị Bắt (Captured Pieces) */}
      <div className="space-y-2">
        <div className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
          Quân Đã Tiêu Diệt
        </div>

        {/* Trắng đã ăn của Đen */}
        <div className="flex items-center gap-2 p-2 rounded-lg bg-zinc-950/60 border border-zinc-800/80 min-h-[38px]">
          <span className="text-[10px] font-bold text-red-400 w-12 flex-shrink-0">
            Trắng ăn:
          </span>
          <div className="flex flex-wrap gap-1 flex-1">
            {capturedPieces.w.map((p, i) => (
              <div key={i} className="w-5 h-5 opacity-90 hover:scale-125 transition-transform">
                <PieceSvg piece={p} theme={pieceTheme} />
              </div>
            ))}
            {capturedPieces.w.length === 0 && (
              <span className="text-[10px] text-zinc-600 italic">Chưa có</span>
            )}
          </div>
        </div>

        {/* Đen đã ăn của Trắng */}
        <div className="flex items-center gap-2 p-2 rounded-lg bg-zinc-950/60 border border-zinc-800/80 min-h-[38px]">
          <span className="text-[10px] font-bold text-zinc-400 w-12 flex-shrink-0">
            Đen ăn:
          </span>
          <div className="flex flex-wrap gap-1 flex-1">
            {capturedPieces.b.map((p, i) => (
              <div key={i} className="w-5 h-5 opacity-90 hover:scale-125 transition-transform">
                <PieceSvg piece={p} theme={pieceTheme} />
              </div>
            ))}
            {capturedPieces.b.length === 0 && (
              <span className="text-[10px] text-zinc-600 italic">Chưa có</span>
            )}
          </div>
        </div>
      </div>

      {/* Lịch Sử Nước Đi (Move History) */}
      <div className="space-y-1.5 flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
          <span className="flex items-center gap-1">
            <History className="w-3.5 h-3.5 text-zinc-400" /> Lịch Sử Nước Đi
          </span>
          <span>{moveHistory.length} nước</span>
        </div>

        <div className="h-28 overflow-y-auto bg-zinc-950 p-2 rounded-lg border border-zinc-800/80 text-xs font-mono space-y-1">
          {moveHistory.length === 0 ? (
            <div className="text-zinc-600 italic text-center py-4 text-[11px]">
              Chưa có nước đi nào. Hãy chọn lõi nâng cấp và đi nước đầu tiên!
            </div>
          ) : (
            Array.from({ length: Math.ceil(moveHistory.length / 2) }).map((_, pairIdx) => {
              const whiteMove = moveHistory[pairIdx * 2];
              const blackMove = moveHistory[pairIdx * 2 + 1];

              return (
                <div key={pairIdx} className="grid grid-cols-6 gap-2 text-zinc-300 py-0.5 border-b border-zinc-900/60">
                  <span className="col-span-1 text-zinc-600 font-bold">{pairIdx + 1}.</span>
                  <span className="col-span-2 text-red-400 font-semibold">{whiteMove}</span>
                  <span className="col-span-3 text-zinc-400">{blackMove || ''}</span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
