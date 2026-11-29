import React, { useState, useEffect } from 'react';
import { Augment, PieceType, Tier, PieceColor } from '../types/chess';
import { PIECE_NAMES } from '../data/augments';
import { RefreshCw, Sparkles, Shield, Flame, Check, Zap, Eye } from 'lucide-react';
import { sounds } from '../engine/audio';

interface UpgradeModalProps {
  isOpen: boolean;
  activeColor: PieceColor;
  playerName: string;
  pieceType: PieceType;
  tier: Tier;
  initialCards: Augment[];
  onSelectAugment: (augment: Augment, newlyExhaustedIds: string[]) => void;
  onRerollCard: (cardIndex: number) => { updatedCards: Augment[]; newlyExhaustedId: string };
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({
  isOpen,
  activeColor,
  playerName,
  pieceType,
  tier,
  initialCards,
  onSelectAugment,
  onRerollCard,
}) => {
  if (!isOpen) return null;

  const [cards, setCards] = useState<Augment[]>(initialCards);
  // Theo dõi các thẻ đã bị reroll (mỗi thẻ chỉ được đổi 1 lần)
  const [rerolledIndices, setRerolledIndices] = useState<boolean[]>([false, false, false, false]);
  // Danh sách các id đã bị reroll trong phiên này để bổ sung vào exhausted
  const [sessionExhaustedIds, setSessionExhaustedIds] = useState<string[]>([]);
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);

  // Tự động mở lại bảng đầy đủ khi có đợt rút mới
  useEffect(() => {
    setIsMinimized(false);
    setCards(initialCards);
    setRerolledIndices([false, false, false, false]);
    setSessionExhaustedIds([]);
  }, [initialCards, pieceType]);

  // Xử lý đổi lại 1 thẻ bài
  const handleReroll = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (rerolledIndices[idx]) return;

    sounds.playReroll();
    const result = onRerollCard(idx);
    setCards(result.updatedCards);
    
    const newRerolled = [...rerolledIndices];
    newRerolled[idx] = true;
    setRerolledIndices(newRerolled);

    setSessionExhaustedIds((prev) => [...prev, result.newlyExhaustedId]);
  };

  // Xác nhận chọn 1 thẻ
  const handleSelect = (selectedCard: Augment) => {
    if (tier === 3) {
      sounds.playTier3Fanfare();
    } else {
      sounds.playCardFlip();
    }

    // Các thẻ còn lại không được chọn cũng bị loại trừ để không xuất hiện lại
    const unchosenIds = cards.filter((c) => c.id !== selectedCard.id).map((c) => c.id);
    const allExhausted = [...sessionExhaustedIds, ...unchosenIds];

    onSelectAugment(selectedCard, allExhausted);
  };

  // Màu sắc theo Tier sao
  const getTierBadge = () => {
    switch (tier) {
      case 3:
        return (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 text-amber-950 font-black shadow-lg shadow-amber-500/20 ring-2 ring-amber-300">
            <Flame className="w-4 h-4 fill-amber-950" />
            <span>BẬC 3 SAO (TỐI THƯỢNG)</span>
          </div>
        );
      case 2:
        return (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-cyan-500 to-teal-400 text-cyan-950 font-black shadow-lg shadow-cyan-500/20 ring-2 ring-cyan-200">
            <Sparkles className="w-4 h-4" />
            <span>BẬC 2 SAO (ĐỘT BIẾN)</span>
          </div>
        );
      case 1:
      default:
        return (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-zinc-600 to-zinc-400 text-white font-black shadow ring-1 ring-zinc-300">
            <Shield className="w-4 h-4" />
            <span>BẬC 1 SAO (CHIẾN THUẬT)</span>
          </div>
        );
    }
  };

  const isWhite = activeColor === 'w';

  // Chế độ thu nhỏ (Tạm ẩn để xem thế trận bàn cờ)
  if (isMinimized) {
    return (
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-4 duration-200">
        <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-zinc-900/95 border-2 border-amber-500 text-white shadow-2xl backdrop-blur-md ring-4 ring-black/40">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center animate-pulse">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="text-left">
            <div className="text-xs font-black text-amber-300">
              ĐANG CHỌN LÕI CHO {PIECE_NAMES[pieceType].toUpperCase()} ({tier === 3 ? '★★★ 3 SAO' : tier === 2 ? '★★ 2 SAO' : '★ 1 SAO'})
            </div>
            <div className="text-[11px] text-zinc-400">
              Đang quan sát bàn cờ. Bấm nút để mở lại 4 lựa chọn nâng cấp!
            </div>
          </div>
          <button
            onClick={() => setIsMinimized(false)}
            className="ml-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-zinc-950 font-black text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/30 transition-all hover:scale-105 active:scale-95"
          >
            <Eye className="w-4 h-4" />
            <span>Mở lại bảng chọn</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl bg-zinc-900 border-2 border-zinc-700 rounded-2xl p-6 sm:p-8 shadow-2xl flex flex-col items-center">
        {/* Tiêu đề & Thông tin chọn */}
        <div className="w-full text-center space-y-2 mb-6">
          <div className="flex items-center justify-between w-full mb-1">
            <div className="w-32 hidden sm:block"></div>
            <div className="flex items-center justify-center gap-3">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                  isWhite ? 'bg-red-600 text-white' : 'bg-zinc-800 text-zinc-200 border border-zinc-600'
                }`}
              >
                Lượt của: {playerName} ({isWhite ? 'Quân Trắng / Đỏ' : 'Quân Đen'})
              </span>
              {getTierBadge()}
            </div>
            {/* Nút tạm ẩn để xem thế trận */}
            <button
              onClick={() => setIsMinimized(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white border border-zinc-700 hover:border-cyan-400 text-xs font-bold transition-all shadow-md group"
              title="Tạm ẩn bảng chọn nâng cấp để quan sát bàn cờ"
            >
              <Eye className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
              <span>Xem thế trận</span>
            </button>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-wide">
            CHỌN LÕI NÂNG CẤP CHO <span className="text-amber-400">{PIECE_NAMES[pieceType].toUpperCase()}</span>
          </h2>
          <p className="text-zinc-400 text-xs sm:text-sm max-w-xl mx-auto">
            Tất cả quân {PIECE_NAMES[pieceType]} của bạn sẽ nhận hiệu ứng này. Mỗi loại quân chỉ sở hữu 1 lõi duy nhất trong suốt trận đấu!
          </p>
        </div>

        {/* 4 Thẻ bài Lựa chọn */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full mb-4">
          {cards.map((card, idx) => {
            const isRerolled = rerolledIndices[idx];
            const isHovered = hoveredCardId === card.id;

            return (
              <div
                key={`${card.id}-${idx}`}
                onMouseEnter={() => setHoveredCardId(card.id)}
                onMouseLeave={() => setHoveredCardId(null)}
                onClick={() => handleSelect(card)}
                className={`group relative flex flex-col justify-between p-5 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:-translate-y-1.5 shadow-xl ${
                  tier === 3
                    ? 'bg-gradient-to-b from-amber-950/40 via-zinc-900 to-zinc-950 border-amber-500/60 hover:border-amber-400 hover:shadow-amber-500/20'
                    : tier === 2
                    ? 'bg-gradient-to-b from-cyan-950/40 via-zinc-900 to-zinc-950 border-cyan-500/60 hover:border-cyan-400 hover:shadow-cyan-500/20'
                    : 'bg-gradient-to-b from-zinc-800/50 via-zinc-900 to-zinc-950 border-zinc-600 hover:border-zinc-400'
                }`}
              >
                {/* Header Thẻ: Bậc sao + Nút Reroll */}
                <div className="flex items-center justify-between w-full mb-3">
                  <span
                    className={`text-xs font-black tracking-widest ${
                      tier === 3 ? 'text-amber-400' : tier === 2 ? 'text-cyan-400' : 'text-zinc-400'
                    }`}
                  >
                    {tier === 3 ? '★★★ 3 SAO' : tier === 2 ? '★★ 2 SAO' : '★ 1 SAO'}
                  </span>

                  {/* Nút Đổi lại (Reroll 1 lần) */}
                  <button
                    disabled={isRerolled}
                    onClick={(e) => handleReroll(idx, e)}
                    className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold transition-all ${
                      isRerolled
                        ? 'bg-zinc-800/80 text-zinc-500 cursor-not-allowed'
                        : 'bg-zinc-800 hover:bg-zinc-700 text-amber-300 hover:text-amber-200 border border-zinc-700'
                    }`}
                    title={isRerolled ? 'Đã đổi rồi (mỗi thẻ chỉ đổi 1 lần)' : 'Đổi sang nâng cấp khác (1 lần)'}
                  >
                    <RefreshCw className={`w-3 h-3 ${isRerolled ? '' : 'group-hover:rotate-180 transition-transform'}`} />
                    <span>{isRerolled ? 'Đã đổi' : 'Đổi lại'}</span>
                  </button>
                </div>

                {/* Tên & Icon Lõi */}
                <div className="space-y-2 mb-4">
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-zinc-800/80 border border-zinc-700/80 text-amber-400 mb-2">
                    {tier === 3 ? <Flame className="w-6 h-6 text-amber-400 animate-pulse" /> : tier === 2 ? <Zap className="w-6 h-6 text-cyan-400" /> : <Shield className="w-6 h-6 text-zinc-300" />}
                  </div>
                  <h3 className="text-lg font-black text-white group-hover:text-amber-300 transition-colors">
                    {card.name}
                  </h3>
                  <div className="text-xs font-semibold text-emerald-400 bg-emerald-950/40 px-2 py-1 rounded border border-emerald-800/50">
                    {card.shortDesc}
                  </div>
                </div>

                {/* Mô tả chi tiết */}
                <p className="text-zinc-300 text-xs sm:text-[13px] leading-relaxed mb-4 flex-1">
                  {card.description}
                </p>

                {/* Câu trích dẫn (Flavor text) */}
                <div className="text-[11px] italic text-zinc-500 border-t border-zinc-800/80 pt-2 mb-4">
                  "{card.flavor}"
                </div>

                {/* Nút Chọn Thẻ */}
                <button
                  className={`w-full py-2.5 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                    tier === 3
                      ? 'bg-amber-500 hover:bg-amber-400 text-amber-950 shadow-md shadow-amber-500/30'
                      : tier === 2
                      ? 'bg-cyan-500 hover:bg-cyan-400 text-cyan-950 shadow-md shadow-cyan-500/30'
                      : 'bg-zinc-200 hover:bg-white text-zinc-950 shadow-md'
                  }`}
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>CHỌN LÕI NÀY</span>
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between w-full mt-2 gap-3 text-zinc-400 text-xs">
          <div>
            💡 <i>Lưu ý: Bậc sao của {PIECE_NAMES[pieceType]} là cố định và giống nhau cho cả 2 người chơi. Nâng cấp đã đổi hoặc bỏ qua sẽ không xuất hiện lại!</i>
          </div>
          <button
            onClick={() => setIsMinimized(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-cyan-300 border border-zinc-700 hover:border-cyan-400 text-xs font-bold transition-all flex-shrink-0"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Tạm ẩn để xem bàn cờ</span>
          </button>
        </div>
      </div>
    </div>
  );
};
