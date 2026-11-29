import React from 'react';
import { Flame, Shield, Sparkles } from 'lucide-react';

interface RelocateKingModalProps {
  isOpen: boolean;
  playerName: string;
}

export const RelocateKingModal: React.FC<RelocateKingModalProps> = ({
  isOpen,
  playerName,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
      <div className="relative w-full max-w-lg bg-zinc-900 border-2 border-red-500 rounded-2xl p-6 sm:p-8 shadow-2xl text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-tr from-red-600 via-amber-500 to-yellow-400 text-zinc-950 flex items-center justify-center shadow-lg shadow-red-500/40">
          <Flame className="w-9 h-9 fill-zinc-950 animate-bounce" />
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-amber-400 to-yellow-300">
          PLAY TIME IS OVER!
        </h2>

        <div className="text-sm font-bold text-amber-300">
          BẬC ĐẾ VƯƠNG CỦA {playerName.toUpperCase()} ĐÃ TỈNH GIẤC!
        </div>

        <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
          Bạn không hề bị chiếu bí! Nâng cấp tối thượng đã cứu rỗi hoàng đế:
          <br />
          👉 <b>Hãy click vào 1 ô trống an toàn bất kỳ trên bàn cờ</b> để đặt lại quân Vua.
          <br />
          👑 Sau đó, Vua của bạn sẽ sở hữu sức mạnh tối thượng: di chuyển và ăn quân kết hợp của cả <b>HẬU + MÃ + XE + TƯỢNG</b>!
        </p>

        <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/40 text-amber-300 text-xs font-semibold animate-pulse">
          ⚡ Hãy click chọn ô trên bàn cờ ngay bây giờ!
        </div>
      </div>
    </div>
  );
};
