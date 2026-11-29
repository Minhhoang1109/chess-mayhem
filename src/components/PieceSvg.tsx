import React from 'react';
import { Piece, PieceTheme, Tier } from '../types/chess';

interface PieceSvgProps {
  piece: Piece;
  theme: PieceTheme;
  tier?: Tier | null;
  hasAugment?: boolean;
  className?: string;
}

export const PieceSvg: React.FC<PieceSvgProps> = ({
  piece,
  theme,
  tier,
  hasAugment,
  className = 'w-full h-full',
}) => {
  const isWhite = piece.color === 'w';

  // Màu sắc theo theme
  // Mayhem: Đỏ rực lửa đối đầu Đen bóng đêm viền bạc
  // Classic: Trắng viền đen đối đầu Đen nguyên bản
  const primaryColor = theme === 'mayhem' 
    ? (isWhite ? '#dc2626' : '#171717')
    : (isWhite ? '#ffffff' : '#1e293b');

  const strokeColor = theme === 'mayhem'
    ? (isWhite ? '#000000' : '#f87171')
    : (isWhite ? '#0f172a' : '#000000');

  const accentColor = theme === 'mayhem'
    ? (isWhite ? '#ffffff' : '#ef4444')
    : (isWhite ? '#f1f5f9' : '#334155');

  // Vẽ các loại quân cờ
  const renderPath = () => {
    switch (piece.type) {
      // 1. TỐT (Pawn)
      case 'p':
        return (
          <g>
            {/* Đỉnh cầu tròn */}
            <circle cx="50" cy="28" r="14" fill={primaryColor} stroke={strokeColor} strokeWidth="4" />
            <circle cx="47" cy="24" r="4" fill={accentColor} opacity="0.6" />
            {/* Cổ tốt */}
            <path d="M 40 42 C 40 40 60 40 60 42 L 57 48 L 43 48 Z" fill={primaryColor} stroke={strokeColor} strokeWidth="3" />
            {/* Thân */}
            <path d="M 43 48 C 36 62 34 70 30 78 L 70 78 C 66 70 64 62 57 48 Z" fill={primaryColor} stroke={strokeColor} strokeWidth="4" />
            {/* Đế */}
            <rect x="24" y="78" width="52" height="10" rx="3" fill={primaryColor} stroke={strokeColor} strokeWidth="4" />
          </g>
        );

      // 2. MÃ (Knight)
      case 'n':
        return (
          <g>
            {/* Đầu ngựa dũng mãnh Mayhem */}
            <path
              d="M 30 84 L 72 84 L 70 76 C 68 70 65 62 68 52 C 70 42 74 34 65 20 C 58 22 55 24 50 20 C 42 22 36 28 32 38 C 28 42 24 48 24 54 C 24 57 28 58 32 56 C 36 54 38 48 40 46 C 36 54 35 64 30 76 Z"
              fill={primaryColor}
              stroke={strokeColor}
              strokeWidth="4"
              strokeLinejoin="round"
            />
            {/* Mắt ngựa */}
            <circle cx="44" cy="34" r="3" fill={accentColor} />
            {/* Bờm ngựa */}
            <path d="M 64 26 L 68 34 M 66 38 L 70 46 M 68 48 L 71 56" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" />
            {/* Đế */}
            <rect x="26" y="80" width="48" height="8" rx="2" fill={primaryColor} stroke={strokeColor} strokeWidth="4" />
          </g>
        );

      // 3. TƯỢNG (Bishop)
      case 'b':
        return (
          <g>
            {/* Thánh giá nhỏ trên mũ */}
            <path d="M 50 12 L 50 20 M 46 16 L 54 16" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" />
            {/* Mũ giáo mục chóp tròn */}
            <path
              d="M 50 20 C 35 24 32 46 38 60 C 40 64 42 66 42 72 L 58 72 C 58 66 60 64 62 60 C 68 46 65 24 50 20 Z"
              fill={primaryColor}
              stroke={strokeColor}
              strokeWidth="4"
            />
            {/* Vết vát chéo đặc trưng */}
            <path d="M 46 32 L 54 44" stroke={strokeColor} strokeWidth="4" strokeLinecap="round" />
            <circle cx="50" cy="48" r="3" fill={accentColor} />
            {/* Đế */}
            <rect x="28" y="74" width="44" height="12" rx="3" fill={primaryColor} stroke={strokeColor} strokeWidth="4" />
          </g>
        );

      // 4. XE (Rook)
      case 'r':
        return (
          <g>
            {/* Tháp canh răng cưa */}
            <path
              d="M 32 24 L 32 38 L 38 38 L 38 32 L 44 32 L 44 38 L 56 38 L 56 32 L 62 32 L 62 38 L 68 38 L 68 24 Z"
              fill={primaryColor}
              stroke={strokeColor}
              strokeWidth="4"
              strokeLinejoin="round"
            />
            {/* Thân tháp dốc */}
            <path d="M 36 38 L 38 72 L 62 72 L 64 38 Z" fill={primaryColor} stroke={strokeColor} strokeWidth="4" />
            {/* Khe cửa tháp */}
            <rect x="47" y="46" width="6" height="12" rx="3" fill={accentColor} stroke={strokeColor} strokeWidth="2" />
            {/* Đế pháo đài */}
            <rect x="26" y="72" width="48" height="14" rx="3" fill={primaryColor} stroke={strokeColor} strokeWidth="4" />
          </g>
        );

      // 5. HẬU (Queen)
      case 'q':
        return (
          <g>
            {/* 5 chóp vương miện */}
            <circle cx="28" cy="24" r="3.5" fill={accentColor} stroke={strokeColor} strokeWidth="2" />
            <circle cx="39" cy="18" r="3.5" fill={accentColor} stroke={strokeColor} strokeWidth="2" />
            <circle cx="50" cy="14" r="4" fill={accentColor} stroke={strokeColor} strokeWidth="2" />
            <circle cx="61" cy="18" r="3.5" fill={accentColor} stroke={strokeColor} strokeWidth="2" />
            <circle cx="72" cy="24" r="3.5" fill={accentColor} stroke={strokeColor} strokeWidth="2" />
            {/* Thân vương miện */}
            <path
              d="M 28 27 L 34 50 L 66 50 L 72 27 L 61 38 L 50 22 L 39 38 Z"
              fill={primaryColor}
              stroke={strokeColor}
              strokeWidth="4"
              strokeLinejoin="round"
            />
            {/* Thân váy hoàng gia */}
            <path d="M 34 50 C 32 64 30 72 26 76 L 74 76 C 70 72 68 64 66 50 Z" fill={primaryColor} stroke={strokeColor} strokeWidth="4" />
            {/* Ngọc quý trung tâm */}
            <polygon points="50,56 56,64 50,72 44,64" fill={accentColor} stroke={strokeColor} strokeWidth="2" />
            {/* Đế */}
            <rect x="24" y="76" width="52" height="12" rx="3" fill={primaryColor} stroke={strokeColor} strokeWidth="4" />
          </g>
        );

      // 6. VUA (King)
      case 'k':
        return (
          <g>
            {/* Thánh giá hoàng gia lớn */}
            <path d="M 50 8 L 50 22 M 43 14 L 57 14" stroke={strokeColor} strokeWidth="4" strokeLinecap="round" />
            {/* Vòm ngai vương trượng */}
            <path
              d="M 32 30 C 32 20 40 22 50 22 C 60 22 68 20 68 30 C 68 38 60 42 50 42 C 40 42 32 38 32 30 Z"
              fill={primaryColor}
              stroke={strokeColor}
              strokeWidth="4"
            />
            {/* Thân áo choàng đế vương */}
            <path d="M 35 42 C 30 54 28 66 26 74 L 74 74 C 72 66 70 54 65 42 Z" fill={primaryColor} stroke={strokeColor} strokeWidth="4" />
            {/* Hoa văn ngực áo */}
            <path d="M 45 48 L 55 48 M 43 56 L 57 56 M 45 64 L 55 64" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
            {/* Đế */}
            <rect x="24" y="74" width="52" height="14" rx="3" fill={primaryColor} stroke={strokeColor} strokeWidth="4" />
          </g>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      {/* Hiệu ứng Hào quang (Glow Aura) nếu quân cờ có nâng cấp bậc 3 sao */}
      {hasAugment && tier === 3 && (
        <div className="absolute inset-0 rounded-full animate-pulse bg-amber-400/30 blur-md pointer-events-none" />
      )}
      {hasAugment && tier === 2 && (
        <div className="absolute inset-0 rounded-full bg-cyan-400/20 blur-sm pointer-events-none" />
      )}

      {/* SVG Quân Cờ */}
      <svg
        viewBox="0 0 100 100"
        className={`w-full h-full drop-shadow-md transition-transform duration-150 ${
          hasAugment && tier === 3 ? 'drop-shadow-[0_0_10px_rgba(251,191,36,0.8)]' : ''
        }`}
      >
        {renderPath()}
      </svg>

      {/* Huy hiệu Bậc sao đính góc */}
      {hasAugment && tier && (
        <div
          className={`absolute -top-1 -right-1 px-1 py-0.2 rounded-full text-[10px] font-black shadow-sm flex items-center justify-center border ${
            tier === 3
              ? 'bg-gradient-to-r from-amber-500 to-yellow-300 text-amber-950 border-amber-300 ring-1 ring-amber-400'
              : tier === 2
              ? 'bg-gradient-to-r from-cyan-600 to-teal-400 text-white border-cyan-300'
              : 'bg-zinc-700 text-zinc-100 border-zinc-500'
          }`}
          title={`Lõi nâng cấp bậc ${tier} sao`}
        >
          {tier === 3 ? '★★★' : tier === 2 ? '★★' : '★'}
        </div>
      )}

      {/* Hiển thị tầng Khiên nếu có */}
      {(piece.shieldCount ?? 0) > 0 && (
        <div
          className="absolute -bottom-1 -left-1 bg-blue-600 text-white rounded-full p-0.5 text-[9px] font-bold border border-blue-300 shadow"
          title="Khiên bảo vệ: Chặn 1 lần bị ăn"
        >
          🛡️
        </div>
      )}
    </div>
  );
};
