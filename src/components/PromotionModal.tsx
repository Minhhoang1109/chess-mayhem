import React from 'react';
import type { PieceColor, PieceType, PieceTheme } from '../types/chess';
import { PieceSvg } from './PieceSvg';
import { Crown, Castle, Shield, Zap } from 'lucide-react';
import { sounds } from '../engine/audio';

interface PromotionModalProps {
  isOpen: boolean;
  color: PieceColor;
  pieceTheme: PieceTheme;
  hasQueenAlready?: boolean;
  hasMirrorDeception?: boolean;
  onSelectPromotion: (pieceType: PieceType) => void;
}

export const PromotionModal: React.FC<PromotionModalProps> = ({
  isOpen,
  color,
  pieceTheme,
  hasQueenAlready = false,
  hasMirrorDeception = false,
  onSelectPromotion,
}) => {
  if (!isOpen) return null;

  const cannotPromoteQueen = hasMirrorDeception && hasQueenAlready;

  const choices: { type: PieceType; name: string; icon: any; disabled?: boolean; reason?: string }[] = [
    {
      type: 'q',
      name: 'HẬU (QUEEN)',
      icon: Crown,
      disabled: cannotPromoteQueen,
      reason: cannotPromoteQueen ? 'Lõi Gương Lừa Gạt: Đã có 1 Hậu trên bàn cờ!' : undefined,
    },
    {
      type: 'r',
      name: 'XE (ROOK)',
      icon: Castle,
    },
    {
      type: 'b',
      name: 'TƯỢNG (BISHOP)',
      icon: Shield,
    },
    {
      type: 'n',
      name: 'MÃ (KNIGHT)',
      icon: Zap,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-zinc-900 border-2 border-amber-500 rounded-2xl p-6 sm:p-8 shadow-2xl text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-zinc-950 flex items-center justify-center shadow-lg shadow-amber-500/30">
          <Crown className="w-8 h-8 fill-zinc-950 animate-bounce" />
        </div>

        <div>
          <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500">
            PHONG CẤP QUÂN TỐT!
          </h2>
          <p className="text-xs sm:text-sm text-zinc-300 mt-1">
            Quân Tốt đã vượt qua tiền tuyến vĩ đại. Hãy chọn quân cờ để phong cấp:
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2">
          {choices.map((choice) => {
            const dummyPiece = {
              id: `promo_${color}_${choice.type}`,
              type: choice.type,
              color,
            };

            return (
              <button
                key={choice.type}
                disabled={choice.disabled}
                onClick={() => {
                  sounds.playTier3Fanfare();
                  onSelectPromotion(choice.type);
                }}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all group ${
                  choice.disabled
                    ? 'bg-zinc-900 border-zinc-800 opacity-40 cursor-not-allowed'
                    : 'bg-zinc-800/80 hover:bg-zinc-700 border-zinc-700 hover:border-amber-400 hover:scale-[1.03] active:scale-95 shadow-lg'
                }`}
              >
                <div className="w-14 h-14 mb-2 group-hover:scale-110 transition-transform">
                  <PieceSvg piece={dummyPiece} theme={pieceTheme} />
                </div>
                <div className="text-xs font-black text-white group-hover:text-amber-300">
                  {choice.name}
                </div>
                {choice.reason && (
                  <div className="text-[10px] text-red-400 mt-1 font-semibold">
                    {choice.reason}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
