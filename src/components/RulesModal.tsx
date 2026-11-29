import React from 'react';
import { X, Flame, Shield, Sparkles, RefreshCw, CheckCircle } from 'lucide-react';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-zinc-900 border border-zinc-700 rounded-2xl p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Nút đóng */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Tiêu đề */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 to-amber-500 flex items-center justify-center shadow-lg">
            <Flame className="w-6 h-6 text-zinc-950 fill-zinc-950" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-white tracking-wide">
              LUẬT CHƠI CHESS MAYHEM
            </h2>
            <p className="text-zinc-400 text-xs">Cờ Vua Hỗn Loạn - Sự kết hợp giữa Cờ Vua và Roguelike Augments</p>
          </div>
        </div>

        {/* Nội dung các luật */}
        <div className="space-y-4 text-zinc-300 text-xs sm:text-sm leading-relaxed">
          {/* Luật 1 */}
          <div className="p-4 rounded-xl bg-zinc-800/50 border border-zinc-700/60 space-y-2">
            <div className="flex items-center gap-2 text-amber-400 font-bold">
              <Sparkles className="w-4 h-4" />
              <span>1. GIAI ĐOẠN CHỌN LÕI NÂNG CẤP ĐẦU LƯỢT</span>
            </div>
            <p>
              Mỗi lượt đi của người chơi bắt đầu bằng việc chọn lõi nâng cấp cho 1 loại quân cờ chưa có lõi. Sau khi chọn xong nâng cấp, người chơi mới thực hiện nước đi quân.
            </p>
          </div>

          {/* Luật 2 */}
          <div className="p-4 rounded-xl bg-zinc-800/50 border border-zinc-700/60 space-y-2">
            <div className="flex items-center gap-2 text-cyan-400 font-bold">
              <Shield className="w-4 h-4" />
              <span>2. HIỆU ỨNG ÁP DỤNG CHO TOÀN BỘ QUÂN CÙNG LOẠI</span>
            </div>
            <p>
              Tất cả các quân cờ cùng loại mà người chơi điều khiển sẽ đồng loạt nhận hiệu ứng của nâng cấp đó. Mỗi loại quân chỉ sở hữu 1 hiệu ứng duy nhất trong cả trận.
            </p>
          </div>

          {/* Luật 3 */}
          <div className="p-4 rounded-xl bg-zinc-800/50 border border-zinc-700/60 space-y-2">
            <div className="flex items-center gap-2 text-amber-400 font-bold">
              <Flame className="w-4 h-4" />
              <span>3. BẬC SAO (1★ ĐẾN 3★) VÀ TÍNH CÔNG BẰNG TUYỆT ĐỐI</span>
            </div>
            <p>
              Có 3 bậc nâng cấp: <b>1★ (Chiến thuật cơ bản)</b>, <b>2★ (Đột biến)</b>, và <b>3★ (Tối thượng)</b>. Bậc sao được ấn định ngẫu nhiên cho từng loại quân ở đầu trận.
            </p>
            <p className="text-amber-300 font-semibold">
              ⭐ Bậc của nâng cấp giữa các loại quân giống nhau của 2 người chơi là HOÀN TOÀN GIỐNG NHAU bất kể thứ tự chọn (Ví dụ: Tốt của Trắng là 2★ thì khi Đen chọn Tốt cũng sẽ là 2★).
            </p>
          </div>

          {/* Luật 4 */}
          <div className="p-4 rounded-xl bg-zinc-800/50 border border-zinc-700/60 space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-bold">
              <RefreshCw className="w-4 h-4" />
              <span>4. 4 LỰA CHỌN, ĐỔI LẠI (REROLL) & LOẠI TRỪ</span>
            </div>
            <p>
              Mỗi lần mở lõi sẽ gồm <b>4 lựa chọn</b>. Mỗi lựa chọn có thể đổi lại (Reroll) riêng lẻ <b>1 lần</b>. Các nâng cấp đã bị đổi lại hoặc bỏ qua sẽ <b>không bao giờ xuất hiện lại</b> trong suốt ván cờ.
            </p>
          </div>

          {/* Luật 5 */}
          <div className="p-4 rounded-xl bg-zinc-800/50 border border-zinc-700/60 space-y-2">
            <div className="flex items-center gap-2 text-purple-400 font-bold">
              <CheckCircle className="w-4 h-4" />
              <span>5. KẾT THÚC GIAI ĐOẠN NÂNG CẤP</span>
            </div>
            <p>
              Sau khi người chơi đã chọn nâng cấp cho đủ 6 loại quân cờ (Tốt, Mã, Tượng, Xe, Hậu, Vua), giai đoạn chọn nâng cấp sẽ hoàn toàn không xuất hiện nữa ở các lượt tiếp theo của người chơi đó.
            </p>
          </div>
        </div>

        {/* Nút hiểu rồi */}
        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-amber-950 font-black text-xs tracking-wider transition-all shadow-lg"
          >
            ĐÃ HIỂU, VÀO TRẬN CHIẾN!
          </button>
        </div>
      </div>
    </div>
  );
};
