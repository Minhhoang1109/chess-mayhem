import React, { useState } from 'react';
import type { BoardTheme, PieceTheme } from '../types/chess';
import type { GameMode } from '../types/gameMode';
import { RotateCcw, Volume2, VolumeX, HelpCircle, Palette, Flame, Gamepad2, Bot, Users, Globe } from 'lucide-react';

interface HeaderNavProps {
  boardTheme: BoardTheme;
  pieceTheme: PieceTheme;
  gameMode: GameMode;
  onlineRoomId?: string | null;
  soundEnabled: boolean;
  onSetBoardTheme: (theme: BoardTheme) => void;
  onSetPieceTheme: (theme: PieceTheme) => void;
  onOpenModeSelect: () => void;
  onToggleSound: () => void;
  onNewGame: () => void;
  onOpenRules: () => void;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  boardTheme,
  pieceTheme,
  gameMode,
  onlineRoomId,
  soundEnabled,
  onSetBoardTheme,
  onSetPieceTheme,
  onOpenModeSelect,
  onToggleSound,
  onNewGame,
  onOpenRules,
}) => {
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  const getModeBadge = () => {
    switch (gameMode) {
      case 'ai':
        return (
          <span className="flex items-center gap-1 text-cyan-400 font-bold">
            <Bot className="w-3.5 h-3.5" /> Chơi Với Máy
          </span>
        );
      case 'online':
        return (
          <span className="flex items-center gap-1 text-emerald-400 font-bold">
            <Globe className="w-3.5 h-3.5" /> Online: {onlineRoomId || 'Phòng'}
          </span>
        );
      case 'local':
      default:
        return (
          <span className="flex items-center gap-1 text-amber-400 font-bold">
            <Users className="w-3.5 h-3.5" /> 2 Người (Chung máy)
          </span>
        );
    }
  };

  return (
    <header className="w-full bg-zinc-950/80 border-b border-zinc-800/80 backdrop-blur-md px-4 py-3 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Logo & Tên Game */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-red-600 via-amber-500 to-yellow-400 flex items-center justify-center shadow-lg shadow-red-600/30">
            <Flame className="w-5 h-5 text-zinc-950 fill-zinc-950" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-amber-400 to-yellow-300">
              CHESS MAYHEM
            </h1>
            <p className="text-[10px] text-zinc-400 font-medium -mt-1 tracking-wide">
              Cờ Vua Hỗn Loạn • Lõi Nâng Cấp Roguelike
            </p>
          </div>
        </div>

        {/* Các nút điều khiển & Tùy biến */}
        <div className="flex items-center gap-2">
          {/* Nút Chọn Chế Độ Chơi */}
          <button
            onClick={onOpenModeSelect}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-xs font-semibold border border-zinc-700/80 transition-all hover:scale-105"
            title="Đổi chế độ chơi: Chơi với máy / 2 người / Tạo phòng Online"
          >
            <Gamepad2 className="w-4 h-4 text-amber-400" />
            <div className="hidden sm:inline">{getModeBadge()}</div>
            <span className="sm:hidden text-amber-400 font-bold">Chế Độ</span>
          </button>

          {/* Nút Luật chơi */}
          <button
            onClick={onOpenRules}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-semibold border border-zinc-700/80 transition-colors"
            title="Xem Luật chơi Chess Mayhem"
          >
            <HelpCircle className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Luật Chơi</span>
          </button>

          {/* Menu Chọn Theme */}
          <div className="relative">
            <button
              onClick={() => setShowThemeMenu(!showThemeMenu)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-semibold border border-zinc-700/80 transition-colors"
              title="Thay đổi giao diện Bàn cờ và Quân cờ"
            >
              <Palette className="w-4 h-4 text-cyan-400" />
              <span className="hidden sm:inline">Giao Diện</span>
            </button>

            {showThemeMenu && (
              <div
                className="absolute right-0 mt-2 w-64 bg-zinc-900 border border-zinc-700 rounded-xl p-3 shadow-2xl z-50 text-xs animate-in fade-in zoom-in-95 duration-150"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="font-bold text-zinc-300 mb-2">Bàn cờ:</div>
                <div className="grid grid-cols-3 gap-1.5 mb-3">
                  <button
                    onClick={() => {
                      onSetBoardTheme('green');
                      setShowThemeMenu(false);
                    }}
                    className={`p-1.5 rounded-lg border text-center transition-all ${
                      boardTheme === 'green'
                        ? 'border-emerald-400 bg-emerald-950/50 text-emerald-300 font-bold'
                        : 'border-zinc-800 hover:border-zinc-600 text-zinc-400'
                    }`}
                  >
                    Xanh Lá
                  </button>
                  <button
                    onClick={() => {
                      onSetBoardTheme('dark');
                      setShowThemeMenu(false);
                    }}
                    className={`p-1.5 rounded-lg border text-center transition-all ${
                      boardTheme === 'dark'
                        ? 'border-cyan-400 bg-cyan-950/50 text-cyan-300 font-bold'
                        : 'border-zinc-800 hover:border-zinc-600 text-zinc-400'
                    }`}
                  >
                    Đen Kem
                  </button>
                  <button
                    onClick={() => {
                      onSetBoardTheme('wood');
                      setShowThemeMenu(false);
                    }}
                    className={`p-1.5 rounded-lg border text-center transition-all ${
                      boardTheme === 'wood'
                        ? 'border-amber-400 bg-amber-950/50 text-amber-300 font-bold'
                        : 'border-zinc-800 hover:border-zinc-600 text-zinc-400'
                    }`}
                  >
                    Vân Gỗ
                  </button>
                </div>

                <div className="font-bold text-zinc-300 mb-2">Quân cờ:</div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => {
                      onSetPieceTheme('mayhem');
                      setShowThemeMenu(false);
                    }}
                    className={`p-1.5 rounded-lg border text-center transition-all ${
                      pieceTheme === 'mayhem'
                        ? 'border-red-400 bg-red-950/50 text-red-300 font-bold'
                        : 'border-zinc-800 hover:border-zinc-600 text-zinc-400'
                    }`}
                  >
                    Đỏ Mayhem
                  </button>
                  <button
                    onClick={() => {
                      onSetPieceTheme('classic');
                      setShowThemeMenu(false);
                    }}
                    className={`p-1.5 rounded-lg border text-center transition-all ${
                      pieceTheme === 'classic'
                        ? 'border-blue-400 bg-blue-950/50 text-blue-300 font-bold'
                        : 'border-zinc-800 hover:border-zinc-600 text-zinc-400'
                    }`}
                  >
                    Cổ Điển
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Âm thanh */}
          <button
            onClick={onToggleSound}
            className={`p-2 rounded-lg border text-xs font-semibold transition-colors ${
              soundEnabled
                ? 'bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border-zinc-700/80'
                : 'bg-zinc-900 text-zinc-600 border-zinc-800'
            }`}
            title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Nút Ván mới */}
          <button
            onClick={onNewGame}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-md shadow-red-600/30 transition-all hover:scale-105 active:scale-95"
            title="Bắt đầu ván đấu mới"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden sm:inline">Ván Mới</span>
          </button>
        </div>
      </div>
    </header>
  );
};
