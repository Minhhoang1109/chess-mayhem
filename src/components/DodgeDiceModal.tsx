import React, { useState } from 'react';
import { Dices, Sparkles, AlertCircle } from 'lucide-react';
import { sounds } from '../engine/audio';

interface DodgeDiceModalProps {
  isOpen: boolean;
  pieceName: string;
  onDiceRollResult: (isEven: boolean, rolledNumber: number) => void;
}

export const DodgeDiceModal: React.FC<DodgeDiceModalProps> = ({
  isOpen,
  pieceName,
  onDiceRollResult,
}) => {
  if (!isOpen) return null;

  const [rolling, setRolling] = useState(false);
  const [diceNumber, setDiceNumber] = useState<number | null>(null);

  const handleRoll = () => {
    setRolling(true);
    sounds.playReroll();

    let rollCount = 0;
    const interval = setInterval(() => {
      setDiceNumber(Math.floor(Math.random() * 6) + 1);
      rollCount++;
      if (rollCount > 10) {
        clearInterval(interval);
        const finalNumber = Math.floor(Math.random() * 6) + 1;
        setDiceNumber(finalNumber);
        setRolling(false);
        const isEven = finalNumber % 2 === 0;
        setTimeout(() => {
          onDiceRollResult(isEven, finalNumber);
        }, 1200);
      }
    }, 80);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-zinc-900 border-2 border-amber-500 rounded-2xl p-6 shadow-2xl text-center space-y-4">
        <div className="w-12 h-12 mx-auto rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/40">
          <Dices className="w-6 h-6 animate-spin" />
        </div>

        <h3 className="text-xl font-black text-white">
          KÍCH HOẠT NÂNG CẤP: <span className="text-amber-400">NÉ XÚC XẮC</span>
        </h3>
        <p className="text-xs text-zinc-300 leading-relaxed">
          Quân <b>{pieceName}</b> vừa bị tấn công! Hãy tung 1 xúc xắc:
          <br />
          🎲 <b>Mặt CHẴN (2, 4, 6):</b> Né thành công! Đặt lại quân ở 1 ô bên cạnh.
          <br />
          💀 <b>Mặt LẺ (1, 3, 5):</b> Không có phép màu nào cả, quân bị tiêu diệt!
        </p>

        {/* Khối hiển thị xúc xắc */}
        <div className="py-4">
          <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 text-zinc-950 font-black text-4xl flex items-center justify-center shadow-xl border-2 border-yellow-200">
            {diceNumber ?? '?'}
          </div>
        </div>

        {diceNumber !== null && !rolling && (
          <div className={`text-sm font-bold animate-pulse ${diceNumber % 2 === 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {diceNumber % 2 === 0
              ? `🎉 MẶT ${diceNumber} (CHẴN): NÉ ĐÒN THÀNH CÔNG!`
              : `💥 MẶT ${diceNumber} (LẺ): BỊ TIÊU DIỆT!`}
          </div>
        )}

        <button
          disabled={rolling || diceNumber !== null}
          onClick={handleRoll}
          className={`w-full py-3 rounded-xl font-black text-sm tracking-wide shadow-lg transition-all ${
            rolling || diceNumber !== null
              ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
              : 'bg-amber-500 hover:bg-amber-400 text-zinc-950 hover:scale-105 active:scale-95'
          }`}
        >
          {rolling ? 'ĐANG TUNG XÚC XẮC...' : diceNumber !== null ? 'ĐANG XỬ LÝ...' : 'TUNG XÚC XẮC NGAY!'}
        </button>
      </div>
    </div>
  );
};
