import type { Augment, PieceType, Tier } from '../types/chess';

export const PIECE_NAMES: Record<PieceType, string> = {
  p: 'Tốt (Pawn)',
  n: 'Mã (Knight)',
  b: 'Tượng (Bishop)',
  r: 'Xe (Rook)',
  q: 'Hậu (Queen)',
  k: 'Vua (King)',
};

export const AUGMENTS_DATABASE: Augment[] = [
  // ==========================================
  // BẬC 1: CÁC NÂNG CẤP MỚI YÊU CẦU
  // ==========================================

  // 1. Phá cách (Tốt)
  {
    id: 'p_1_unorthodox',
    pieceType: 'p',
    tier: 1,
    name: 'Phá Cách',
    icon: 'CornerDownRight',
    shortDesc: 'Vượt hàng 5 (Trắng) / hàng 4 (Đen) có thể đi ngang',
    description: 'Sau khi đi qua hàng ngang số 5 (nếu là bên Trắng) hoặc số 4 (nếu là bên Đen), quân Tốt có thể tự do di chuyển ngang 1 ô.',
    flavor: 'Phá vỡ giới hạn truyền thống của những người lính tiền tuyến.',
  },

  // 2. Nhắm mắt đánh bừa (Tốt)
  {
    id: 'p_1_blind_strike',
    pieceType: 'p',
    tier: 1,
    name: 'Nhắm Mắt Đánh Bừa',
    icon: 'EyeOff',
    shortDesc: 'Quân Tốt có thể ăn quân trước mặt',
    description: 'Quân Tốt có thể ăn trực tiếp quân địch nằm ở ô ngay trước mặt thay vì chỉ đi vào ô trống.',
    flavor: 'Vung gươm chém bừa trong làn khói mù, trúng ai người đó chịu.',
  },

  // 3. Bất khuất (Tốt)
  {
    id: 'p_1_unyielding',
    pieceType: 'p',
    tier: 1,
    name: 'Bất Khuất',
    icon: 'ShieldAlert',
    shortDesc: '4 quân Tốt đầu tiên bị ăn sẽ hồi sinh về vị trí ban đầu',
    description: '4 quân Tốt đầu tiên của bạn bị tiêu diệt sẽ lập tức trở lại vị trí ban đầu thay vì biến mất khỏi bàn cờ.',
    flavor: 'Ngã xuống rồi lại đứng lên, tinh thần thép không thể khuất phục.',
  },

  // 4. Nhát gan (Tốt)
  {
    id: 'p_1_coward',
    pieceType: 'p',
    tier: 1,
    name: 'Nhát Gan',
    icon: 'ArrowDown',
    shortDesc: 'Tốt có thể đi lùi 1 ô',
    description: 'Quân Tốt có thể đi lùi 1 ô về phía sau nếu ô đó trống (không ăn quân khi lùi).',
    flavor: 'Biết rút lui đúng lúc cũng là một loại chiến thuật sống còn.',
  },

  // 5. Né (Áp dụng cho mọi quân)
  ...(['p', 'n', 'b', 'r', 'q', 'k'] as PieceType[]).map((pt): Augment => ({
    id: `${pt}_1_dodge`,
    pieceType: pt,
    tier: 1,
    name: 'Né',
    icon: 'Dice6',
    shortDesc: 'Bị ăn lần đầu: Tung xúc xắc chẵn né sang ô bên cạnh',
    description: 'Lần đầu bị ăn quân, tung 1 xúc xắc: Nếu mặt chẵn: chọn 1 ô bên cạnh để đặt lại quân vừa bị ăn; Nếu mặt lẻ: không có phép màu nào cả, bạn bị ăn quân!',
    flavor: 'Nhanh như chớp luồn lách qua lưỡi đao định mệnh.',
  })),

  // 6. Tự phát nổ (Áp dụng cho p, n, b, r, q)
  ...(['p', 'n', 'b', 'r', 'q'] as PieceType[]).map((pt): Augment => ({
    id: `${pt}_1_self_destruct`,
    pieceType: pt,
    tier: 1,
    name: 'Tự Phát Nổ',
    icon: 'Bomb',
    shortDesc: 'Ăn quân có 50% tự hủy diệt 8 ô xung quanh',
    description: 'Khi ăn quân có tỉ lệ 50% tự hủy. Vụ tự hủy sẽ tiêu diệt tất cả quân trong phạm vi 1 ô (xung quanh 8 ô) bất kể của bản thân hay kẻ thù!',
    flavor: 'Kẻ mang mìn cảm tử gieo rắc hỗn loạn cho cả đôi bên.',
  })),

  // 7. Nghịch ngu (Chỉ xuất hiện ở Tượng, Xe, Mã)
  ...(['b', 'r', 'n'] as PieceType[]).map((pt): Augment => ({
    id: `${pt}_1_reckless_folly`,
    pieceType: pt,
    tier: 1,
    name: 'Nghịch Ngu',
    icon: 'Skull',
    shortDesc: 'Ăn quân: Hiến tế quân cùng loại nổ 2 cột bên cạnh',
    description: 'Khi quân này ăn quân sẽ hiến tế quân còn lại cùng loại để gây ra vụ nổ tiêu diệt quân ở 2 cột liền kề. Nếu không còn quân cùng loại để hiến tế, chính quân thực hiện nước đi sẽ tự hủy!',
    flavor: 'Nghịch dại quá đà, kéo theo đồng đội nổ banh xác.',
  })),

  // 8. Hi sinh cao cả (Chỉ xuất hiện ở Xe, Mã, Tượng, Hậu)
  ...(['r', 'n', 'b', 'q'] as PieceType[]).map((pt): Augment => ({
    id: `${pt}_1_noble_sacrifice`,
    pieceType: pt,
    tier: 1,
    name: 'Hi Sinh Cao Cả',
    icon: 'HeartHandshake',
    shortDesc: 'Bị ăn: 3 quân Tốt gần nhất được đi 2 ô trong 3 nước',
    description: 'Nếu quân này bị ăn hoặc bị tiêu diệt, 3 quân Tốt gần nhất của bạn có thể di chuyển 2 ô thay vì 1 trong 3 nước đi tiếp theo.',
    flavor: 'Sự ngã xuống của tướng lĩnh thắp lên ngọn lửa báo thù trong tim binh lính.',
  })),

  // 9. Say rượu (Chỉ xuất hiện trên Tượng và Xe)
  {
    id: 'b_1_drunken_bishop',
    pieceType: 'b',
    tier: 1,
    name: 'Say Rượu',
    icon: 'Wine',
    shortDesc: 'Tượng say rượu di chuyển như Xe (đi thẳng)',
    description: 'Say mềm không phân biệt được phương hướng: Tượng sẽ di chuyển và ăn quân giống hệt như quân XE!',
    flavor: 'Chếnh choáng men say, đường đi ngang dọc bất chấp gia quy.',
  },
  {
    id: 'r_1_drunken_rook',
    pieceType: 'r',
    tier: 1,
    name: 'Say Rượu',
    icon: 'Wine',
    shortDesc: 'Xe say rượu di chuyển như Tượng (đi chéo)',
    description: 'Pháo thủ say khướt điều khiển xe chao đảo: Xe sẽ di chuyển và ăn quân giống hệt như quân TƯỢNG!',
    flavor: 'Bánh xe loạng choạng trượt dài trên những đường chéo vô định.',
  },

  // 10. Thoái hóa (Chỉ xuất hiện ở Xe, Mã, Hậu, Tượng)
  ...(['r', 'n', 'q', 'b'] as PieceType[]).map((pt): Augment => ({
    id: `${pt}_1_degeneration`,
    pieceType: pt,
    tier: 1,
    name: 'Thoái Hóa',
    icon: 'ArrowDownCircle',
    shortDesc: 'Bị ăn lần đầu: Biến thành Tốt quay về vị trí đầu trận',
    description: 'Khi bị ăn lần đầu, quân sở hữu nâng cấp này sẽ biến thành quân Tốt và quay về vị trí đầu trận (nếu vị trí đó đã có quân thì đặt ở 1 ô cạnh quân đồng minh).',
    flavor: 'Bị tước binh quyền giáng cấp trở lại làm lính tốt.',
  })),

  // 11. Ngưng đọng (Xuất hiện cho tất cả quân)
  ...(['p', 'n', 'b', 'r', 'q', 'k'] as PieceType[]).map((pt): Augment => ({
    id: `${pt}_1_stasis`,
    pieceType: pt,
    tier: 1,
    name: 'Ngưng Đọng',
    icon: 'Snowflake',
    shortDesc: 'Bị tiêu diệt: Mọi quân trong 2 ô bị phong ấn bất tử',
    description: 'Khi quân sở hữu nâng cấp bị tiêu diệt, mọi quân trong phạm vi 2 ô xung quanh bị ngưng đọng thời gian: không thể di chuyển và không thể bị tiêu diệt!',
    flavor: 'Không gian đóng băng trong giây phút sinh ly tử biệt.',
  })),

  // 12. Sa lầy (Không xuất hiện trên Vua)
  ...(['p', 'n', 'b', 'r', 'q'] as PieceType[]).map((pt): Augment => ({
    id: `${pt}_1_quagmire`,
    pieceType: pt,
    tier: 1,
    name: 'Sa Lầy',
    icon: 'Footprints',
    shortDesc: 'Kẻ tiêu diệt quân này chỉ đi được 1 ô trong 5 lần tới',
    description: 'Quân sở hữu nâng cấp này sẽ trút bùn lầy lên kẻ đã tiêu diệt nó: Kẻ đánh bại nó chỉ có thể di chuyển tối đa 1 ô trong 5 lần đi tiếp theo!',
    flavor: 'Kéo kẻ thù cùng chìm sâu vào vũng lầy lội không đáy.',
  })),

  // 13. Vàng giả (Bậc 1 -> ngẫu nhiên 1 nâng cấp bậc 2)
  ...(['p', 'n', 'b', 'r', 'q', 'k'] as PieceType[]).map((pt): Augment => ({
    id: `${pt}_1_fools_gold`,
    pieceType: pt,
    tier: 1,
    name: 'Vàng Giả',
    icon: 'Sparkles',
    shortDesc: 'Nhận ngẫu nhiên 1 nâng cấp bậc 2 sao',
    description: 'Bên ngoài tưởng vàng giả rẻ tiền, bên trong ẩn giấu đột biến: Nhận ngay ngẫu nhiên 1 nâng cấp BẬC 2 SAO!',
    flavor: 'Đừng trông mặt mà bắt hình dong.',
  })),

  // ==========================================
  // BẬC 2: PHÉP MÀU
  // ==========================================
  // 14. Phép màu (Bậc 2 -> ngẫu nhiên 1 nâng cấp bậc 3)
  ...(['p', 'n', 'b', 'r', 'q', 'k'] as PieceType[]).map((pt): Augment => ({
    id: `${pt}_2_miracle`,
    pieceType: pt,
    tier: 2,
    name: 'Phép Màu',
    icon: 'Wand2',
    shortDesc: 'Nhận ngẫu nhiên 1 nâng cấp bậc 3 sao tối thượng',
    description: 'Phép màu linh thiêng giáng lâm: Loại quân này lập tức nhận ngẫu nhiên 1 nâng cấp BẬC 3 SAO TỐI THƯỢNG!',
    flavor: 'Kỳ tích xuất hiện giữa những lúc ngặt nghèo nhất.',
  })),

  // ==========================================
  // BẬC 3: CÁC NÂNG CẤP MỚI YÊU CẦU
  // ==========================================

  // 15. Play time is over (Chỉ xuất hiện ở Vua)
  {
    id: 'k_3_play_time_is_over',
    pieceType: 'k',
    tier: 3,
    name: 'Play Time Is Over',
    icon: 'Flame',
    shortDesc: 'Chiếu hết lần đầu: Đặt Vua ở ô an toàn, hóa Vua Tối Thượng',
    description: 'Lần đầu tiên bị chiếu hết bạn KHÔNG THUA! Thay vào đó bạn được phép đặt quân Vua ở 1 vị trí an toàn trên bàn cờ. Sau đó quân Vua nhận khả năng di chuyển và ăn quân của cả Hậu, Mã, Xe, Tượng kết hợp!',
    flavor: 'Giờ chơi kết thúc rồi! Bậc đế vương chân chính đã tỉnh giấc!',
  },

  // 16. Doppelganger (Chỉ xuất hiện ở Tốt)
  {
    id: 'p_3_doppelganger',
    pieceType: 'p',
    tier: 3,
    name: 'Doppelganger',
    icon: 'Copy',
    shortDesc: 'Ăn quân: Tốt sao chép khả năng của quân bị ăn ở nước sau',
    description: 'Sau khi ăn quân, Tốt có thể sử dụng được khả năng di chuyển và ăn quân của chính quân mà nó vừa ăn ở nước đi tiếp theo (sao chép bộ di chuyển gốc, không sao chép hiệu ứng nâng cấp).',
    flavor: 'Nuốt chửng linh hồn kẻ địch để khoác lên sức mạnh của chúng.',
  },

  // 17. Báo oán (Chỉ xuất hiện ở Hậu, Xe, Mã, Tượng)
  ...(['q', 'r', 'n', 'b'] as PieceType[]).map((pt): Augment => ({
    id: `${pt}_3_vengeance`,
    pieceType: pt,
    tier: 3,
    name: 'Báo Oán',
    icon: 'Crosshair',
    shortDesc: 'Bị ăn: Để lại 1 quân Tốt có hưởng đầy đủ lõi nâng cấp Tốt',
    description: 'Khi bị ăn, quân này lập tức để lại 1 quân Tốt trong phạm vi 1 ô xung quanh (bạn được chọn vị trí ô trống). Quân Tốt này cũng được hưởng đầy đủ hiệu ứng nâng cấp hiện tại của Tốt!',
    flavor: 'Máu của ta rơi xuống sẽ nuôi dưỡng những mầm mống báo thù.',
  })),

  // 18. Khinh thường kẻ yếu (Chỉ xuất hiện ở Xe, Mã, Tượng)
  ...(['r', 'n', 'b'] as PieceType[]).map((pt): Augment => ({
    id: `${pt}_3_contempt_for_weak`,
    pieceType: pt,
    tier: 3,
    name: 'Khinh Thường Kẻ Yếu',
    icon: 'ChevronsRight',
    shortDesc: 'Bỏ qua 1 quân địch trên đường để ăn quân phía sau',
    description: 'Quân cờ có thể bỏ qua 1 quân địch cản đường đầu tiên để lao thẳng tới tiêu diệt quân địch nằm phía sau trên cùng hướng đi!',
    flavor: 'Lũ tép riu không đáng để ta bận tâm, mục tiêu của ta là kẻ đứng sau!',
  })),

  // 19. Gương lừa gạt (Chỉ xuất hiện ở Hậu)
  {
    id: 'q_3_mirror_deception',
    pieceType: 'q',
    tier: 3,
    name: 'Gương Lừa Gạt',
    icon: 'Sparkles',
    shortDesc: 'Tối đa 1 Hậu. Bị ăn / kích hoạt: Phân thân 2 Hậu trong 3 lượt',
    description: 'Tại 1 thời điểm chỉ sở hữu 1 Hậu (chỉ phong hậu khi chưa có Hậu). Kích hoạt hoặc tự kích hoạt khi Hậu bị ăn (hồi chiêu 9 lượt): Tạo thêm 2 Hậu bản sao tồn tại đến hết 3 lượt của đối thủ. Hết 3 lượt, bạn chọn 1 Hậu giữ lại, 2 con còn lại biến mất!',
    flavor: 'Ảo ảnh phân thân khiến kẻ địch hoang mang không biết đâu là bản thể chân chính.',
  },

  // 20. Vòng tay thế thân (Chỉ xuất hiện ở Vua)
  {
    id: 'k_3_substitute_embrace',
    pieceType: 'k',
    tier: 3,
    name: 'Vòng Tay Thế Thân',
    icon: 'Heart',
    shortDesc: 'Khi bị chiếu (5 lần/trận): Tạo Tốt cản chiếu hoặc đổi vị trí với Tốt',
    description: '5 lần mỗi trận khi Vua bị chiếu: Bạn có thể kích hoạt kỹ năng để tạo 1 quân Tốt cản đường chiếu HOẶC chọn 1 quân Tốt đồng minh bất kỳ để lập tức hoán đổi vị trí!',
    flavor: 'Vạn dân trung kiên sẵn sàng lấy thân mình chắn đòn chí mạng cho đấng minh quân.',
  },

  // ==========================================
  // CÁC NÂNG CẤP KHÁC ĐÃ CÓ TỪ TRƯỚC (GIỮ NGUYÊN ĐỂ POOL PHONG PHÚ)
  // ==========================================
  {
    id: 'p_1_stride',
    pieceType: 'p',
    tier: 1,
    name: 'Bước Dài Tiên Phong',
    icon: 'ChevronsUp',
    shortDesc: 'Luôn có thể tiến 2 ô nếu trống',
    description: 'Tất cả quân Tốt có thể tiến 2 ô về phía trước bất cứ lúc nào, miễn là các ô đó hoàn toàn trống.',
    flavor: 'Đoàn quân không bao giờ giảm tốc.',
  },
  {
    id: 'p_1_sidestep',
    pieceType: 'p',
    tier: 1,
    name: 'Đoản Đao Cạnh Sườn',
    icon: 'Scissors',
    shortDesc: 'Có thể ăn quân ở 2 ô ngang liền kề',
    description: 'Tốt có thể ăn quân địch ở ô ngay sát bên cạnh (trái hoặc phải) nếu có quân địch ở đó.',
    flavor: 'Bất thình lình vung kiếm sang hai bên sườn.',
  },
  {
    id: 'p_2_omni_slash',
    pieceType: 'p',
    tier: 2,
    name: 'Lưỡi Hái Đa Hướng',
    icon: 'Crosshair',
    shortDesc: 'Có thể ăn chéo cả lùi về phía sau',
    description: 'Quân Tốt có thể ăn quân theo đường chéo lùi 1 ô (tổng cộng 4 hướng chéo).',
    flavor: 'Không còn góc chết trong thế trận phòng ngự.',
  },
  {
    id: 'p_2_shield',
    pieceType: 'p',
    tier: 2,
    name: 'Khiên Chiến Binh',
    icon: 'ShieldCheck',
    shortDesc: 'Mỗi Tốt được khiên đỡ 1 lần bị ăn đầu tiên',
    description: 'Mỗi quân Tốt bắt đầu với 1 tầng Giáp Khiên. Khi bị ăn lần đầu, giáp vỡ nhưng Tốt vẫn sống sót tại chỗ!',
    flavor: 'Lớp khiên kiên cố đánh bật đòn hiểm.',
  },
  {
    id: 'p_2_early_promotion',
    pieceType: 'p',
    tier: 2,
    name: 'Phong Cấp Thần Tốc',
    icon: 'Award',
    shortDesc: 'Phong cấp ngay khi đến hàng 6 (Trắng) hoặc hàng 3 (Đen)',
    description: 'Tốt chỉ cần tiến tới hàng 6 (với quân Trắng) hoặc hàng 3 (với quân Đen) là đã được phong cấp thành Hậu/Xe/Tượng/Mã!',
    flavor: 'Anh hùng trẻ tuổi lập công sớm nơi tiền tuyến.',
  },
  {
    id: 'p_3_titan_march',
    pieceType: 'p',
    tier: 3,
    name: 'Hành Quân Titan',
    icon: 'Flame',
    shortDesc: 'Tốt phong cấp thành Hậu Hoàng Gia ngay khi ăn quân',
    description: 'Bất kỳ quân Tốt nào ăn được một quân của đối thủ (không phải Tốt) sẽ lập tức phong cấp thành HẬU ngay tại ô đó!',
    flavor: 'Từ binh nhì hóa thần trên chiến trường rực lửa.',
  },
  {
    id: 'n_1_extended_reach',
    pieceType: 'n',
    tier: 1,
    name: 'Vó Ngựa Vươn Xa',
    icon: 'Move',
    shortDesc: 'Thêm khả năng nhảy hình chữ L xa (3x1 ô)',
    description: 'Mã có thêm các lựa chọn di chuyển dạng 3 ô thẳng rồi 1 ô ngang (nhảy xa hơn chữ L thông thường).',
    flavor: 'Những bước nhảy phi thường vượt rào cản.',
  },
  {
    id: 'n_2_pegasus_wings',
    pieceType: 'n',
    tier: 2,
    name: 'Cánh Ngựa Thần Pegasus',
    icon: 'Wind',
    shortDesc: 'Thêm khả năng nhảy 2x2 ô chéo',
    description: 'Mã có thêm nước nhảy chéo 2 ô (nhảy qua quân cản) như một con chim ưng vồ mồi!',
    flavor: 'Sải cánh vút lên không trung bỏ qua mọi ranh giới.',
  },
  // 15. Đánh 1 Được 2 (Chỉ xuất hiện ở Mã, Hậu, Xe, Tượng)
  ...(['n', 'q', 'r', 'b'] as PieceType[]).map((pt): Augment => ({
    id: `${pt}_3_double_trouble`,
    pieceType: pt,
    tier: 3,
    name: 'Đánh 1 Được 2',
    icon: 'Zap',
    shortDesc: '1 lần/lượt: Ăn quân không phải Tốt được đi thêm 1 nước',
    description: '1 lần mỗi lượt khi quân sở hữu nâng cấp này ăn 1 quân không phải Tốt, bạn được quyền đi thêm 1 nước cờ nữa ngay lập tức!',
    flavor: 'Một đòn chuẩn xác mở ra cơ hội vàng xé toạc thế trận đối thủ.',
  })),
  {
    id: 'b_1_prism_step',
    pieceType: 'b',
    tier: 1,
    name: 'Lăng Kính Đổi Màu',
    icon: 'Split',
    shortDesc: 'Có thể đi 1 ô ngang hoặc dọc để chuyển sang ô màu khác',
    description: 'Tượng được quyền đi 1 ô vuông theo hướng ngang hoặc dọc (chuyển đổi giữa ô trắng và ô đen) khi cần thiết.',
    flavor: 'Khúc xạ ánh sáng bẻ cong quỹ đạo thiêng liêng.',
  },
  {
    id: 'b_2_mirror_bounce',
    pieceType: 'b',
    tier: 2,
    name: 'Phản Chiếu Gương Vạn Hoa',
    icon: 'Repeat',
    shortDesc: 'Có thể nảy góc 90 độ khi chạm vào biên bàn cờ',
    description: 'Khi đường di chuyển của Tượng chạm vào mép ngoài bàn cờ, Tượng có thể nảy góc 90 độ và đi tiếp trên đường chéo mới trong cùng 1 nước đi!',
    flavor: 'Ánh sáng phản chiếu tạo ra góc tấn công hiểm hóc bất ngờ.',
  },
  {
    id: 'b_3_phoenix_rebirth',
    pieceType: 'b',
    tier: 3,
    name: 'Phượng Hoàng Tái Sinh',
    icon: 'Flame',
    shortDesc: 'Khi bị ăn, Tượng biến thành quả trứng và hồi sinh sau 2 lượt',
    description: 'Khi Tượng bị tiêu diệt, nó để lại "Quả Cầu Lửa". Sau 2 lượt của bạn, quả cầu nở ra hồi sinh Tượng nguyên vẹn!',
    flavor: 'Từ đống tro tàn ngút lửa, phượng hoàng lại vút bay kiêu hãnh.',
  },
  {
    id: 'r_1_bulwark',
    pieceType: 'r',
    tier: 1,
    name: 'Tường Thành Thép',
    icon: 'Shield',
    shortDesc: 'Không thể bị chiếu hoặc ăn bởi quân Tốt và Tượng',
    description: 'Xe hoàn toàn miễn nhiễm với các đòn đánh đến từ quân Tốt và Tượng của đối phương.',
    flavor: 'Bức tường thành kiên cố cười nhạo mọi mũi tên và gậy phép.',
  },
  {
    id: 'r_2_swap_castle',
    pieceType: 'r',
    tier: 2,
    name: 'Dịch Chuyển Pháo Đài',
    icon: 'ArrowLeftRight',
    shortDesc: 'Có thể đổi chỗ tức thì với Xe còn lại hoặc Hậu',
    description: 'Xe có thể dùng nước đi của mình để hoán đổi vị trí lập tức với quân Xe còn lại hoặc quân Hậu trên bàn cờ.',
    flavor: 'Ma trận không gian liên kết các trọng điểm phòng thủ.',
  },
  {
    id: 'r_3_dreadnought_rook',
    pieceType: 'r',
    tier: 3,
    name: 'Pháo Đài Di Động Dreadnought',
    icon: 'ShieldAlert',
    shortDesc: 'Xe sở hữu thêm toàn bộ bước nhảy của Mã',
    description: 'Xe vừa có tầm bay thẳng vô tận của Xe, vừa có thể nhảy chữ L qua đầu chướng ngại vật như một con Mã khổng lồ!',
    flavor: 'Cỗ máy chiến tranh toàn năng tối thượng.',
  },
  {
    id: 'q_1_graceful_step',
    pieceType: 'q',
    tier: 1,
    name: 'Bước Đi Kiêu Sa',
    icon: 'Feather',
    shortDesc: 'Có thể nhảy qua 1 quân đồng minh đầu tiên',
    description: 'Hậu có thể lướt xuyên qua 1 quân cờ đồng minh đầu tiên nằm trên đường di chuyển thẳng hoặc chéo.',
    flavor: 'Thanh thoát lướt qua hàng ngũ quân đội.',
  },
  {
    id: 'q_2_royal_swap',
    pieceType: 'q',
    tier: 2,
    name: 'Hoán Vị Bóng Đêm Hoàng Gia',
    icon: 'ArrowLeftRight',
    shortDesc: 'Có thể đổi chỗ với bất kỳ quân đồng minh nào trên bàn cờ',
    description: 'Hậu có thể chọn 1 quân đồng minh bất kỳ ở bất cứ đâu trên bàn cờ và lập tức hoán đổi vị trí với quân đó!',
    flavor: 'Bậc thầy ảo thuật đánh lừa toàn bộ sự chú ý của quân thù.',
  },
  {
    id: 'q_3_mayhem_tempest',
    pieceType: 'q',
    tier: 3,
    name: 'Bão Tố Mayhem Toàn Năng',
    icon: 'Zap',
    shortDesc: 'Hậu sở hữu thêm tất cả nước nhảy chữ L của Mã',
    description: 'Hậu sở hữu sự kết hợp hoàn hảo giữa Xe + Tượng + MÃ! Có thể nhảy vượt mọi chướng ngại vật theo hình chữ L.',
    flavor: 'Cơn thịnh nộ bão tố xé toạc mọi giới hạn luật lệ cờ vua.',
  },
  {
    id: 'k_1_imperial_step',
    pieceType: 'k',
    tier: 1,
    name: 'Bước Chân Đế Vương',
    icon: 'Footprints',
    shortDesc: 'Vua có thể di chuyển 2 ô theo các hướng thẳng',
    description: 'Vua có thể đi 2 ô theo hướng ngang hoặc dọc nếu các ô đó trống và không bị đối phương kiểm soát.',
    flavor: 'Từng bước đi của bậc đế vương đều đĩnh đạc và uy nghiêm.',
  },
  {
    id: 'k_2_slayer_king',
    pieceType: 'k',
    tier: 2,
    name: 'Trảm Tướng Tầm Xa',
    icon: 'Swords',
    shortDesc: 'Vua có thể ăn quân địch ở khoảng cách 2 ô',
    description: 'Vua có thể vung bảo kiếm tiêu diệt 1 quân địch cách xa 2 ô theo đường thẳng hoặc chéo mà không bị quân cản làm vướng!',
    flavor: 'Thanh bảo kiếm hoàng gia chém đứt đầu tướng giặc từ xa.',
  },
  // 21. Khiên Vàng Thượng Giới (Bậc 1 - Vua)
  {
    id: 'k_1_celestial_shield',
    pieceType: 'k',
    tier: 1,
    name: 'Khiên Vàng Thượng Giới',
    icon: 'Shield',
    shortDesc: 'Vua không thể bị chiếu bởi Tốt',
    description: 'Hào quang thần thánh bảo vệ Vua: Vua hoàn toàn miễn nhiễm và không thể bị chiếu bởi quân TỐT của đối phương!',
    flavor: 'Hào quang hộ mệnh đẩy lùi lưỡi giáo của đám binh tốt.',
  },
  // 22. Khiên Vàng Thượng Giới + (Bậc 2 - Vua)
  {
    id: 'k_2_celestial_shield_plus',
    pieceType: 'k',
    tier: 2,
    name: 'Khiên Vàng Thượng Giới +',
    icon: 'ShieldCheck',
    shortDesc: 'Vua không thể bị chiếu bởi Tốt và Xe',
    description: 'Khiên hộ thể được gia cố sức mạnh thiên giới: Vua hoàn toàn miễn nhiễm và không thể bị chiếu bởi quân TỐT và quân XE của đối phương!',
    flavor: 'Ngay cả pháo đài thép kiên cố cũng không thể xuyên thủng lớp phòng ngự thiên đình.',
  },
  // 23. Khiên Vàng Thượng Giới ++ (Bậc 3 - Vua)
  {
    id: 'k_3_celestial_shield_plus_plus',
    pieceType: 'k',
    tier: 3,
    name: 'Khiên Vàng Thượng Giới ++',
    icon: 'ShieldAlert',
    shortDesc: 'Vua không thể bị chiếu bởi Tốt, Xe, Mã và Tượng',
    description: 'Pháo đài kim cang tối thượng bất khả xâm phạm: Vua hoàn toàn miễn nhiễm và không thể bị chiếu bởi TỐT, XE, MÃ và TƯỢNG của đối phương! (Chỉ Hậu đối phương mới có thể đe dọa Vua).',
    flavor: 'Đấng chí tôn sừng sững giữa chiến trường, chỉ có bậc nữ vương mới xứng tầm đối đầu.',
  },
];
