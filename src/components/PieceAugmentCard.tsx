import React from 'react';
import type { Piece, Augment, Tier, PieceTheme } from '../types/chess';
import { PIECE_NAMES } from '../data/augments';
import { PieceSvg } from './PieceSvg';
import { Shield, Sparkles, Flame, Zap, Eye, X, Info } from 'lucide-react';

interface PieceAugmentCardProps {
  piece: Piece;
  augment: Augment | null;
  tier: Tier;
  pieceTheme: PieceTheme;
  playerName: string;
  onClose?: () => void;
}

export const PieceAugmentCard: React.FC<PieceAugmentCardProps> = ({
  piece,
  augment,
  tier,
  pieceTheme,
  playerName,
  onClose,
}) => {
  const isWhite = piece.color === 'w';

  const getTierBadge = () => {
    switch (tier) {
      case 3:
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-gradient-to-r from-amber-500 to-yellow-400 text-amber-950 flex items-center gap-1 shadow-md">
            <Flame className="w-3 h-3 fill-amber-950" />
            ★★★ BẬC 3 SAO (TỐI THƯỢNG)
          </span>
        );
      case 2:
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-gradient-to-r from-cyan-500 to-teal-400 text-cyan-950 flex items-center gap-1 shadow-md">
            <Sparkles className="w-3 h-3" />
            ★★ BẬC 2 SAO (ĐỘT BIẾN)
          </span>
        );
      case 1:
      default:
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-zinc-700 text-zinc-100 flex items-center gap-1">
            <Shield className="w-3 h-3" />
            ★ BẬC 1 SAO (CHIẾN THUẬT)
          </span>
        );
    }
  };

  return (
    <div className="w-full bg-zinc-900 border-2 border-zinc-700 rounded-xl p-3.5 shadow-xl animate-in fade-in slide-in-from-bottom-2 duration-150">
      {/* Header card: Quân cờ & Phe */}
      <div className="flex items-center justify-between gap-2 border-b border-zinc-800 pb-2.5 mb-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-zinc-800 p-1 flex-shrink-0 border border-zinc-700">
            <PieceSvg
              piece={piece}
              theme={pieceTheme}
              tier={tier}
              hasAugment={Boolean(augment)}
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black text-white">
                {PIECE_NAMES[piece.type]}
              </span>
              <span
                className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                  isWhite ? 'bg-red-950 text-red-300 border border-red-800' : 'bg-zinc-800 text-zinc-300 border border-zinc-700'
                }`}
              >
                {playerName} ({isWhite ? 'Trắng' : 'Đen'})
              </span>
            </div>
            <div className="mt-0.5">{getTierBadge()}</div>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-white p-1 rounded hover:bg-zinc-800 transition-colors"
            title="Đóng bảng xem nâng cấp"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Nội dung nâng cấp */}
      {augment ? (
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-sm font-black text-amber-400 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 fill-amber-400" />
                <span>{augment.name}</span>
              </div>
              <div className="text-xs font-semibold text-emerald-400 mt-0.5">
                {augment.shortDesc}
              </div>
            </div>
          </div>

          <p className="text-zinc-300 text-xs leading-relaxed bg-zinc-950/70 p-2 rounded-lg border border-zinc-800/80">
            {augment.description}
          </p>

          <div className="text-[11px] italic text-zinc-500">
            "{augment.flavor}"
          </div>

          {/* Các trạng thái buff / debuff hiện tại trên quân cờ này nếu có */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {piece.isOmniKing && (
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                👑 Vua Tối Thượng (Hậu + Mã + Xe + Tượng)
              </span>
            )}
            {piece.doppelgangerType && (
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40">
                👥 Doppelganger ({PIECE_NAMES[piece.doppelgangerType]})
              </span>
            )}
            {(piece.miredCount ?? 0) > 0 && (
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-stone-700/60 text-stone-300 border border-stone-600">
                🌫️ Sa Lầy (chỉ đi 1 ô trong {piece.miredCount} lần)
              </span>
            )}
            {(piece.stasisTurns ?? 0) > 0 && (
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-900/60 text-cyan-300 border border-cyan-700">
                ❄️ Ngưng Đọng ({piece.stasisTurns} lượt bất tử)
              </span>
            )}
            {(piece.shieldCount ?? 0) > 0 && (
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-900/60 text-blue-300 border border-blue-700">
                🛡️ Khiên Giáp (chặn 1 lần bị ăn)
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 p-2.5 rounded-lg bg-zinc-950/50 border border-zinc-800/80 text-zinc-400 text-xs">
          <Info className="w-4 h-4 text-zinc-500 flex-shrink-0" />
          <span>
            Quân này chưa được trang bị lõi nâng cấp. Loại quân này sẽ mở chọn thẻ nâng cấp bậc <b>{tier}★</b> khi đến lượt chọn!
          </span>
        </div>
      )}
    </div>
  );
};
