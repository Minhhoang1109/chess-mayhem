import React, { useState } from 'react';
import type { GameMode, AIDifficulty } from '../types/gameMode';
import type { PieceColor } from '../types/chess';
import { Bot, Users, Globe, Copy, Check, Sparkles, X, Wifi, ArrowRight, Play } from 'lucide-react';
import { networkManager } from '../engine/network';

interface ModeSelectModalProps {
  isOpen: boolean;
  currentMode: GameMode;
  onSelectLocal: () => void;
  onSelectAI: (playerColor: PieceColor, difficulty: AIDifficulty) => void;
  onSelectOnline: (roomId: string, isHost: boolean) => void;
  onClose: () => void;
}

export const ModeSelectModal: React.FC<ModeSelectModalProps> = ({
  isOpen,
  currentMode,
  onSelectLocal,
  onSelectAI,
  onSelectOnline,
  onClose,
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<GameMode>(currentMode);

  // Cấu hình AI
  const [aiPlayerColor, setAiPlayerColor] = useState<PieceColor>('w');
  const [aiDifficulty, setAiDifficulty] = useState<AIDifficulty>('medium');

  // Cấu hình Online Room
  const [onlineTab, setOnlineTab] = useState<'create' | 'join'>('create');
  const [createdRoomCode, setCreatedRoomCode] = useState<string>('');
  const [joinRoomCodeInput, setJoinRoomCodeInput] = useState<string>('');
  const [isWaitingHost, setIsWaitingHost] = useState<boolean>(false);
  const [onlineStatusMessage, setOnlineStatusMessage] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  // Tạo mã phòng ngẫu nhiên
  const generateRoomCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
  };

  // Bấm tạo phòng
  const handleCreateRoom = () => {
    const code = generateRoomCode();
    setCreatedRoomCode(code);
    setIsWaitingHost(true);
    setOnlineStatusMessage('Đang kết nối tới máy chủ phòng...');

    networkManager.createRoom(
      code,
      (roomCode) => {
        setOnlineStatusMessage(`Đã mở phòng [${roomCode}]. Đang đợi đối thủ vào trận...`);
      },
      (err) => {
        setOnlineStatusMessage(`Lỗi tạo phòng: ${err?.type || 'Vui lòng thử lại'}`);
        setIsWaitingHost(false);
      }
    );

    networkManager.onConnectedCallback = (isHost) => {
      onSelectOnline(code, isHost);
    };
  };

  // Bấm tham gia phòng
  const handleJoinRoom = () => {
    const code = joinRoomCodeInput.trim().toUpperCase();
    if (!code) return;

    setOnlineStatusMessage(`Đang kết nối tới phòng [${code}]...`);
    networkManager.joinRoom(
      code,
      () => {
        setOnlineStatusMessage('Đã kết nối thành công! Đang vào ván đấu...');
      },
      (err) => {
        setOnlineStatusMessage(`Không thể vào phòng [${code}]. Mã phòng không đúng hoặc phòng đã đóng!`);
      }
    );

    networkManager.onConnectedCallback = (isHost) => {
      onSelectOnline(code, isHost);
    };
  };

  // Sao chép mã phòng
  const handleCopyCode = () => {
    if (!createdRoomCode) return;
    navigator.clipboard.writeText(createdRoomCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Sao chép Link mời
  const handleCopyLink = () => {
    if (!createdRoomCode) return;
    const url = `${window.location.origin}${window.location.pathname}?room=${createdRoomCode}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-zinc-900 border-2 border-zinc-700 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6 max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Tiêu đề Modal */}
        <div className="text-center space-y-1">
          <h2 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-amber-400 to-yellow-300">
            CHỌN CHẾ ĐỘ CHƠI
          </h2>
          <p className="text-zinc-400 text-xs sm:text-sm">
            Tùy chọn trải nghiệm Chess Mayhem theo phong cách bạn muốn
          </p>
        </div>

        {/* 3 Tabs Lớn */}
        <div className="grid grid-cols-3 gap-2 p-1.5 rounded-xl bg-zinc-950 border border-zinc-800">
          <button
            onClick={() => setActiveTab('ai')}
            className={`flex flex-col sm:flex-row items-center justify-center gap-2 py-3 px-2 rounded-lg font-bold text-xs sm:text-sm transition-all ${
              activeTab === 'ai'
                ? 'bg-amber-500 text-amber-950 shadow-lg font-black'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>Chơi Với Máy</span>
          </button>

          <button
            onClick={() => setActiveTab('local')}
            className={`flex flex-col sm:flex-row items-center justify-center gap-2 py-3 px-2 rounded-lg font-bold text-xs sm:text-sm transition-all ${
              activeTab === 'local'
                ? 'bg-amber-500 text-amber-950 shadow-lg font-black'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>2 Người (Chung Máy)</span>
          </button>

          <button
            onClick={() => setActiveTab('online')}
            className={`flex flex-col sm:flex-row items-center justify-center gap-2 py-3 px-2 rounded-lg font-bold text-xs sm:text-sm transition-all ${
              activeTab === 'online'
                ? 'bg-amber-500 text-amber-950 shadow-lg font-black'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>Đấu Online (2 Thiết Bị)</span>
          </button>
        </div>

        {/* ========================================== */}
        {/* TAB 1: CHƠI VỚI MÁY (VS AI) */}
        {/* ========================================== */}
        {activeTab === 'ai' && (
          <div className="space-y-4 p-4 rounded-xl bg-zinc-950/60 border border-zinc-800 animate-in fade-in">
            {/* Chọn phe */}
            <div>
              <label className="text-xs font-bold text-zinc-300 block mb-2">
                1. Chọn phe của bạn:
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setAiPlayerColor('w')}
                  className={`p-3 rounded-xl border flex items-center justify-center gap-2 font-bold text-xs transition-all ${
                    aiPlayerColor === 'w'
                      ? 'bg-red-600/20 border-red-500 text-red-300 ring-2 ring-red-500/30'
                      : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  <div className="w-3.5 h-3.5 rounded-full bg-red-500" />
                  <span>Quân Trắng / Đỏ (Đi trước)</span>
                </button>

                <button
                  onClick={() => setAiPlayerColor('b')}
                  className={`p-3 rounded-xl border flex items-center justify-center gap-2 font-bold text-xs transition-all ${
                    aiPlayerColor === 'b'
                      ? 'bg-zinc-700/40 border-zinc-400 text-zinc-100 ring-2 ring-zinc-400/30'
                      : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  <div className="w-3.5 h-3.5 rounded-full bg-zinc-200" />
                  <span>Quân Đen (Đi sau)</span>
                </button>
              </div>
            </div>

            {/* Chọn độ khó */}
            <div>
              <label className="text-xs font-bold text-zinc-300 block mb-2">
                2. Độ khó của Máy:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'easy', label: 'Tập Sự', desc: 'Máy đi cờ thoải mái, thỉnh thoảng sơ hở' },
                  { id: 'medium', label: 'Chiến Binh', desc: 'Biết tận dụng lõi nâng cấp và ăn quân' },
                  { id: 'hard', label: 'Đại Kiện Tướng', desc: 'Tính toán nước đi tối ưu và hiểm hóc' },
                ].map((diff) => (
                  <button
                    key={diff.id}
                    onClick={() => setAiDifficulty(diff.id as AIDifficulty)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      aiDifficulty === diff.id
                        ? 'border-amber-400 bg-amber-950/40 text-amber-300 ring-2 ring-amber-400/20'
                        : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <div className="text-xs font-bold">{diff.label}</div>
                    <div className="text-[10px] text-zinc-500 mt-1">{diff.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => onSelectAI(aiPlayerColor, aiDifficulty)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-red-600 via-amber-500 to-yellow-400 hover:from-red-500 hover:to-yellow-300 text-zinc-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-all hover:scale-[1.01]"
            >
              <Play className="w-4 h-4 fill-zinc-950" />
              <span>VÀO TRẬN ĐẤU VỚI MÁY</span>
            </button>
          </div>
        )}

        {/* ========================================== */}
        {/* TAB 2: 2 NGƯỜI CHƠI (CHUNG MÁY) */}
        {/* ========================================== */}
        {activeTab === 'local' && (
          <div className="space-y-4 p-5 rounded-xl bg-zinc-950/60 border border-zinc-800 text-center animate-in fade-in">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Users className="w-7 h-7" />
            </div>

            <div>
              <h3 className="text-base font-bold text-white">Chế Độ Pass & Play Kinh Điển</h3>
              <p className="text-xs text-zinc-400 max-w-md mx-auto mt-1 leading-relaxed">
                Hai người chơi ngồi cùng nhau, luân phiên thực hiện nước đi trên cùng màn hình. Bàn cờ sẽ tự động xoay góc nhìn theo từng lượt chơi!
              </p>
            </div>

            <button
              onClick={onSelectLocal}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-amber-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-all hover:scale-[1.01]"
            >
              <Play className="w-4 h-4 fill-amber-950" />
              <span>BẮT ĐẦU CHƠI 2 NGƯỜI</span>
            </button>
          </div>
        )}

        {/* ========================================== */}
        {/* TAB 3: ĐẤU ONLINE (2 THIẾT BỊ KHÁC NHAU) */}
        {/* ========================================== */}
        {activeTab === 'online' && (
          <div className="space-y-4 p-4 rounded-xl bg-zinc-950/60 border border-zinc-800 animate-in fade-in">
            {/* Chuyển đổi Tạo phòng / Vào phòng */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-zinc-900 border border-zinc-800">
              <button
                onClick={() => {
                  setOnlineTab('create');
                  setOnlineStatusMessage('');
                }}
                className={`py-2 rounded-md font-bold text-xs transition-all ${
                  onlineTab === 'create'
                    ? 'bg-zinc-800 text-white shadow'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                1. Tạo Phòng Mới
              </button>
              <button
                onClick={() => {
                  setOnlineTab('join');
                  setOnlineStatusMessage('');
                }}
                className={`py-2 rounded-md font-bold text-xs transition-all ${
                  onlineTab === 'join'
                    ? 'bg-zinc-800 text-white shadow'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                2. Tham Gia Phòng
              </button>
            </div>

            {/* Phân hệ 1: TẠO PHÒNG */}
            {onlineTab === 'create' && (
              <div className="space-y-4 pt-1">
                {!isWaitingHost ? (
                  <div className="text-center space-y-3 py-2">
                    <p className="text-xs text-zinc-300">
                      Bấm nút bên dưới để tạo phòng đấu P2P thời gian thực. Hệ thống sẽ sinh mã phòng và link mời để bạn gửi cho bạn bè trên thiết bị khác!
                    </p>
                    <button
                      onClick={handleCreateRoom}
                      className="px-6 py-3 rounded-xl bg-gradient-to-r from-red-600 to-amber-500 hover:from-red-500 hover:to-amber-400 text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all hover:scale-105"
                    >
                      TẠO PHÒNG NGAY
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3 text-center py-2 animate-in fade-in">
                    <div className="text-xs text-zinc-400 font-bold uppercase tracking-wider">
                      MÃ PHÒNG CỦA BẠN:
                    </div>

                    <div className="flex items-center justify-center gap-3">
                      <div className="px-5 py-2.5 rounded-xl bg-zinc-900 border-2 border-amber-400 text-2xl font-black text-amber-300 tracking-widest font-mono shadow-lg">
                        {createdRoomCode}
                      </div>

                      <button
                        onClick={handleCopyCode}
                        className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition-colors"
                        title="Sao chép mã phòng"
                      >
                        {copiedCode ? <Check className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5" />}
                      </button>
                    </div>

                    {/* Nút sao chép link mời */}
                    <div className="pt-1">
                      <button
                        onClick={handleCopyLink}
                        className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-cyan-300 text-xs font-bold border border-cyan-500/40 flex items-center justify-center gap-2 mx-auto transition-all"
                      >
                        {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Globe className="w-4 h-4" />}
                        <span>{copiedLink ? 'Đã sao chép link mời!' : 'Sao chép link mời phòng'}</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-center gap-2 text-xs text-amber-400 font-semibold pt-2 animate-pulse">
                      <Wifi className="w-4 h-4" />
                      <span>{onlineStatusMessage}</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Phân hệ 2: THAM GIA PHÒNG */}
            {onlineTab === 'join' && (
              <div className="space-y-3 pt-1">
                <div>
                  <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                    Nhập mã phòng (6 ký tự) từ người tạo:
                  </label>
                  <input
                    type="text"
                    value={joinRoomCodeInput}
                    onChange={(e) => setJoinRoomCodeInput(e.target.value.toUpperCase())}
                    placeholder="VÍ DỤ: MAYHEM"
                    maxLength={10}
                    className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-700 text-white font-mono font-bold text-center tracking-widest uppercase focus:outline-none focus:border-amber-400"
                  />
                </div>

                {onlineStatusMessage && (
                  <div className="text-xs text-center text-amber-300 font-medium">
                    {onlineStatusMessage}
                  </div>
                )}

                <button
                  onClick={handleJoinRoom}
                  className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-amber-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-all hover:scale-[1.01]"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>THAM GIA PHÒNG ĐẤU</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
