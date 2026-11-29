import React from 'react';
import { Sparkles, Crown } from 'lucide-react';
import { Position } from '../types/chess';

interface MirrorQueenModalProps {
  isOpen: boolean;
  queenPositions: Position[];
  onSelectSurvivingQueen: (pos: Position) => void;
}

export const MirrorQueenModal: React.FC<MirrorQueenModalProps> = ({
  isOpen,
  queenPositions,
  onSelectSurvivingQueen,
}) => {
  if (!isOpen) return null;

  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-zinc-900 border-2 border-purple-500 rounded-2xl p-6 shadow-2xl text-center space-y-4">
        <div className="w-12 h-12 mx-auto rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center border border-purple-500/40">
          <Sparkles className="w-6 h-6 animate-pulse" />
        </div>

        <h3 className="text-xl font-black text-white">
          GƯƠNG LỪA GẠT: CHỌN HẬU THẬT
        </h3>
        <p className="text-xs text-zinc-300 leading-relaxed">
          Đã hết 3 lượt của đối thủ! Ma thuật phân thân tan biến:
          <br />
          👉 <b>Hãy chọn 1 quân Hậu duy nhất</b> để tiếp tục tồn tại, 2 quân bản sao còn lại sẽ tan biến vào hư không!
        </p>

        <div className="grid grid-cols-1 gap-2 pt-2">
          {queenPositions.map((pos, idx) => (
            <button
              key={idx}
              onClick={() => onSelectSurvivingQueen(pos)}
              className="flex items-center justify-between p-3 rounded-xl bg-zinc-800 hover:bg-purple-900/40 border border-zinc-700 hover:border-purple-400 transition-all font-bold text-xs text-white"
            >
              <div className="flex items-center gap-2">
                <Crown className="w-4 h-4 text-purple-400" />
                <span>HẬU TẠI Ô {files[pos.col].toUpperCase()}{ranks[pos.row]}</span>
              </div>
              <span className="text-purple-300 text-[11px]">GIỮ LẠI</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
