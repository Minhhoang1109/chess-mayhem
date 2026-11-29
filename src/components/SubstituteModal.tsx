import React from 'react';
import { Shield, ArrowLeftRight, Heart, X } from 'lucide-react';

interface SubstituteModalProps {
  isOpen: boolean;
  usesLeft: number;
  onSpawnPawn: () => void;
  onSwapWithPawn: () => void;
  onClose: () => void;
}

export const SubstituteModal: React.FC<SubstituteModalProps> = ({
  isOpen,
  usesLeft,
  onSpawnPawn,
  onSwapWithPawn,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-zinc-900 border-2 border-red-500 rounded-2xl p-6 shadow-2xl space-y-4">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-white p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-600/20 text-red-400 flex items-center justify-center border border-red-500/40">
            <Heart className="w-6 h-6 fill-red-400" />
          </div>
          <div>
            <h3 className="text-lg font-black text-white">
              VÒNG TAY THẾ THÂN
            </h3>
            <p className="text-xs text-red-400 font-semibold">
              Vua đang bị chiếu! Còn {usesLeft}/5 lần kích hoạt
            </p>
          </div>
        </div>

        <p className="text-xs text-zinc-300 leading-relaxed">
          Đấng quân vương lâm nguy, bá tánh sẵn sàng xả thân. Hãy chọn 1 phương án hộ giá:
        </p>

        <div className="grid grid-cols-1 gap-3 pt-2">
          {/* Lựa chọn 1: Tạo Tốt chắn đường chiếu */}
          <button
            onClick={onSpawnPawn}
            className="flex items-center gap-3 p-3.5 rounded-xl bg-zinc-800 hover:bg-zinc-700/80 border border-zinc-700 text-left transition-all hover:scale-[1.02]"
          >
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center flex-shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-white">Triệu Hồi Tốt Cản Chiếu</div>
              <div className="text-[11px] text-zinc-400">
                Lập tức tạo 1 quân Tốt đồng minh đứng cạnh Vua để chắn đòn
              </div>
            </div>
          </button>

          {/* Lựa chọn 2: Hoán đổi vị trí với 1 Tốt */}
          <button
            onClick={onSwapWithPawn}
            className="flex items-center gap-3 p-3.5 rounded-xl bg-zinc-800 hover:bg-zinc-700/80 border border-zinc-700 text-left transition-all hover:scale-[1.02]"
          >
            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center flex-shrink-0">
              <ArrowLeftRight className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-white">Hoán Đổi Vị Trí Với Tốt</div>
              <div className="text-[11px] text-zinc-400">
                Đổi vị trí tức thời giữa Vua và 1 quân Tốt đồng minh gần nhất
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
