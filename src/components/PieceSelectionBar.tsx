import React from 'react';
import { PieceType, Tier, PlayerState, PieceTheme } from '../types/chess';
import { PIECE_NAMES } from '../data/augments';
import { Sparkles, Flame, CheckCircle, ChevronRight } from 'lucide-react';
import { PieceSvg } from './PieceSvg';

interface PieceSelectionBarProps {
  playerState: PlayerState;
  matchSeedTiers: Record<PieceType, Tier>;
  pieceTheme: PieceTheme;
  isCurrentPlayerTurn: boolean;
  onOpenUpgradeForPiece: (pieceType: PieceType) => void;
}

const PIECE_TYPES_ORDER: PieceType[] = ['p', 'n', 'b', 'r', 'q', 'k'];

export const PieceSelectionBar: React.FC<PieceSelectionBarProps> = ({
  playerState,
  matchSeedTiers,
  pieceTheme,
  isCurrentPlayerTurn,
  onOpenUpgradeForPiece,
}) => {
  const chosenCount = PIECE_TYPES_ORDER.filter((t) => playerState.chosenAugments[t] !== null).length;
  const allChosen = chosenCount === 6;

  return (
    <div className="w-full bg-zinc-900/90 border border-zinc-800 rounded-xl p-3 sm:p-4 shadow-lg backdrop-blur-sm">
      {/* Header trạng thái nâng cấp */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs sm:text-sm font-bold text-zinc-300">
            Lõi nâng cấp của {playerState.name}:
          </span>
          <span className="px-2 py-0.5 rounded-full text-xs font-black bg-zinc-800 text-amber-400 border border-zinc-700">
            {chosenCount}/6 Đã chọn
          </span>
        </div>

        {allChosen ? (
          <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5" /> Đã hoàn thành trang bị toàn quân!
          </span>
        ) : isCurrentPlayerTurn ? (
          <span className="text-xs text-amber-400 font-semibold animate-pulse flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Hãy chọn 1 loại quân chưa có lõi trước khi đi cờ
          </span>
        ) : null}
      </div>

      {/* Grid 6 loại quân cờ */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {PIECE_TYPES_ORDER.map((type) => {
          const tier = matchSeedTiers[type];
          const chosenAug = playerState.chosenAugments[type];
          const hasAugment = chosenAug !== null;

          const dummyPiece = {
            id: `bar_${playerState.color}_${type}`,
            type,
            color: playerState.color,
          };

          return (
            <div
              key={type}
              onClick={() => {
                if (!hasAugment && isCurrentPlayerTurn) {
                  onOpenUpgradeForPiece(type);
                }
              }}
              className={`relative flex flex-col p-2.5 rounded-lg border transition-all ${
                hasAugment
                  ? 'bg-zinc-800/50 border-zinc-700/60'
                  : isCurrentPlayerTurn
                  ? 'bg-amber-950/20 hover:bg-amber-900/30 border-amber-500/50 hover:border-amber-400 cursor-pointer shadow-md shadow-amber-500/10'
                  : 'bg-zinc-900/40 border-zinc-800 opacity-60'
              }`}
            >
              {/* Huy hiệu Bậc sao */}
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-bold text-zinc-400">
                  {PIECE_NAMES[type].split(' ')[0]}
                </span>
                <span
                  className={`text-[10px] font-black px-1.5 py-0.2 rounded-full ${
                    tier === 3
                      ? 'bg-amber-400 text-amber-950'
                      : tier === 2
                      ? 'bg-cyan-400 text-cyan-950'
                      : 'bg-zinc-700 text-zinc-200'
                  }`}
                >
                  {tier === 3 ? '★★★' : tier === 2 ? '★★' : '★'}
                </span>
              </div>

              {/* Hình quân cờ & Trạng thái */}
              <div className="flex items-center gap-2 my-1">
                <div className="w-9 h-9 flex-shrink-0">
                  <PieceSvg
                    piece={dummyPiece}
                    theme={pieceTheme}
                    tier={tier}
                    hasAugment={hasAugment}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  {hasAugment ? (
                    <div title={chosenAug?.description}>
                      <div className="text-[11px] font-black text-white truncate">
                        {chosenAug?.name}
                      </div>
                      <div className="text-[10px] text-emerald-400 truncate">
                        {chosenAug?.shortDesc}
                      </div>
                    </div>
                  ) : isCurrentPlayerTurn ? (
                    <div className="flex items-center gap-1 text-[11px] font-bold text-amber-400">
                      <span>Chọn lõi</span>
                      <ChevronRight className="w-3 h-3" />
                    </div>
                  ) : (
                    <div className="text-[10px] text-zinc-500 italic">Chưa chọn</div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
