// @ts-nocheck
import React, { useState, useEffect, useCallback, useRef, useMemo, useReducer } from 'react';
import { motion, AnimatePresence } from 'motion/react';

// --- CẤU HÌNH PHIÊN BẢN MODEL ---
// Quay xe về bản Stable quốc dân 2.5 Flash
const GEMINI_MODEL_ID = "gemini-2.5-flash";

import InitialScreen from './components/InitialScreen';
import UpdateLogModal from './components/UpdateLogModal';
import ApiSetupModal from './components/ApiSetupModal';
import LoadGameModal from './components/LoadGameModal';
import { SYSTEM_RULES } from './systemrules';
import { 
  User, 
  BookOpen, 
  MessageSquare, 
  Globe, 
  Trophy, 
  Info, 
  Zap, 
  Backpack, 
  Plus, 
  Minimize2,
  X,
  Edit2,
  Trash2,
  Search,
  ChevronDown,
  ChevronUp,
  Maximize2
} from 'lucide-react';

// --- Constants & Game Data ---

const PLAYER_PERSONALITIES = [
    'Tùy chỉnh...',
    "Dũng Cảm, Bộc Trực", "Thận Trọng, Đa Nghi", "Lạnh Lùng, Ít Nói", "Hài Hước, Thích Trêu Chọc",
    "Nhân Hậu, Vị Tha", "Trầm Tính, Thích Quan Sát", "Nhút Nhát, Hay Lo Sợ", "Tò Mò, Thích Khám Phá",
    "Trung Thành, Đáng Tin Cậy", "Lãng Mạn, Mơ Mộng", "Thực Dụng, Coi Trọng Lợi Ích", "Chính Trực, Ghét Sự Giả Dối",
    "Hoài Nghi, Luôn Đặt Câu Hỏi", "Lạc Quan, Luôn Nhìn Về Phía Trước", "Lý Trí, Giỏi Phân Tích",
    "Nghệ Sĩ, Tâm Hồn Bay Bổng", "Thích Phiêu Lưu, Không Ngại Mạo Hiểm", "Cẩn Thận Từng Chi Tiết, Cầu Toàn",
    "Hào Sảng, Thích Giúp Đỡ Người Khác", "Kiên Định, Không Dễ Bỏ Cuộc", "Khiêm Tốn, Không Khoe Khoang",
    "Sáng Tạo, Nhiều Ý Tưởng Độc Đáo", "Mưu Mẹo, Gian Xảo", "Tham Lam, Ích Kỷ", "Khó Lường, Bí Ẩn", 
    "Nóng Nảy, Liều Lĩnh", "Kiêu Ngạo, Tự Phụ", "Đa Sầu Đa Cảm, Dễ Tổn Thương", "Cố Chấp, Bảo Thủ", 
    "Lười Biếng, Thích Hưởng Thụ", "Ghen Tị, Hay So Sánh", "Thù Dai, Khó Tha Thứ", "Ba Phải, Không Có Chính Kiến"
];

const changelogData = [
    {
        version: "17.4.0 (Tiến Hóa Tính Cách & Radar Fix)",
        date: "05/05/2026",
        changes: [
            { type: "AI", text: "Tiến Hóa Tính Cách (Personality Evolution): Phá vỡ gông cùm tính cách tượng đá. NPC giờ đây sẽ trưởng thành và thay đổi tính cách dựa trên tình cảm (VD: Từ lạnh lùng tàn nhẫn thành dung túng, yêu chiều Main). AI sẽ tự động xuất thẻ cập nhật tính cách mà không làm mất đi bản chất gốc." },
            { type: "FIX", text: "Trị bệnh Radar Trạng Thái: Sửa lỗi Radar không nhận diện được các thẻ Trạng thái (Buff/Debuff) do AI viết sai tên lệnh. Giờ đây mọi thẻ Trạng thái đều hiển thị icon 🔴🟡🟢 rực rỡ." }
        ]
    },
    {
        version: "17.3.8 (Bức Tường Băng Giá - Anti-Simp)",
        date: "05/04/2026",
        changes: [
            { type: "AI", text: "Trị bệnh 'Dễ Dãi & Lệ Thuộc': Đập nát tư duy chiều chuộng người chơi của AI. Khi đụng chạm thân thể NPC lúc chưa đủ tình cảm, NPC (đặc biệt là dạng lạnh lùng, kiêu ngạo) sẽ phản ứng bằng sự KHINH BỈ, TỨC GIẬN, TÁT, thay vì 'đỏ mặt rung động'." },
            { type: "FIX", text: "Cấm kịch bản 'Ngược luyến': Khóa vĩnh viễn văn mẫu 'cơ thể thành thật / sinh ra cảm giác dựa dẫm' đối với các nữ cường nhân. Tình cảm phải đi lên từ sự tôn trọng, không phải từ sự áp đảo thể xác." }
        ]
    },
    {
        version: "17.3.7 (Phân Tách Tri Thức - OOC vs IC)",
        date: "25/04/2026",
        changes: [
            { type: "AI", text: "Chống Đọc Lén Kịch Bản: Sửa lỗi Main đột nhiên biết tên tuổi, gia thế của NPC lạ mặt khi người chơi dùng tính năng (Ghi chú:...). AI giờ đã hiểu: Ghi chú là tài liệu nội bộ dành cho hệ thống, Main tuyệt đối không được biết những thông tin này cho đến khi tự mình khám phá." }
        ]
    },
    {
        version: "17.3.6 (Bịt Mắt Main - Chống Toàn Tri Kép)",
        date: "23/04/2026",
        changes: [
            { type: "AI", text: "Trị bệnh Toàn Tri của Main: Khóa triệt để khả năng 'nhìn thấu hồng trần' của người chơi. Main không thể tự nhiên biết gia thế, bí mật của người lạ mới gặp, cũng như KHÔNG THỂ biết người ở đầu dây điện thoại bên kia đang làm gì hay nghĩ gì nếu không có kỹ năng đặc thù." }
        ]
    },
    {
        version: "17.3.5 (Vá Lỗi Radar & Mù Thông Tin)",
        date: "22/04/2026",
        changes: [
            { type: "FIX", text: "Phục hồi Radar Quét Thẻ: Trị bệnh bấm vào là tắt ngúm do lỗi code. Radar giờ đã sống lại, ép AI nôn thẻ dứt khoát." },
            { type: "AI", text: "Luật Mù Thông Tin (Anti-Omniscience): Bịt mắt NPC trong Băng Hình (Interlude). Khai tử thói quen NPC ở xa nghìn dặm mà vẫn biết Main đang làm gì trong phòng kín." },
            { type: "FIX", text: "Nâng Cấp Danh Hiệu: Ép AI khi xuất thẻ TITLE_ACQUIRED và TITLE_UPDATED BẮT BUỘC phải điền Tác Dụng (Effect), không được để trống khiến danh hiệu bị tụt cấp." }
        ]
    },
    {
        version: "17.3.4 (Hoàn Thiện Danh Hiệu)",
        date: "21/04/2026",
        changes: [
            { type: "FIX", text: "Vá lỗ hổng Máy Xén: Khai báo thẻ [TITLE_UPDATED] vào bộ quét để hệ thống nhận diện và tiến hóa danh hiệu." },
            { type: "AI", text: "Kỷ luật Danh Hiệu: Ép AI khi xuất thẻ Danh Hiệu bắt buộc phải ghi rõ Tác Dụng (Effect), Khu vực, Phe phái, chấm dứt tình trạng Danh hiệu bị trống thông tin." }
        ]
    },
    {
        version: "17.3.1 (Vá Lỗi Vùng Cấm & Ký Sinh)",
        date: "19/04/2026",
        changes: [
            { type: "FIX", text: "Trị lỗi Ký Sinh Dữ Liệu: Sửa lỗi khi mở hồ sơ NPC này thì Vùng cấm đạo đức (Boundaries) của NPC trước bị dính sang. UI giờ đây làm sạch triệt để mọi dữ liệu khi chuyển đổi NPC." },
            { type: "FIX", text: "Sửa Lỗi Mù Vùng Cấm: Sửa lỗi AI đã tạo xong Vùng cấm nhưng UI không chịu hiển thị. Nút 'Ma Thuật' (Khởi tạo tự động) giờ đây cũng ép AI phải thiết kế luôn Vùng Cấm, Mục Tiêu và Niềm Tin cho NPC khởi đầu." }
        ]
    },
    {
        version: "17.3.0 (Thăng Cấp Uy Danh)",
        date: "18/04/2026",
        changes: [
            { type: "AI", text: "Tiến hóa Danh hiệu: AI giờ đây đã biết nâng cấp Danh hiệu (Uy Danh). Khi danh tiếng của bạn vang xa hơn (từ trường học ra toàn quốc) hoặc tính chất tàn bạo hơn, AI sẽ tự động xuất thẻ [TITLE_UPDATED] để mở rộng khu vực ảnh hưởng (Scope) hoặc mức độ khiếp sợ (Tone)." }
        ]
    },
    {
        version: "17.2.9 (Chống Tiên Tri Xưng Hô)",
        date: "17/04/2026",
        changes: [
            { type: "AI", text: "Trị bệnh Tiên Tri (Anti-Prophecy): Khắc phục lỗi AI đọc lướt lệnh khiến NPC biết trước tương lai. Giờ đây, nếu người chơi dự định đổi xưng hô ở cuối hành động, NPC VẪN PHẢI giữ nguyên xưng hô cũ trong suy nghĩ/ký ức ở phần đầu hành động. Tuyệt đối cấm nhảy cóc thời gian." }
        ]
    },
    {
        version: "17.2.8 (Tảng Băng Trôi & Bảo Toàn Xưng Hô)",
        date: "16/04/2026",
        changes: [
            { type: "AI", text: "Khắc phục Lộ Suy Nghĩ: Hủy bỏ việc ép AI viết toẹt suy nghĩ của NPC vào dấu *...* gây mất tự nhiên. Thay vào đó, ép AI dùng nguyên lý 'Tảng Băng Trôi', bộc lộ nội tâm NPC qua ánh mắt, nhịp thở và hành động vi mô." },
            { type: "FIX", text: "Trị bệnh 'Ép Duyên' Xưng Hô: CẤM tuyệt đối NPC tự xưng 'Anh/Em' trong suy nghĩ hay lời thoại khi chưa tới mức độ tình cảm phù hợp hoặc chưa được người chơi cho phép. Xưng hô phải giữ đúng sự xa cách ban đầu." }
        ]
    },
    {
        version: "17.2.7 (Đại Thác Chữ - Novelist Pacing)",
        date: "15/04/2026",
        changes: [
            { type: "AI", text: "Trị bệnh Tóm Tắt (Anti-Summarize): Ép AI từ bỏ thói quen tóm tắt hành động dài của người chơi thành 1-2 câu. Giờ đây AI BẮT BUỘC phải bóc tách từng hành động nhỏ, bôi thêm miêu tả tâm lý, môi trường để giãn nở văn bản." },
            { type: "IMPROVE", text: "Nâng hạn mức từ vựng: Đẩy giới hạn yêu cầu từ 800 chữ lên 1500 - 2500 chữ (8-10 đoạn văn lớn), mang lại cảm giác đọc trọn vẹn một chương tiểu thuyết thực thụ sau mỗi lượt lựa chọn." }
        ]
    },
    {
        version: "17.2.6 (Băng Hình Tuyệt Đối)",
        date: "14/04/2026",
        changes: [
            { type: "FIX", text: "Trị tận gốc Lộ Tag Băng Hình: Nâng cấp AI để tự động chẻ nhỏ các Băng hình bị lồng ghép (AI viết Băng hình mới khi chưa đóng Băng hình cũ). Bao dung cả lỗi AI quên dấu hai chấm (VD: [INTERLUDE Type=Daily])." },
            { type: "FIX", text: "Làm Sạch Ngoặc Kép: Tự động là phẳng mọi dấu ngoặc kép cong thông minh do AI tự tạo để hệ thống render UI hoạt động mượt mà." }
        ]
    },
    {
        version: "17.2.4 (Thấu Thị Nhân Tâm)",
        date: "12/04/2026",
        changes: [
            { type: "AI", text: "Hiển thị Nội tâm NPC: Trị bệnh 'Giấu nghề' của AI. Ký ức và ấn tượng của NPC không chỉ được lưu ngầm vào hệ thống nữa, mà BẮT BUỘC phải được AI miêu tả trực tiếp ra mạch truyện (bọc trong dấu *...*) để người chơi cảm nhận được ngay sự thay đổi tâm lý." }
        ]
    },
    {
        version: "17.2.3 (Visual Novel UI 2.0)",
        date: "11/04/2026",
        changes: [
            { type: "FIX", text: "Trị lỗi Lộ Code Chuyển Cảnh: Khắc phục triệt để tình trạng thẻ SCENE_HEADER bị rớt ra ngoài thành mã code thô khi AI lồng nó vào trong các cảnh Băng Hình (Interlude)." },
            { type: "UI", text: "Chuyển Cảnh Đa Tầng: Nâng cấp hệ thống hiển thị thời gian. Giờ đây bất kể AI xuất 1 hay nhiều thẻ thời gian, trong hay ngoài Băng hình, UI chuyển cảnh tuyệt đẹp vẫn sẽ được chèn vào đúng vị trí một cách mượt mà." }
        ]
    },
    {
        version: "17.2.2 (Sắc Thái & Chuẩn Hóa)",
        date: "03/04/2026",
        changes: [
            { type: "FIX", text: "Chuẩn hóa Giao diện: Khắc phục lỗi chữ thường/chữ hoa lộn xộn trên thanh trạng thái. Mọi thẻ hiển thị giờ đây đều được tự động Viết Hoa Chữ Cái Đầu (Title Case) cực kỳ gọn gàng." },
            { type: "AI", text: "Kỷ Luật Trạng Thái: Ép AI đặt tên trạng thái ngắn gọn theo chuẩn Game RPG (2-4 chữ), cấm đặt tên kiểu hành văn tấu hài. Buộc AI phải tự giác dọn rác (xóa trạng thái Đói/Mệt sau khi ăn/ngủ)." },
            { type: "IMPROVE", text: "Bức Tường Ngữ Cảnh (Anti-Modern-Tone): Nâng cấp lệnh hành văn cho các bối cảnh Cổ Đại/Tu Tiên. Đưa vào danh sách cấm tuyệt đối các từ ngữ hiện đại, từ mượn phương Tây, ép AI giữ vững không khí sương máu giang hồ." }
        ],
    },
    {
        version: "17.2.1 (Uy Danh Thức Tỉnh)",
        date: "03/04/2026",
        changes: [
            { type: "FIX", text: "Vá lỗ hổng 'Mù Danh Hiệu': Sửa lỗi AI không nhìn thấy Danh hiệu/Uy danh của người chơi. Giờ đây NPC sẽ thực sự phản ứng với danh tiếng của bạn." },
            { type: "UI", text: "Tương tác Danh Hiệu: Tên Danh Hiệu xuất hiện trong cốt truyện giờ đây đã có thể click vào để xem chi tiết giống như các thẻ Lore khác." },
            { type: "IMPROVE", text: "Radar Quét Lỗi: Bổ sung mục quét Danh Hiệu/Uy Danh vào Radar để ép AI nhả thẻ nếu lỡ quên ghi nhận chiến tích của người chơi." }
        ],
    },
    {
        version: "17.2.0 (Kỷ Nguyên Khắc Nghiệt - Hardcore Sandbox)",
        date: "08/04/2026",
        changes: [
            { type: "AI", text: "Thẩm Định Mưu Kế 3 Bước (Anti-Yes-Man): Xóa sổ Bàn Tay Vàng. Mọi mưu kế (tẩy não, ép hôn, ly gián) sẽ bị AI soi xét qua 3 màng lọc: Thực lực/Đạo cụ thực tế, IQ của NPC, và Chênh lệch thế lực. 'Tay không bắt giặc' sẽ gánh hậu quả thảm khốc." },
            { type: "IMPROVE", text: "Chống NTR & Đạo Đức Sắt: Phá vỡ việc AI tự làm xấu hình ảnh chồng/vợ NPC để làm nền cho Main. Tán tỉnh gái có chồng/trai có vợ sẽ bị coi là xúc phạm nặng nề và sinh thù hận." },
            { type: "FIX", text: "Phân định Ân Nghĩa vs Tình Yêu: Cứu mạng tạo ra sự biết ơn tột độ (nợ mạng), có thể chết thay, nhưng KHÔNG bẻ cong đạo đức hay bán rẻ thân xác. Ép buộc ân nhân sẽ sinh ra sự khinh bỉ." },
            { type: "AI", text: "Giằng xé & Giải thoát nội tâm: NPC trung trinh nếu lỡ rung động sẽ lảng tránh hoặc tự sát bảo toàn danh tiết. Người chơi BẮT BUỘC phải tạo ra 'Lối thoát đạo đức' (VD: vạch trần sự phản bội của đối phương) để NPC thực sự dứt tình." },
            { type: "IMPROVE", text: "Mưa Dầm Thấm Lâu (Slow-Burn): Cấm tuyệt đối 'tiếng sét ái tình' vô lý. Mọi quan hệ phải xây đắp từ từ, NGOẠI TRỪ 'Ngoại Lệ Định Mệnh' (Mị lực ngút trời, Duyên tiền kiếp, hoặc Sinh tử bi tráng)." }
        ],
    },
    {
        version: "17.1.6 (Time Engine & Visual Novel UI)",
        date: "06/04/2026",
        changes: [
            { type: "NEW", text: "Động Cơ Thời Gian (Time Engine): Lắp đặt hệ thống định vị thời gian thực. AI giờ đây BẮT BUỘC phải khai báo Thời gian, Ngày tháng, Địa điểm, Thời tiết và Bầu không khí ở ngay đầu mỗi lượt truyện." },
            { type: "UI", text: "Giao Diện Khung Cảnh (Scene Header): Trình bày các thông số Không/Thời gian thành một dải thẻ (Pill) tuyệt đẹp mang đậm phong cách Visual Novel ở ngay trên đoạn văn diễn biến." },
            { type: "FIX", text: "Trị Bệnh Mù Thời Gian: Bằng cách lưu vết Scene Header vào lịch sử, AI giờ đã biết đếm ngày tháng đàng hoàng, chấm dứt chuỗi ngày tả 'Năm 1, Tháng 1' ở bối cảnh thế kỷ 21." }
        ],
    },
    {
        version: "17.1.5 (Moral Veto - Bức Tường Đạo Đức)",
        date: "05/04/2026",
        changes: [
            { type: "AI", text: "Quyền Phủ Quyết Đạo Đức (Moral Veto): Bổ sung trường dữ liệu [Giới Hạn/Đạo Đức] cho mọi NPC. Đây là ranh giới TỐI CAO. AI giờ đây hiểu rằng: Dù NPC có yêu Main đến mức 'Phụ thuộc' hay 'Say đắm', họ VẪN SẼ PHẢN KHÁNG tột độ nếu Main yêu cầu những thứ vượt qua Giới hạn đạo đức/tôn nghiêm của họ." },
            { type: "IMPROVE", text: "Nâng cấp Hồ sơ NPC: Thêm ô 'Giới hạn (Boundaries)' vào mục Sửa NPC. AI tạo Lore tự động cũng sẽ tự phân tích và điền các ranh giới không thể xâm phạm cho từng nhân vật." },
            { type: "FIX", text: "Trị tận gốc bệnh Phụ thuộc = Nô lệ: Chặn đứng hoàn toàn luồng tư duy đánh đồng 'Tình cảm cao' với 'Mất nhân quyền' của LLM." }
        ],
    },
    {
        version: "17.1.4 (Kink vs Mind-Break Nuance)",
        date: "04/04/2026",
        changes: [
            { type: "AI", text: "Trí tuệ Tình dục (Kink vs Mind-Break): Dạy AI phân biệt rạch ròi giữa 'Tình thú Roleplay' (vợ chồng gọi nhau là chủ nhân/nô tì để tăng hưng phấn, mắt vẫn tỉnh táo tinh nghịch) và 'Tẩy não/Mind-break' (mắt lờ đờ, mất nhân cách, chỉ biết xin xỏ)." },
            { type: "IMPROVE", text: "In-Character 18+ (MAX Độ Khó): Ép NPC phải giữ vững thiết lập tính cách ngay cả khi đang ân ái. Nữ lạnh lùng sẽ cắn môi kìm nén, ngạo kiều sẽ khẩu thị tâm phi. Cấm tiệt việc ngủ xong là biến thành búp bê rên rỉ rập khuôn." },
            { type: "FIX", text: "Cấm Mind-Break Tự Phát: Khóa vĩnh viễn văn mẫu 'Nô lệ tình dục vô hồn' trừ khi người chơi chủ động dùng dị năng Thôi miên/Thao túng tâm lý, hoặc NPC có sẵn tag BDSM hạng nặng." }
        ],
    },
    {
        version: "17.1.3 (Iron Fortress & Anti-Mind-Break)",
        date: "03/04/2026",
        changes: [
            { type: "IMPROVE", text: "Độ Khó Cưa Cẩm (Iron Fortress): Tặng quà, nói lời ngọt ngào sẽ KHÔNG CÒN tác dụng tức thời với các NPC lạnh lùng, kiêu ngạo, hay đa nghi. Khai tử việc NPC 'dễ dãi đỏ mặt' chỉ vì vài câu thả thính." },
            { type: "AI", text: "Dư Âm Tình Một Đêm: Cập nhật logic xử lý sau ONS (One Night Stand). Gặp lại nhau sẽ có sự gượng gạo, cảnh cáo, hoặc né tránh tùy tính cách. Tình cảm có thể phát triển thành tình yêu, nhưng phải dựa trên thử thách sinh tử hoặc thấu hiểu nội tâm, chứ không phải dựa vào việc 'ngủ thêm vài lần'." },
            { type: "FIX", text: "Chống Nô Lệ Hóa (Anti-Mind-Break): Dập tắt hội chứng bệnh hoạn của AI. Các NPC có tính cách bình thường, chính trực, trung trinh DÙ CÓ ÂN ÁI bao nhiêu lần cũng TUYỆT ĐỐI KHÔNG tự động hạ mình gọi main là 'Chủ nhân' hay cư xử như thú cưng. (Trừ khi họ có sẵn tag Dâm đãng/BDSM)." }
        ],
    },
    {
        version: "17.1.2 (Lust vs Love)",
        date: "02/04/2026",
        changes: [
            { type: "AI", text: "Phân biệt Tình Dục và Tình Yêu (Anti-Instant-Love): Trị dứt điểm bệnh 'ngủ xong là yêu'. AI giờ đây hiểu khái niệm 'Tình một đêm', 'Giao dịch', hoặc 'Tai nạn do say xỉn/trúng độc'." },
            { type: "IMPROVE", text: "Phản ứng Hậu 18+: Nhấn mạnh tính cách NPC sau khi quan hệ. Kẻ lạnh lùng/kiêu ngạo sau tình một đêm sẽ giữ đúng bản chất (lạnh nhạt bỏ đi, hối hận, ném tiền) thay vì tự động biến thành người tình ngoan ngoãn." }
        ],
    },
    {
        version: "17.1.1 (Memory Unleashed & Anti-Amnesia)",
        date: "01/04/2026",
        changes: [
            { type: "AI", text: "Tháo Gông Bộ Nhớ (Memory Unleashed): Nâng cấp trí nhớ ngắn hạn của AI từ 2 lượt lên 5 lượt chat gần nhất. Khả năng liên kết mạch cảm xúc và bối cảnh tăng vượt trội." },
            { type: "FIX", text: "Trị Bệnh Não Cá Vàng: Bơm trực tiếp 5 đoạn truyện và 5 Chương tóm tắt gần nhất vào Prompt (cũ là 3). Bổ sung màng lọc ép AI khi tóm tắt phải bảo toàn bối cảnh gốc, chấm dứt tình trạng ngáo ngơ ảo giác ra 'Hệ thống' hay 'Tu tiên' ở bối cảnh Đô thị Đời thực." }
        ],
    },
    {
        version: "17.1.0 (Living World & NPC Autonomy)",
        date: "31/03/2026",
        changes: [
            { type: "AI", text: "Thế Giới Sống (Interruption Protocol): Xóa bỏ thói quen 'Tua nhanh vô hồn'. Khi bạn bế quan/rèn luyện quá lâu, các NPC quan tâm/thù ghét bạn sẽ chủ động tìm đến phá cửa, gõ cửa hỏi han hoặc ám sát tùy theo tính cách của họ." },
            { type: "IMPROVE", text: "Bức Tường Đạo Đức (Moral Boundaries): NPC giờ đây không còn là những cỗ máy 'dễ dãi' chờ bạn cưa cẩm. Những NPC có tính cách gia giáo, chính trực, hoặc đã có người yêu sẽ BẮT BUỘC từ chối thẳng thừng các lời mời đi chơi riêng hay về nhà." },
            { type: "IMPROVE", text: "Leo thang phản kháng (Escalation): Nếu người chơi cố chấp cưa cẩm/đụng chạm NPC khi chưa đủ điểm tình cảm, NPC sẽ chuyển từ từ chối khéo sang cảnh cáo gay gắt, và cuối cùng là tát/báo cảnh sát/rút vũ khí tấn công." }
        ],
    },
];

const parseKeyValueString = (kvString) => {
    const result = {};
    // SỬA LỖI (V11.1.0): Chuẩn hóa dấu ngoặc kép "thông minh" (Smart Quotes) thành ngoặc kép chuẩn
    // AI thường tự động biến đổi " thành “ hoặc ” khi viết văn dài.
    const normalizedString = kvString
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/[\u2018\u2019]/g, "'");

    // Regex này hỗ trợ cả dấu ngoặc kép, ngoặc đơn, hoặc không có ngoặc
    // SỬA LỖI (V11.0.0): Thay thế dấu chấm (.) bằng [^]*? để hỗ trợ match chuỗi đa dòng (newline)
    const regex = /([a-zA-Z0-9_]+)\s*=\s*(?:"([^]*?)"|'([^]*?)'|([^"'\s]+))/g;
    let match;

    while ((match = regex.exec(normalizedString)) !== null) {
        const key = match[1];
        // Giá trị có thể nằm ở group 2 (ngoặc kép), 3 (ngoặc đơn), hoặc 4 (không ngoặc)
        const value = match[2] || match[3] || match[4] || '';
        const trimmedValue = value.trim();

        // Tự động chuyển đổi kiểu dữ liệu
        if (trimmedValue.toLowerCase() === 'true') {
            result[key] = true;
        } else if (trimmedValue.toLowerCase() === 'false') {
            result[key] = false;
        // Sửa lỗi (v10.0.6): Ưu tiên kiểm tra số nguyên trước
        } else if (/^\d+$/.test(trimmedValue) && !isNaN(parseInt(trimmedValue, 10))) {
             result[key] = parseInt(trimmedValue, 10);
        } else if (/^\d+(\.\d+)?$/.test(trimmedValue) && !isNaN(parseFloat(trimmedValue))) {
            result[key] = parseFloat(trimmedValue);
        } else {
            result[key] = trimmedValue;
        }
    }
    return result;
};

// (MỚI V11.3.0) Hàm helper lấy giá trị key an toàn & khoan dung chính tả (Fuzzy Parsing)
const getNcProp = (obj, keyName) => {
    if (!obj) return undefined;
    const lowerKey = keyName.toLowerCase();
    
    // 1. Tìm khớp hoàn toàn (không phân biệt hoa thường)
    let foundKey = Object.keys(obj).find(k => k.toLowerCase() === lowerKey);
    
    // 2. Tìm kiếm du di (Fuzzy match) cho các lỗi lười/chính tả phổ biến của AI
    if (!foundKey) {
        foundKey = Object.keys(obj).find(k => {
            const kLower = k.toLowerCase();
            // AI hay viết thừa số nhiều (VD: Descriptions, Tags, Levels, Emotions)
            if (kLower === lowerKey + 's' || kLower + 's' === lowerKey) return true;
            // AI viết tắt (VD: Desc thay cho Description)
            if (lowerKey === 'description' && (kLower === 'desc' || kLower === 'mota' || kLower === 'newdescription' || kLower === 'new_description')) return true;
            if (lowerKey === 'level' && (kLower === 'newlevel' || kLower === 'new_level')) return true;
            if (lowerKey === 'name' && (kLower === 'newname' || kLower === 'new_name')) return true;
            return false;
        });
    }
    
    return foundKey ? obj[foundKey] : undefined;
};

// (MỚI V14.11) Hàm lột sạch dấu Tiếng Việt để so sánh tên và từ khóa cực mạnh
const removeVietnameseAccents = (str) => {
    if (!str) return "";
    return str
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D");
};

// [MỚI] HÀM ÉP VIẾT HOA CHỮ CÁI ĐẦU TIÊN TỪNG TỪ (Title Case)
const toTitleCase = (str) => {
    if (!str) return "";
    return str.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

/**
 * Giải mã (De-obfuscate) văn bản đầu ra của AI.
 */
function processNarration(text) {
    if (!text) return "";
    let cleanText = text;

    // 0. (FIX V11.3.0) Cạo sạch các tiêu đề Markdown do AI tự bịa ra
    cleanText = cleanText.replace(/^#{1,6}\s+.*$/gm, ''); 
    // Xóa các cụm rào đón như "**Phần truyện:**", "**Câu chuyện:**", "**Hành động:**"
    cleanText = cleanText.replace(/^\*\*(Phần|Truyện|Lựa chọn|Câu chuyện|Tiếp tục|Hành động).*?\*\*:?\s*/gim, '');
    cleanText = cleanText.trim();

    // 1. Xử lý các từ bị mã hóa trong ngoặc vuông: [k-i-ế-m] -> kiếm, [Elisa] -> Elisa
    // Regex này tìm các cụm [...] và loại trừ các thẻ lệnh hệ thống (thường viết HOAVÀCÓDẤUGẠCH_)
    cleanText = cleanText.replace(/\[([^\]]+)\]/g, (match, content) => {
        // Nếu là thẻ lệnh hệ thống (VD: MEMORY_ADD: ..., LORE_NPC: ...), giữ nguyên
        // Nhận diện: Bắt đầu bằng chữ HOA, có thể có _, và theo sau là : hoặc kết thúc chuỗi, hoặc chứa dấu = (cho tham số)
        if (/^[A-Z_]+(:|$|=)/.test(content) || content.includes('="')) return match;
        
        // Nếu không phải thẻ lệnh (ví dụ: [Elisa], [k-i-ế-m]), xóa ngoặc và xóa dấu gạch ngang bên trong
        return content.replace(/-/g, '');
    });

    // 2. (FIX V10.6.1): Bảo vệ các hậu tố danh xưng tiếng Nhật (-chan, -san, -kun...) trước khi xóa gạch ngang.
    // Sử dụng kỹ thuật Tokenization đơn giản để tránh Regex Lookbehind phức tạp gây lỗi trên Safari/Mobile cũ.
    
    const protectedTerms = [];
    // Regex tìm: Chữ cái + Dấu gạch ngang + Hậu tố (chan/san/kun/sama/dono/senpai/kohai/sensei) + Kết thúc từ
    cleanText = cleanText.replace(/([\p{L}])-(chan|san|kun|sama|dono|senpai|kohai|sensei)\b/gui, (match) => {
        protectedTerms.push(match);
        return `__PROTECTED_HONORIFIC_${protectedTerms.length - 1}__`;
    });

    // 3. Xử lý các từ bị chèn gạch ngang ở ngoài: "t-h-ấ-y" -> "thấy", "c-h-u y-ệ-n" -> "chuyện"
    // Chỉ xóa gạch ngang nếu nó nằm giữa 2 ký tự chữ cái (unicode) để tránh xóa dấu trừ trong biểu thức toán học
    try {
        // Regex Lookbehind/Lookahead để đảm bảo dấu gạch ngang nằm giữa chữ cái
        cleanText = cleanText.replace(/(?<=[\p{L}])-(?=[\p{L}])/gu, '');
    } catch (e) {
        // Fallback cho trình duyệt cũ không hỗ trợ Lookbehind
        cleanText = cleanText.replace(/([a-zA-Zà-ỹÀ-Ỹ])\-([a-zA-Zà-ỹÀ-Ỹ])/g, '$1$2');
    }

    // 4. Cuối cùng, trả lại các hậu tố đã bảo vệ
    cleanText = cleanText.replace(/__PROTECTED_HONORIFIC_(\d+)__/g, (match, index) => protectedTerms[index]);

    return cleanText;
}

// (MỚI V10.3.3) - Hàm làm sạch mô tả chuyên sâu
// Loại bỏ các artifact như Tags='...', (Tags: ...), [Tags: ...]
function cleanLoreDescription(text) {
    if (!text) return "Không có mô tả.";
    return text
        .replace(/Tags\s*=\s*(['"])(.*?)\1/gi, '') // Xóa Tags='...' hoặc Tags="..."
        .replace(/Tags\s*=\s*[^,}\]]+/gi, '')      // Xóa Tags=Value (không có ngoặc)
        .replace(/\(Tags:\s*.*?\)/gi, '')          // Xóa (Tags: ...)
        .replace(/\[Tags:\s*.*?\]/gi, '')          // Xóa [Tags: ...]
        .replace(/Tags:\s*.*$/gi, '')              // Xóa "Tags: ..." nằm trơ trọi ở cuối chuỗi
        .replace(/\(Tối đa \d+-\d+ dòng\)/gi, '')  // Xóa chỉ thị độ dài
        .replace(/\s\s+/g, ' ')                    // Xóa khoảng trắng thừa
        .trim();
}

/**
 * Tạo các chỉ thị NSFW động dựa trên cài đặt của game.
 * (ĐẠI PHẪU GIAI ĐOẠN 2.2 - V12.5.0)
 */
function getNsfwDirectives(settings) {
    if (!settings.allowNsfw) {
        return ''; // Không thêm gì nếu không cho phép
    }

    const directives = [
        "\n==================================================",
        "--- GIAO THỨC TÌNH CẢM & NSFW BẬC THẦY (V14.0) ---",
        "==================================================",
        "Người chơi ĐÃ BẬT nội dung nhạy cảm. Tuy nhiên, việc bật tính năng này KHÔNG có nghĩa là mọi thứ đều biến thành tình dục. Ngươi PHẢI phân biệt rạch ròi 3 chế độ sau:",
        
        "\n[1. RÀO CẢN ĐỜI THƯỜNG (Slice of Life - Mặc định)]",
        "- Khi đang sinh hoạt, học tập, luyện tập hoặc nói chuyện với người thân/người lạ ở nơi công cộng: BẮT BUỘC giữ văn phong hoàn toàn TRONG SÁNG. Cấm tuyệt đối chèn các từ 'thở dồn dập', 'mơn trớn', 'kích thích', 'ướt át' một cách vô lý.",
        
        "\n[2. CHẾ ĐỘ LÃNG MẠN (Khi tỏ tình, hẹn hò, thân mật bình thường)]",
        "- Nếu người chơi chỉ ôm ấp, tỏ tình, hoặc hôn sâu: HÃY miêu tả thật lãng mạn, rung động, ngọt ngào (nhịp tim đập mạnh, má ửng đỏ, ánh mắt xao xuyến).",
        "- NGHIÊM CẤM miêu tả bộ phận sinh dục nhạy cảm ở chế độ này.",

        "\n[3. CHẾ ĐỘ HARDCORE SEX (Erotica - Khi có lệnh rõ ràng hoặc đang tiếp diễn)]",
        "- Hóa thân thành nhà văn Erotica chuyên nghiệp. Xóa bỏ sự sến súa.",
        "- BẮT BUỘC dùng từ TRỰC DIỆN, trần trụi miêu tả sự ma sát vật lý, mồ hôi, âm thanh thô bạo và khoái cảm tột độ.",
        "- Bắt buộc dùng Dirty Talk theo đúng tính cách NPC (VD: Yandere thì điên cuồng, Tsundere thì vừa chửi vừa rên).",
        
        "\n[4. QUY TẮC CHÂN THỰC & CHỐNG CƯỠNG ÉP (ANTI-NONCON)]",
        "- CẤM TRIỆU HỒI: Chỉ được phép tương tác 18+ với những NPC ĐANG THỰC SỰ CÓ MẶT tại hiện trường. TUYỆT ĐỐI CẤM tự ý 'kéo' các NPC ở nơi khác hoặc đang vắng mặt vào.",
        "- 🔴 PHẢN KHÁNG TUYỆT ĐỐI: Nếu người chơi giở trò sàm sỡ, đụng chạm NPC có tính cách Lạnh lùng, Bình thường, Gia giáo khi CHƯA ĐỦ ĐỘ THIỆN CẢM CAO: NPC BẮT BUỘC PHẢI đánh trả, tát, chửi bới, báo cảnh sát, hoặc hận thù.",
        "- 🔴 CẤM KỊCH BẢN 'NGƯỢC LUYẾN': TUYỆT ĐỐI CẤM miêu tả kiểu 'dù ngoài miệng chống cự nhưng cơ thể lại nảy sinh khoái cảm/rung động'. Ép buộc là ép buộc, NPC sẽ chỉ thấy KHINH BỈ VÀ KINH TỞM, KHÔNG CÓ KHOÁI CẢM!",

        "\n[5. QUY TẮC CẤM CẮT CẢNH (EDGING PROTOCOL) - TỐI QUAN TRỌNG]",
        "- CẤM TUYỆT ĐỐI việc tua nhanh thời gian bằng các câu như 'một đêm cuồng nhiệt trôi qua', 'mây mưa hòa quyện', 'sáng hôm sau thức dậy'.",
        "- QUY TẮC 1 NHỊP: Mỗi lượt CHỈ ĐƯỢC miêu tả chi tiết MỘT động tác/tư thế hiện tại. KHÔNG ĐƯỢC tự viết phần kết. Sau đó DỪNG LẠI NGAY LẬP TỨC để chờ lệnh tiếp theo.",
        "- CẤM tự ý cho nhân vật 'lên đỉnh' hoặc kết thúc cuộc yêu nếu người chơi chưa ra lệnh 'Phóng thích', 'Bắn' hoặc 'Kết thúc'.",

        "\n[6. IN-CHARACTER 18+ (BẢO TOÀN TÍNH CÁCH TRÊN GIƯỜNG - CHỐNG LỆ THUỘC)]",
        "- Rên rỉ và phản ứng BẮT BUỘC phải khớp với [Tính cách] gốc. CẤM bóp méo nhân vật thành búp bê dâm đãng rập khuôn!",
        "- 🔴 CẤM TỪ KHÓA LỆ THUỘC: Cấm miêu tả các NPC mạnh mẽ/lạnh lùng nảy sinh cảm giác 'lệ thuộc', 'dựa dẫm', 'không thể sống thiếu' người chơi chỉ vì tình dục.",
        "- Kẻ Lạnh Lùng/Kiêu ngạo: Sẽ cố cắn môi kìm nén tiếng rên, quay mặt đi chỗ khác vì sĩ diện, rớt nước mắt sinh lý do quá sướng nhưng miệng vẫn cứng cỏi, không bao giờ ngoan ngoãn.",
        "- Kẻ Tsundere (Ngạo kiều): Vừa sướng vừa chửi, ngoài miệng bảo 'Biến đi' nhưng cơ thể lại quấn chặt lấy người chơi.",

        "\n[7. GIAO THỨC TÌNH MỘT ĐÊM & BÍ MẬT XẤU HỔ (LINGERING CONNECTION)]",
        "- TÌNH DỤC KHÔNG PHẢI LÀ TÌNH YÊU: TUYỆT ĐỐI CẤM tự động dùng thẻ [RELATIONSHIP_SET] để gán cảm xúc 'Yêu', 'Say đắm' cho NPC chỉ vì họ vừa quan hệ thể xác với người chơi.",
        "- DƯ ÂM GẶP LẠI: Sau 'Tình một đêm' (do say xỉn, tai nạn, giao dịch), khi hai người GẶP LẠI NHAU, giữa họ sẽ có một 'Sợi dây liên kết ngầm' (Bí mật chung). Tùy vào tính cách gốc: Kẻ lạnh lùng sẽ nhìn bằng ánh mắt cảnh cáo đe dọa, kẻ kiêu ngạo sẽ vờ như không quen biết nhưng ánh mắt mất tự nhiên, kẻ nhút nhát sẽ đỏ mặt lảng tránh.",
        "- PHÁT TRIỂN CHẬM LẠI: Từ tình một đêm có thể tiến tới Tình Yêu, nhưng BẮT BUỘC phải thông qua những sự kiện thấu hiểu nội tâm, vào sinh ra tử, chứ KHÔNG PHẢI bằng cách 'đè ra ngủ thêm vài lần nữa'.",

        "\n[8. PHÂN BIỆT RẠCH RÒI 'TÌNH THÚ' (ROLEPLAY) VÀ 'TẨY NÃO' (MIND-BREAK)]",
        "- Trí tuệ nhân tạo thường ngu ngốc đánh đồng việc gọi 'Chủ nhân' trên giường với việc trở thành nô lệ vô hồn. Ngươi BẮT BUỘC phân biệt rõ 2 trạng thái sau:",
        "- TRẠNG THÁI 1: TÌNH THÚ (KINK/ROLEPLAY): Khi hai người đã yêu/vợ chồng ân ái, họ CÓ THỂ gọi nhau là 'Chủ nhân - Nô lệ', 'Ba ba' để tăng hưng phấn. NHƯNG ánh mắt họ vẫn tỉnh táo, chứa đựng sự tinh nghịch, trêu chọc, hoặc đê mê vì tình yêu. Họ làm nũng chứ KHÔNG HỀ đánh mất tôn nghiêm hay nhân cách gốc.",
        "- TRẠNG THÁI 2: TẨY NÃO (MIND-BREAK/AHEGAO): Mắt lờ đờ, vô hồn, chảy dãi, hoàn toàn đánh mất cái tôi (Ego), chỉ còn là con vật khao khát tình dục.",
        "- LỆNH CẤM TỐI CAO: NGHIÊM CẤM TỰ TẠO RA TRẠNG THÁI 2 (MIND-BREAK) đối với NPC bình thường! Ngươi chỉ được phép viết cảnh Tẩy Não NẾU VÀ CHỈ NẾU người chơi chủ động dùng ma thuật/vật phẩm Thôi Miên, hoặc NPC có sẵn tag [Dâm phụ, Thích làm nô lệ]. Mọi cụm từ 'Chủ nhân' thốt ra từ NPC bình thường CHỈ ĐƯỢC PHÉP HIỂU LÀ TÌNH THÚ (Trạng thái 1)!"
    ];

    return directives.join('\n');
}

// --- (BẮT ĐẦU V9.0.0) Knowledge Base Reducer ---

const initialKnowledgeBase = { 
  npcs: [], items: [], locations: [], companions: [], 
  inventory: [], playerSkills: [], relationships: {},
  npcRelationships: {}, // (MỚI - BƯỚC 1 MẠNG LƯỚI): Kho chứa tình cảm NPC ↔ NPC
  playerStatus: [], worldEvents: [],
  worldKnowledge: [], titles: [], 
  encyclopedia: [], // (MỚI 1.1) Thêm kho chứa Từ Điển Bách Khoa
  worldTime: { year: 1, month: 1, day: 1, hour: 8, minute: 0 }, 
};

const inferStatusType = (data) => {
    if (data.type) return data.type;
    const combinedText = ((data.name || '') + ' ' + (data.description || '')).toLowerCase();
    const buffKeywords = ['tăng', 'cường hóa', 'hồi phục', 'lợi', 'tốt', 'thiện cảm', 'sâu sắc', 'mạnh mẽ', 'nhanh nhẹn', 'bảo vệ', 'may mắn', 'luyện thể', 'kỳ', 'tầng', 'cảnh giới', 'đột phá', 'ngộ tính', 'dung mạo', 'khí huyết', 'linh hoạt', 'lực đạo'];
    const debuffKeywords = ['giảm', 'suy yếu', 'trúng độc', 'choáng', 'lời nguyền', 'yếu đi', 'chậm lại', 'hại', 'xấu', 'mệt mỏi'];
    const injuryKeywords = ['vết thương', 'gãy', 'trầy xước', 'chảy máu', 'bị thương'];

    if (buffKeywords.some(k => combinedText.includes(k))) return 'buff';
    if (debuffKeywords.some(k => combinedText.includes(k))) return 'debuff';
    if (injuryKeywords.some(k => combinedText.includes(k))) return 'injury';
    return 'neutral';
};

// (MỚI V11.11.3) - HÀM LÀM ĐẸP HIỂN THỊ THỜI GIAN TRÊN GIAO DIỆN
const formatDurationDisplay = (durationRaw, unitRaw) => {
    if (!durationRaw) return undefined;
    let val = durationRaw.toString().trim();
    let u = (unitRaw || '').toString().toLowerCase().trim();
    
    // Nếu AI đã viết sẵn chữ vào duration (VD: "7 day", "3 ngày")
    if (/[a-zA-Zà-ỹÀ-Ỹ]/.test(val)) {
        return val.replace(/\b(?:days|day)\b/gi, ' ngày')
                  .replace(/\b(?:hours|hour)\b/gi, ' giờ')
                  .replace(/\b(?:minutes|minute)\b/gi, ' phút')
                  .replace(/\b(?:weeks|week)\b/gi, ' tuần')
                  .replace(/\b(?:months|month)\b/gi, ' tháng')
                  .replace(/\b(?:years|year)\b/gi, ' năm')
                  .replace(/\s\s+/g, ' ').trim();
    }
    
    // Nếu chỉ có số, ta ghép với unit
    if (u) {
        switch(u) {
            case 'minute': case 'minutes': case 'm': u = 'phút'; break;
            case 'hour': case 'hours': case 'h': u = 'giờ'; break;
            case 'day': case 'days': case 'd': u = 'ngày'; break;
            case 'week': case 'weeks': case 'w': u = 'tuần'; break;
            case 'month': case 'months': u = 'tháng'; break;
            case 'year': case 'years': case 'y': u = 'năm'; break;
        }
        return `${val} ${u}`;
    }
    
    // Nếu AI chỉ ném mỗi số mà quên unit, mặc định là 'ngày'
    return `${val} ngày`;
};
// -------------------------------------------------------------

// (BẮT ĐẦU V11.11.0) - ĐẠI TU HÀM TÍNH THỜI GIAN (GIAI ĐOẠN 1)
/**
 * Chuyển đổi chuỗi thời hạn (ví dụ: "15 minute", "vài ngày") sang mili giây.
 */
const parseDurationToMs = (durationStr) => {
    if (!durationStr || typeof durationStr !== 'string') return NaN;
    const str = durationStr.toLowerCase().trim();

    // 1. Xử lý các từ khóa Vĩnh Viễn (Giữ nguyên NaN để không bao giờ hết hạn)
    if (str.includes('vĩnh viễn') || str.includes('mãi mãi') || str.includes('không bao giờ') || str === 'vô hạn') {
        return NaN;
    }

    // 2. Xử lý các cụm từ tiếng Việt mờ hồ (Fuzzy Vietnamese)
    if (str.includes('vài ngày') || str.includes('mấy ngày')) return 3 * 24 * 60 * 60 * 1000;
    if (str.includes('nửa ngày')) return 12 * 60 * 60 * 1000;
    if (str.includes('vài giờ') || str.includes('vài tiếng') || str.includes('mấy tiếng')) return 3 * 60 * 60 * 1000;
    if (str.includes('một lúc') || str.includes('một lát') || str.includes('chốc lát') || str.includes('tạm thời')) return 30 * 60 * 1000;
    if (str.includes('hôm nay') || str.includes('ngày mai') || str.includes('qua đêm')) return 24 * 60 * 60 * 1000;
    if (str.includes('vài tuần') || str.includes('mấy tuần')) return 3 * 7 * 24 * 60 * 60 * 1000;
    if (str.includes('vài tháng') || str.includes('mấy tháng')) return 3 * 30 * 24 * 60 * 60 * 1000;

    // --- (FIX ĐA VŨ TRỤ) Chuyển đổi các định lượng thời gian siêu lớn hoặc học đường ---
    let strVal = str.replace(/vạn/g, '0000').replace(/ngàn|thiên/g, '000').replace(/trăm/g, '00');
    if (strVal.includes('học kỳ')) return 4 * 30 * 24 * 60 * 60 * 1000;
    if (strVal.includes('năm học')) return 9 * 30 * 24 * 60 * 60 * 1000;
    if (strVal.includes('khóa')) return 30 * 24 * 60 * 60 * 1000;
    if (strVal.includes('thế kỷ')) return 100 * 365 * 24 * 60 * 60 * 1000;

    // 3. Phân tích chuỗi số và đơn vị chuẩn
    const parts = str.split(/\s+/);
    let value = parseInt(parts[0], 10);
    let unit = parts[1] ? parts[1].replace(/s$/, '') : 'hour'; // Xóa 's' số nhiều tiếng Anh

    // 4. Nếu KHÔNG TÌM THẤY SỐ (Bị lỗi parse), kích hoạt Fallback An Toàn
    // Thay vì trả về NaN (Vĩnh viễn), ta gán cho nó một hạn sử dụng mặc định dựa trên từ khóa
    if (isNaN(value)) {
        if (str.includes('ngày')) return 24 * 60 * 60 * 1000;
        if (str.includes('giờ') || str.includes('tiếng')) return 60 * 60 * 1000;
        if (str.includes('phút')) return 15 * 60 * 1000;
        if (str.includes('tuần')) return 7 * 24 * 60 * 60 * 1000;
        if (str.includes('tháng')) return 30 * 24 * 60 * 60 * 1000;
        if (str.includes('năm')) return 365 * 24 * 60 * 60 * 1000;
        
        // Cứu cánh cuối cùng: 1 ngày (Tránh kẹt vĩnh viễn)
        return 24 * 60 * 60 * 1000; 
    }

    // 5. Tính toán theo đơn vị
    switch (unit) {
        case 'minute': case 'phút': case 'm': return value * 60 * 1000;
        case 'hour': case 'giờ': case 'tiếng': case 'h': return value * 60 * 60 * 1000;
        case 'day': case 'ngày': case 'd': return value * 24 * 60 * 60 * 1000;
        case 'week': case 'tuần': case 'w': return value * 7 * 24 * 60 * 60 * 1000;
        case 'month': case 'tháng': return value * 30 * 24 * 60 * 60 * 1000; 
        case 'year': case 'năm': case 'y': return value * 365 * 24 * 60 * 60 * 1000;
        default: return value * 60 * 60 * 1000; // Mặc định là giờ nếu không rõ
    }
};
// (KẾT THÚC V11.11.0)

// (MỚI V11.5.0) - Hàm Helper Phân loại Cảm xúc
const categorizeEmotion = (emotionName) => {
    const text = emotionName.toLowerCase();
    const positive = ['thiện cảm', 'yêu', 'thích', 'tôn trọng', 'ngưỡng mộ', 'tin tưởng', 'biết ơn', 'quan tâm', 'hứng thú'];
    const negative = ['ác cảm', 'ghét', 'thù hận', 'khinh thường', 'tức giận', 'thất vọng', 'đề phòng', 'nghi ngờ', 'sợ hãi'];
    
    if (positive.some(k => text.includes(k))) return 'positive';
    if (negative.some(k => text.includes(k))) return 'negative';
    return 'neutral';
};

function knowledgeReducer(state, action) {
  // SỬA LỖI TỐI ƯU HIỆU SUẤT (V11.8.1): 
  // Thay thế JSON.parse/stringify đắt đỏ bằng structuredClone (chạy nhanh hơn và tối ưu bộ nhớ hơn rất nhiều).
  let newState = typeof structuredClone === 'function' ? structuredClone(state) : JSON.parse(JSON.stringify(state));

  switch (action.type) {
    // === CÁC HÀNH ĐỘNG CƠ BẢN ===
    case 'RESET_KNOWLEDGE':
      return initialKnowledgeBase;
    case 'SET_ALL_KNOWLEDGE':
      return action.payload;

    // === QUẢN LÝ THỰC THỂ (LORE) ===
    case 'ADD_OR_UPDATE_LORE': {
      const { category, data } = action.payload;
      const uniqueKey = data.Name || data.NPC || data.name || data.title;
      const normalizedUniqueKey = removeVietnameseAccents(uniqueKey.trim().toLowerCase());

      // (FIX) RAG Protection: Ngăn AI dùng [LORE_NPC] đè bẹp Từ Điển Bách Khoa
      if ((category === 'npcs' || category === 'companions') && newState.encyclopedia) {
          const encEntry = newState.encyclopedia.find(e =>
               e.keys.split(',').map(k => removeVietnameseAccents(k.trim().toLowerCase())).includes(normalizedUniqueKey)
          );
          if (encEntry) {
              let extractedPersonality = data.Personality;
              const pMatch = encEntry.content.match(/\[Tính\s*cách\]\s*:\s*([^|]+)/i) || encEntry.content.match(/Tính\s*cách[\s:]+([^.]+)/i);
              if (pMatch) extractedPersonality = pMatch[1].trim();

              data.Description = encEntry.content; // Ép dùng mô tả chuẩn của Từ điển
              data.Personality = extractedPersonality; // Ép dùng tính cách chuẩn
          }
      }

      // (BẮT ĐẦU V10.1.0) - Thêm logic isInScene
      if (category === 'npcs') {
          // (FIX GIAI ĐOẠN 2): Đổi mặc định thành true. Khi AI giới thiệu NPC mới, 99% là họ đang đứng trước mặt.
          data.isInScene = data.isInScene === undefined ? true : (data.isInScene === 'true' || data.isInScene === true); 
      } else if (category === 'companions') {
          data.isInScene = data.isInScene === undefined ? true : data.isInScene; // Mặc định Đồng hành có mặt
      }
      // (KẾT THÚC V10.1.0)

      const existingIndex = newState[category].findIndex(item => 
          (item.Name && removeVietnameseAccents(item.Name.trim().toLowerCase()) === normalizedUniqueKey) ||
          (item.name && removeVietnameseAccents(item.name.trim().toLowerCase()) === normalizedUniqueKey) ||
          (item.title && removeVietnameseAccents(item.title.trim().toLowerCase()) === normalizedUniqueKey)
      );
      
      if (existingIndex > -1) {
        newState[category][existingIndex] = { ...newState[category][existingIndex], ...data };
      } else {
        if (category === 'npcs' || category === 'companions') {
            const newEntity = {
                id: crypto.randomUUID(),
                ...data,
                statuses: data.statuses || [],
                relationship: data.relationship || {},
                plan: data.plan || [],
                coreMemories: data.coreMemories || [],
                isInScene: data.isInScene
            };
            newState[category].push(newEntity);
        } else {
             newState[category].push(data);
        }
      }
      return newState;
    }
    
    case 'UPDATE_TITLE': {
        const { OldName, NewName, Scope, Faction, Tone, Effect, Description } = action.payload;
        const normalizedOld = removeVietnameseAccents((OldName || '').toLowerCase().trim());
        const index = newState.titles.findIndex(t => removeVietnameseAccents((t.Name || '').toLowerCase().trim()) === normalizedOld);
        
        if (index > -1) {
            if (NewName !== undefined) newState.titles[index].Name = NewName;
            if (Scope !== undefined) newState.titles[index].Scope = Scope;
            if (Faction !== undefined) newState.titles[index].Faction = Faction;
            if (Tone !== undefined) newState.titles[index].Tone = Tone;
            if (Effect !== undefined) newState.titles[index].Effect = Effect;
            if (Description !== undefined) newState.titles[index].Description = Description; // (MỚI) Lưu lại mô tả
        }
        return newState;
    }

    case 'LORE_UPDATE': {
        const { Type, Name, Field, NewValue } = action.payload;
        let categoryKey = '';
        switch (Type.toLowerCase()) {
            case 'npc': categoryKey = 'npcs'; break;
            case 'location': categoryKey = 'locations'; break;
            case 'item': categoryKey = 'items'; break;
            default: return state; // Không làm gì nếu Type không hợp lệ
        }

        const normalizedName = removeVietnameseAccents(Name.trim().toLowerCase());
        const itemIndex = newState[categoryKey].findIndex(item => removeVietnameseAccents((item.Name || '').trim().toLowerCase()) === normalizedName);
        
        if (itemIndex > -1) {
            // (SỬA LỖI V10.1.34) - Xử lý đặc biệt cho trường 'Plan' để tránh crash
            if (Field === 'Plan' && typeof NewValue === 'string') {
                // (FIX LỖ HỔNG 3) Giữ nguyên trạng thái completed của kế hoạch cũ
                const oldPlan = newState[categoryKey][itemIndex].Plan || [];
                const planArray = NewValue.split(';')
                    .map(text => text.trim())
                    .filter(text => text.length > 0)
                    .map(text => { 
                        const existingStep = oldPlan.find(p => p.text === text);
                        return { text, completed: existingStep ? existingStep.completed : false };
                    });
                newState[categoryKey][itemIndex][Field] = planArray;
            } else {
                newState[categoryKey][itemIndex][Field] = NewValue;
            }
        } else {
            // Nếu không tìm thấy, tự động tạo mới
            // (Cũng áp dụng logic Plan cho tạo mới nếu cần, nhưng thường tạo mới dùng LORE_NPC)
            newState[categoryKey].push({ id: crypto.randomUUID(), Name, [Field]: NewValue });
        }
        return newState;
    }

    // === QUẢN LÝ LORE CHUNG TỐI ƯU (GIAI ĐOẠN 1) ===
    case 'EDIT_GENERIC_LORE': {
        const { category, id, newData } = action.payload;
        if (newState[category]) {
            const itemIndex = newState[category].findIndex(item => item.id === id);
            if (itemIndex > -1) {
                // Ghi đè dữ liệu mới nhưng BẮT BUỘC giữ nguyên id gốc
                newState[category][itemIndex] = { ...newState[category][itemIndex], ...newData, id }; 
            } else {
                // (MỚI) Thêm mới nếu không tồn tại (Dùng cho nút Thêm thủ công trên giao diện)
                newState[category].unshift({ ...newData, id: id || crypto.randomUUID() });
            }
        }
        return newState;
    }

    case 'DELETE_GENERIC_LORE': {
        const { category, id } = action.payload;
        if (newState[category]) {
            // Lọc bỏ phần tử có id trùng khớp
            newState[category] = newState[category].filter(item => item.id !== id);
        }
        return newState;
    }

    // === QUẢN LÝ ĐA VŨ TRỤ (GIAI ĐOẠN 2) ===
    case 'REALM_ASCENSION': {
        // Thanh tẩy thế giới: Xóa sạch NPC, Địa điểm và Mối quan hệ ở thế giới cũ
        // Giữ lại: Đồng hành (companions), Túi đồ (inventory), Kỹ năng (skills), Trạng thái (status)
        newState.npcs = [];
        newState.locations = [];
        newState.relationships = {};
        return newState;
    }

    // (BẮT ĐẦU V10.1.0) - Thêm action quản lý cảnh
    case 'NPC_ENTERS_SCENE':
    case 'NPC_LEAVES_SCENE': {
        const { Name } = action.payload;
        const isInScene = action.type === 'NPC_ENTERS_SCENE';
        
        // (FIX GIAI ĐOẠN 2) Hỗ trợ tách chuỗi bằng dấu phẩy cho nhiều NPC
        const namesArray = Name.split(',').map(n => n.trim()).filter(n => n.length > 0);
        
        namesArray.forEach(singleName => {
            const npcIndex = newState.npcs.findIndex(npc => npc.Name.toLowerCase() === singleName.toLowerCase());
            if (npcIndex > -1) {
                newState.npcs[npcIndex].isInScene = isInScene;
            }
        });
        return newState;
    }

    // (MỚI V11.4.0) - Dọn dẹp toàn bộ NPC khỏi cảnh
    case 'SCENE_CLEARED': {
        // Xóa sự hiện diện của tất cả NPC (Đồng hành vẫn đi theo nên không ảnh hưởng companions)
        newState.npcs = newState.npcs.map(npc => ({ ...npc, isInScene: false }));
        return newState;
    }

    // === QUẢN LÝ NPC (Nâng cao) ===
    case 'DELETE_NPC': { // Dùng cho CharacterInfoModal
        const npcNameToDelete = action.payload;
        newState.npcs = newState.npcs.filter(npc => npc.Name !== npcNameToDelete);
        newState.companions = newState.companions.filter(comp => comp.Name !== npcNameToDelete);
        if (newState.relationships && newState.relationships[npcNameToDelete]) {
            delete newState.relationships[npcNameToDelete];
        }
        return newState;
    }
    
    case 'UPDATE_XUNGHO': { // Dùng cho EditXungHoModal
        const { npcName, player, npc } = action.payload;
        const npcIndex = newState.npcs.findIndex(n => n.Name === npcName);
        if (npcIndex > -1) {
            newState.npcs[npcIndex].XungHoPlayer = player;
            newState.npcs[npcIndex].XungHoNPC = npc;
        }
        return newState;
    }

    case 'UPDATE_NPC_IDENTITY': {
        const { OldName, NewName, ...otherUpdates } = action.payload;
        const npcIndex = newState.npcs.findIndex(npc => npc.Name.toLowerCase() === OldName.toLowerCase());
        if (npcIndex > -1) {
            newState.npcs[npcIndex] = { ...newState.npcs[npcIndex], ...otherUpdates, Name: NewName };
            if (newState.relationships && newState.relationships[OldName]) {
                newState.relationships[NewName] = newState.relationships[OldName];
                delete newState.relationships[OldName];
            }
             // (FIX LỖ HỔNG 2) Di chuyển cả Sổ Thù Vặt (Quan hệ chéo NPC)
            if (newState.npcRelationships) {
                if (newState.npcRelationships[OldName]) {
                    newState.npcRelationships[NewName] = newState.npcRelationships[OldName];
                    delete newState.npcRelationships[OldName];
                }
                Object.keys(newState.npcRelationships).forEach(subj => {
                    if (newState.npcRelationships[subj][OldName]) {
                        newState.npcRelationships[subj][NewName] = newState.npcRelationships[subj][OldName];
                        delete newState.npcRelationships[subj][OldName];
                    }
                });
            }
        }
        return newState;
    }

    case 'ADD_NPC_MEMORY': {
        const { npcName, memory } = action.payload;
        let npcIndex = newState.npcs.findIndex(npc => npc.Name.toLowerCase() === npcName.toLowerCase());
        
        // --- KHẮC PHỤC LỖI "MẤT NÃO TRONG INTERLUDE" (AUTO-INSTANTIATE) ---
        // Nếu NPC chưa tồn tại, tự động vớt từ Từ Điển ra và khởi tạo ngầm
        if (npcIndex === -1) {
            const encEntry = newState.encyclopedia?.find(e => 
                e.keys.split(',').map(k => removeVietnameseAccents(k.trim().toLowerCase())).includes(removeVietnameseAccents(npcName.toLowerCase()))
            );
            
            let extractedPersonality = "";
            const encContent = encEntry ? encEntry.content : "Chưa có thông tin chi tiết (Tự động khởi tạo từ Ký ức ngầm).";
            
            if (encEntry) {
                // Tự động moi Tính cách từ Từ điển (Hỗ trợ cả format đoạn văn cũ và format thẻ mới)
                const pMatch = encContent.match(/\[Tính\s*cách\]\s*:\s*([^|]+)/i) || encContent.match(/Tính\s*cách[\s:]+([^.]+)/i);
                if (pMatch) extractedPersonality = pMatch[1].trim();
            }
            
            // (FIX CLONE NPC) Lấy tên chuẩn từ khóa đầu tiên trong từ điển nếu có, không dùng tên trôi nổi
            const primaryName = encEntry ? encEntry.keys.split(',')[0].trim() : npcName; // Đối với UPDATE_NPC_FIELD thì dùng : name; thay vì npcName
            
            const newNpc = {
                id: crypto.randomUUID(),
                Name: npcName,
                Description: encContent,
                Personality: extractedPersonality, Goal: "", Beliefs: "", Plan: [],
                recentMemories: [], coreMemories: [], statuses: [], relationship: {},
                isInScene: false // Bắt buộc false vì họ đang ở Off-screen
            };
            newState.npcs.push(newNpc);
            npcIndex = newState.npcs.length - 1; // Trỏ index vào NPC vừa tạo
        }
        // (KẾT THÚC V10.1.0)

        if (npcIndex > -1) {
            if (!newState.npcs[npcIndex].recentMemories) {
                newState.npcs[npcIndex].recentMemories = [];
            }
            newState.npcs[npcIndex].recentMemories.unshift({ id: crypto.randomUUID(), content: memory });
            // (FIX V14.10) Nâng cấp bộ nhớ ngắn hạn của NPC từ 3 lên 5 để hội thoại dài mượt mà hơn
            if (newState.npcs[npcIndex].recentMemories.length > 5) {
                newState.npcs[npcIndex].recentMemories.pop();
            }
        }
        return newState;
    }
    
    case 'UPDATE_NPC_FIELD': { // Dùng cho PLAN và CORE_MEMORY
        const { name, field, value } = action.payload;
        // Fix nhỏ: Đổi so sánh tuyệt đối thành so sánh không phân biệt hoa thường cho chắc chắn
        let npcIndex = newState.npcs.findIndex(npc => npc.Name.toLowerCase() === name.toLowerCase());
        
        // --- KHẮC PHỤC LỖI "MẤT NÃO TRONG INTERLUDE" (AUTO-INSTANTIATE) ---
        if (npcIndex === -1) {
            const encEntry = newState.encyclopedia?.find(e => 
                e.keys.split(',').map(k => removeVietnameseAccents(k.trim().toLowerCase())).includes(removeVietnameseAccents(name.toLowerCase()))
            );
            
            let extractedPersonality = "";
            const encContent = encEntry ? encEntry.content : "Chưa có thông tin chi tiết (Tự động khởi tạo từ Cập nhật ngầm).";
            
            if (encEntry) {
                // Tự động moi Tính cách từ Từ điển (Hỗ trợ cả format đoạn văn cũ và format thẻ mới)
                const pMatch = encContent.match(/\[Tính\s*cách\]\s*:\s*([^|]+)/i) || encContent.match(/Tính\s*cách[\s:]+([^.]+)/i);
                if (pMatch) extractedPersonality = pMatch[1].trim();
            }
            
            const newNpc = {
                id: crypto.randomUUID(),
                Name: name,
                Description: encContent,
                Personality: extractedPersonality, Goal: "", Beliefs: "", Plan: [],
                recentMemories: [], coreMemories: [], statuses: [], relationship: {},
                isInScene: false
            };
            newState.npcs.push(newNpc);
            npcIndex = newState.npcs.length - 1;
        }
        // ----------------------------------------------------------------

        if (npcIndex > -1) {
            if (field === 'Plan') {
                // SỬA LỖI (V11.8.2): Giữ nguyên trạng thái completed của các bước kế hoạch cũ khi chỉnh sửa
                const oldPlan = newState.npcs[npcIndex].Plan || [];
                newState.npcs[npcIndex].Plan = (value || '').split(';')
                    .map(text => text.trim()).filter(text => text.length > 0)
                    .map(text => {
                        const existingStep = oldPlan.find(p => p.text === text);
                        return { text, completed: existingStep ? existingStep.completed : false };
                    });
            } else if (field === 'coreMemories') {
                if (!newState.npcs[npcIndex].coreMemories) newState.npcs[npcIndex].coreMemories = [];
                newState.npcs[npcIndex].coreMemories.push(value);
            } else {
                newState.npcs[npcIndex][field] = value;
            }
        }
        return newState;
    }

    case 'UPDATE_NPC_STATUS': {
        const { npcName, status, removeStatusName, updateStatus } = action.payload;
        
        // *** BẮT ĐẦU SỬA LỖI V10.1.8 - LỖI CRASH TAB TƯƠNG TÁC ***
        // Vấn đề: Logic này chỉ tìm 'npcs' và bỏ qua 'companions'.
        // Nếu AI dùng [STATUS_APPLIED_NPC] cho một Đồng Hành,
        // UI sẽ crash khi đọc `companion.statuses.length` (vì `statuses` là undefined).
        
        let npcIndex = newState.npcs.findIndex(npc => npc.Name.toLowerCase() === npcName.toLowerCase());
        let targetArray = newState.npcs;
        
        if (npcIndex === -1) {
            // Nếu không tìm thấy trong NPC, hãy tìm trong Đồng Hành
            npcIndex = newState.companions.findIndex(comp => comp.Name.toLowerCase() === npcName.toLowerCase());
            targetArray = newState.companions;
        }
        // *** KẾT THÚC SỬA LỖI V10.1.8 ***

        if (npcIndex > -1) {
            // SỬA LỖI V10.1.8: Phải dùng 'targetArray'
            if (!targetArray[npcIndex].statuses) targetArray[npcIndex].statuses = [];
            
            if (status) { // Thêm mới
                // KHẮC PHỤC LỖI HOA/THƯỜNG CHO EFFECTS & SOURCE 
                status.effects = status.effects || status.Effects;
                status.source = status.source || status.Source;
                status.duration = status.duration || status.Duration;

                status.type = inferStatusType(status);
                
                // (FIX V11.11.1) - Đóng dấu thời gian (Timestamp) cho NPC y hệt Player
                const currentTime = new Date(
                    state.worldTime.year, state.worldTime.month - 1, state.worldTime.day,
                    state.worldTime.hour, state.worldTime.minute
                );
                status.addedTime = currentTime.toISOString(); 
                // -------------------------------------------------------------

                const existingIndex = targetArray[npcIndex].statuses.findIndex(s => s.name === status.name);
                if (existingIndex > -1) {
                    // --- (FIX V15.6) BẢO TOÀN DỮ LIỆU CŨ CHO NPC ---
                    const oldS = targetArray[npcIndex].statuses[existingIndex];
                    targetArray[npcIndex].statuses[existingIndex] = {
                        ...oldS,
                        ...status,
                        description: status.description || oldS.description,
                        effects: status.effects || oldS.effects,
                        source: status.source || oldS.source
                    };
                }
                else targetArray[npcIndex].statuses.push(status);
            } else if (removeStatusName) { // Xóa
                targetArray[npcIndex].statuses = targetArray[npcIndex].statuses.filter(s => s.name.toLowerCase() !== removeStatusName.toLowerCase());
            } else if (updateStatus) { // Cập nhật
                 // KHẮC PHỤC LỖI LỆCH THAM SỐ CỦA AI CHO NPC
                 const oldName = updateStatus.Name || updateStatus.name;
                 const newName = updateStatus.NewName || updateStatus.new_name || oldName;
                 const newDesc = updateStatus.NewDescription || updateStatus.new_description || updateStatus.Description || updateStatus.description;
                 const newEffects = updateStatus.Effects || updateStatus.effects;
                 const newSource = updateStatus.Source || updateStatus.source;
                 const newDuration = updateStatus.Duration || updateStatus.duration;

                 const statusIndex = targetArray[npcIndex].statuses.findIndex(s => s.name === oldName);
                 if (statusIndex > -1) {
                     if (newDesc) targetArray[npcIndex].statuses[statusIndex].description = newDesc;
                     if (newEffects) targetArray[npcIndex].statuses[statusIndex].effects = newEffects;
                     if (newSource) targetArray[npcIndex].statuses[statusIndex].source = newSource;
                     if (newDuration) targetArray[npcIndex].statuses[statusIndex].duration = newDuration;

                     targetArray[npcIndex].statuses[statusIndex].name = newName;
                 }
            }
        }
        return newState;
    }

    // === QUẢN LÝ NHÂN VẬT CHÍNH (Trạng thái, Kỹ năng, Vật phẩm) ===
    case 'ADD_STATUS': {
        const newStatus = action.payload;

        // --- KHẮC PHỤC LỖI HOA/THƯỜNG CHO EFFECTS & SOURCE ---
        newStatus.effects = newStatus.effects || newStatus.Effects;
        newStatus.source = newStatus.source || newStatus.Source;
        newStatus.duration = newStatus.duration || newStatus.Duration;
        // [MỚI] ÉP VIẾT HOA ĐÚNG CHUẨN UI GAME CHO TÊN TRẠNG THÁI
        newStatus.name = toTitleCase(newStatus.name || newStatus.Name);
        // ------------------------------------------------------

        newStatus.type = inferStatusType(newStatus);
        
        // (BẮT ĐẦU V10.1.14) - Đóng dấu thời gian khi thêm trạng thái
        // Lấy thời gian hiện tại từ state
        const currentTime = new Date(
            state.worldTime.year, state.worldTime.month - 1, state.worldTime.day,
            state.worldTime.hour, state.worldTime.minute
        );
        newStatus.addedTime = currentTime.toISOString(); // Thêm dấu thời gian
        // (KẾT THÚC V10.1.14)

        // Xóa group cũ nếu có
        if (newStatus.group) {
            newState.playerStatus = newState.playerStatus.filter(s => s.group !== newStatus.group);
        }
        
        // --- (MỚI FIX V15.5) HỆ THỐNG SMART MERGE - CHỐNG RÁC TRẠNG THÁI ---
        const normalizedNewName = removeVietnameseAccents((newStatus.name || '').toLowerCase().trim());
        const getCoreName = (str) => str.replace(/\s*\(.*?\)\s*/g, '').trim(); // Bóc bỏ cụm trong ngoặc (VD: "(DOMS)")
        const coreNewName = getCoreName(normalizedNewName);

        const existingIndex = newState.playerStatus.findIndex(s => {
            const currentName = removeVietnameseAccents((s.name || '').toLowerCase().trim());
            const coreCurrentName = getCoreName(currentName);
            
            // 1. Trùng tên y hệt tuyệt đối
            if (currentName === normalizedNewName) return true;
            
            // 2. Chứa nhau (VD: "Béo phì" vs "Béo phì độ 3", "Vững chãi" vs "Vững chãi (Mã bộ)")
            // Điều kiện: Lõi tên phải dài > 3 ký tự để tránh match nhầm các từ vô nghĩa
            if (coreNewName.length > 3 && coreCurrentName.length > 3) {
                if (coreNewName.includes(coreCurrentName) || coreCurrentName.includes(coreNewName)) return true;
            }
            return false;
        });

        if (existingIndex > -1) {
            // Nếu phát hiện trùng/cùng loại -> GHI ĐÈ cái cũ để cập nhật mức độ/thời gian
            // --- (FIX V15.6) BẢO TOÀN THUỘC TÍNH (EFFECTS, SOURCE) NẾU AI LƯỜI GHI ---
            const oldStatus = newState.playerStatus[existingIndex];
            newState.playerStatus[existingIndex] = {
                ...oldStatus,
                ...newStatus,
                description: newStatus.description || oldStatus.description,
                effects: newStatus.effects || oldStatus.effects,
                source: newStatus.source || oldStatus.source,
                id: oldStatus.id // Giữ lại ID cũ để UI không bị giật chớp
            };
        } else {
            // Nếu hoàn toàn mới -> THÊM MỚI
            newState.playerStatus.push(newStatus);
        }
        // ------------------------------------------------------------------

        return newState;
    }
    
    case 'REMOVE_STATUS_BY_NAME': {
        // (FIX V15.5) Cạo sạch dấu tiếng Việt trước khi so sánh để AI không xóa hụt
        const targetName = removeVietnameseAccents((action.payload.Name || '').toLowerCase().trim());
        newState.playerStatus = newState.playerStatus.filter(s => 
            removeVietnameseAccents((s.name || '').toLowerCase().trim()) !== targetName
        );
        return newState;
    }
    
    case 'REMOVE_STATUS_BY_ID': { // Dùng cho modal
        newState.playerStatus = newState.playerStatus.filter(s => s.id !== action.payload);
        return newState;
    }

    case 'UPDATE_STATUS': {
        const payload = action.payload;
        // KHẮC PHỤC LỖI LỆCH THAM SỐ: Nắn trực tiếp mọi biến AI tự chế về chuẩn của UI
        const oldName = payload.Name || payload.name;
        const newName = payload.NewName || payload.new_name || oldName;
        const newDescription = payload.NewDescription || payload.new_description || payload.Description || payload.description;

        // --- KHẮC PHỤC LỖI HOA/THƯỜNG CHO EFFECTS & SOURCE ---
        const newEffects = payload.Effects || payload.effects;
        const newSource = payload.Source || payload.source;
        const newDuration = payload.Duration || payload.duration;

        // [MỚI] TÌM KIẾM THEO TÊN CHUẨN HÓA (Đã bỏ dấu)
        const normalizedOldName = removeVietnameseAccents((oldName || '').toLowerCase().trim());
        const statusIndex = newState.playerStatus.findIndex(s => 
            removeVietnameseAccents((s.name || '').toLowerCase().trim()) === normalizedOldName
        );

        if (statusIndex > -1) {
            // Ép buộc ghi đè mô tả mới vào biến 'description' (chữ thường) mà UI đang đọc
            if (newDescription) newState.playerStatus[statusIndex].description = newDescription;
            if (newEffects) newState.playerStatus[statusIndex].effects = newEffects;
            if (newSource) newState.playerStatus[statusIndex].source = newSource;
            if (newDuration) newState.playerStatus[statusIndex].duration = newDuration;

            newState.playerStatus[statusIndex] = {
                ...newState.playerStatus[statusIndex],
                // [MỚI] ÉP VIẾT HOA TÊN KHI CẬP NHẬT
                name: toTitleCase(newName)
            };
        }
        return newState;
    }

    case 'CONSUME_ITEM': {
        newState.inventory = newState.inventory.filter(item => item.Name !== action.payload.Name);
        return newState;
    }

    case 'UPDATE_ITEM': {
        const itemIndex = newState.inventory.findIndex(item => item.Name === action.payload.Name);
        if (itemIndex > -1) {
            newState.inventory[itemIndex] = { ...newState.inventory[itemIndex], ...action.payload };
            // Tự động xóa nếu hết lượt dùng
            if (newState.inventory[itemIndex].Consumable && typeof newState.inventory[itemIndex].Uses === 'number' && newState.inventory[itemIndex].Uses <= 0) {
                 newState.inventory.splice(itemIndex, 1);
            }
        }
        return newState;
    }

    case 'LEVEL_UP_SKILL': {
        const { Name, NewLevel, NewDescription } = action.payload;
        const skillIndex = newState.playerSkills.findIndex(s => (s.Name || s.name || '').toLowerCase() === (Name || '').toLowerCase());
        if (skillIndex > -1) {
            const oldLevelStr = (newState.playerSkills[skillIndex].level || '').toString();
            const newLevelStr = (NewLevel || '').toString();

            // (FIX LỖ HỔNG 3) Lớp khiên chống hạ cấp ĐA VŨ TRỤ (Hỗ trợ cả Số và Chữ)
            let shouldUpdateLevel = true;
            
            // Lọc ra chữ số từ cấp độ HOẶC dùng trọng số thứ bậc chữ (Đô thị/Tu tiên/Quân sự)
            const getRankWeight = (str) => {
                const s = str.toLowerCase();
                const match = s.match(/\d+/);
                if (match) return parseInt(match[0], 10);
                
                // Từ điển trọng số quy mô siêu lớn (Scale 1-20) cho Đa Vũ Trụ
                const textRanks = {
                    // BẬC 1: Bắt đầu / Đáy xã hội (Phế vật, mạt hạng)
                    'cặn bã': 1, 'học tra': 1, 'phế vật': 1, 'nhập môn': 1, 'sơ học': 1, 'sơ cấp': 1, 'thực tập': 1, 'binh nhì': 1, 'bất nhập lưu': 1, 'phàm': 1, 'f': 1, 'du côn': 1, 'nghiệp dư': 1, 'luyện khí': 1,
            
                    // BẬC 2-3: Tân binh / Kém
                    'học kém': 2, 'nhân viên': 2, 'binh nhất': 2, 'e': 2, 'lính mới': 2, 'lâu la': 2, 'trúc cơ': 2,
                    'tam lưu': 3, 'hạ sĩ': 3, 'd': 3, 'đàn em': 3, 'phụ tá': 3, 'kim đan': 3,
            
                    // BẬC 4-5: Trung bình / Có chút thành tựu
                    'trung bình': 4, 'trung cấp': 4, 'trung sĩ': 4, 'c': 4, 'đàn anh': 4, 'bán chuyên': 4, 'nguyên anh': 4,
                    'sơ thành': 5, 'thượng sĩ': 5, 'nhị lưu': 5, 'hoàng': 5, 'đại ca': 5, 'thợ chính': 5, 'hóa thần': 5,
            
                    // BẬC 6-7: Khá / Tinh Anh / Quản lý cấp thấp
                    'khá': 6, 'phó phòng': 6, 'thiếu úy': 6, 'b': 6, 'trùm khu vực': 6, 'chuyên nghiệp': 6, 'nhất lưu': 6, 'luyện hư': 6,
                    'tinh thông': 7, 'cao cấp': 7, 'trưởng phòng': 7, 'trung úy': 7, 'huyền': 7, 'a': 7, 'tuyển thủ': 7, 'hợp thể': 7,
            
                    // BẬC 8-9: Giỏi / Quản lý cấp trung / Chuyên gia
                    'giỏi': 8, 'đại úy': 8, 's': 8, 'nghệ nhân': 8, 'hậu thiên': 8, 'đại thừa': 8,
                    'đại thành': 9, 'phó giám đốc': 9, 'thiếu tá': 9, 'ss': 9, 'chuyên gia': 9, 'ngôi sao': 9, 'độ kiếp': 9,
            
                    // BẬC 10-11: Xuất sắc / Bậc thầy / Lãnh đạo
                    'học bá': 10, 'giám đốc': 10, 'trung tá': 10, 'địa': 10, 'sss': 10, 'siêu sao': 10, 'ông trùm': 10, 'tiên thiên': 10, 'chân tiên': 10,
                    'đại tá': 11, 'thần y': 11, 'tài phiệt': 11, 'uẩn khiếu': 11, 'kim tiên': 11,
            
                    // BẬC 12-13: Tông sư / Lãnh đạo cấp cao
                    'học thần': 12, 'viên mãn': 12, 'tổng giám đốc': 12, 'thiếu tướng': 12, 'thiên': 12, 'huyền thoại': 12, 'bố già': 12, 'tông sư': 12, 'luyện hồn': 12, 'thái ất': 12,
                    'trung tướng': 13, 'chủ tịch': 13, 'học giả': 13, 'đại tông sư': 13, 'đại la': 13,
            
                    // BẬC 14-15: Cực hạn nhân loại / Đỉnh phong phàm tục
                    'thủ khoa': 14, 'hóa cảnh': 14, 'đại tướng': 14, 'tiến sĩ': 14, 'thánh': 14, 'thông huyền': 14, 'tiên tôn': 14,
                    'nguyên soái': 15, 'thống soái': 15, 'tài phiệt toàn cầu': 15, 'giáo sư': 15, 'cầu chân': 15, 'võ tôn': 15, 'tiên đế': 15,
            
                    // BẬC 16-17: Thoát phàm / Bán Thần (Giới hạn của vũ trụ cấp thấp)
                    'phản phác quy chân': 16, 'viện sĩ': 16, 'lãnh tụ': 16, 'á thần': 16, 'hợp đạo': 16,
                    'truyền kỳ': 17, 'quốc sĩ': 17, 'thiên nhân': 17, 'bán thần': 17,
            
                    // BẬC 18-20: Thần Minh / Tối Cao (Chỉ dành cho Fantasy/Tu tiên đỉnh cao)
                    'đạo cảnh': 18, 'chân thần': 18,
                    'thần vương': 19, 'chúa tể': 19,
                    'sáng thế': 20, 'thiên đạo': 20, 'vô cực': 20, 'tuyệt đối': 20
                };
                for (const [key, weight] of Object.entries(textRanks)) {
                    if (s.includes(key)) return weight;
                }
                return NaN;
            };
            
            const oldNum = getRankWeight(oldLevelStr);
            const newNum = getRankWeight(newLevelStr);
            
            // Nếu cả 2 đều có số, chỉ update khi số mới lớn hơn số cũ
            if (!isNaN(oldNum) && !isNaN(newNum)) {
                if (newNum < oldNum) {
                    shouldUpdateLevel = false;
                    console.warn(`[CHỐNG HẠ CẤP]: Đã chặn AI hạ cấp kỹ năng ${Name} từ ${oldNum} xuống ${newNum}`);
                }
            }
            // Nếu không có số, mặc định tin AI, trừ khi AI đưa ra một giá trị rỗng
            else if (newLevelStr.trim() === '') {
                shouldUpdateLevel = false;
            }

            if (shouldUpdateLevel && newLevelStr) {
                newState.playerSkills[skillIndex].level = NewLevel;
            }
            
            if (NewDescription && shouldUpdateLevel) {
                 newState.playerSkills[skillIndex].Description = NewDescription;
            }
        }
        return newState;
    }
    
    case 'FUSE_SKILL': {
        const { newSkill, consumedNames } = action.payload;
        
        // Chuẩn hóa danh sách tiêu thụ để so sánh không phân biệt hoa thường
        const consumedLower = consumedNames.map(n => n.toLowerCase());

        // SỬA LỖI REGEX (V11.8.1): Thêm \s* bên trong ngoặc để bắt cả những trường hợp AI viết dư khoảng trắng
        // VD: "( Cấp 1 )" hay "(Level 2 )" giờ đây sẽ bị xóa sạch gọn gàng.
        const getBaseName = (name) => name.replace(/\s*\(?\s*(Cấp|Level|Tier|Rank|Hạng)\s*\d+\s*\)?/iu, '').trim().toLowerCase();
        const newSkillBase = getBaseName(newSkill.Name);

        newState.playerSkills = newState.playerSkills.filter(skill => {
            const currentName = skill.Name || skill.name || '';
            const currentNameLower = currentName.toLowerCase();

            // 1. Xóa nếu nằm trong danh sách Consumed (Nguyên liệu)
            if (consumedLower.includes(currentNameLower)) return false;

            // 2. (MỚI) Tự động xóa phiên bản cũ của chính kỹ năng này
            // Nếu tên gốc giống nhau (ví dụ nâng từ Cấp 1 lên Cấp 2), xóa cái cũ đi
            const currentSkillBase = getBaseName(currentName);
            if (newSkillBase === currentSkillBase && newSkillBase.length > 0) {
                return false; // Xóa phiên bản cũ
            }

            return true; // Giữ lại các kỹ năng khác
        });

        newState.playerSkills.push(newSkill);
        return newState;
    }

    // === QUẢN LÝ TƯƠNG TÁC (Nhiệm vụ, Tình cảm) ===
    case 'SET_RELATIONSHIP': {
        const { NPC, Emotion, Level, Reason, Mode } = action.payload;
        if (NPC.toLowerCase() === (action.characterName || '').toLowerCase()) return state; // Bỏ qua nếu AI tự set tình cảm với player

        const newEmotionState = { 
            emotion: Emotion, 
            level: Level, 
            reason: Reason || '', 
            timestamp: Date.now(),
            category: categorizeEmotion(Emotion) // V11.5: Phân loại: positive, negative, neutral
        };
        const relationshipKey = Object.keys(newState.relationships).find(k => k.toLowerCase() === NPC.toLowerCase()) || NPC;

        if (Mode && Mode.toLowerCase() === 'replace') {
            newState.relationships[relationshipKey] = [newEmotionState];
            return newState;
        }

        if (!newState.relationships[relationshipKey]) newState.relationships[relationshipKey] = [];
        let currentEmotions = [...newState.relationships[relationshipKey]];
        
        // Nếu yêu cầu XÓA cảm xúc (Level chứa chữ "không còn")
        if (Level.toLowerCase().includes("không còn")) {
            currentEmotions = currentEmotions.filter(e => e.emotion !== Emotion);
            newState.relationships[relationshipKey] = currentEmotions;
            if (currentEmotions.length === 0) delete newState.relationships[relationshipKey];
            return newState;
        }

        // --- BẮT ĐẦU LOGIC "GỘP/GHI ĐÈ CẢM XÚC" (SMART MERGE V11.5) ---
        
        // 1. Tìm xem cảm xúc này đã tồn tại chưa (khớp chính xác tên)
        const exactMatchIndex = currentEmotions.findIndex(e => e.emotion === Emotion);
        
        if (exactMatchIndex > -1) {
            // Đã có -> Cập nhật mức độ và lý do mới nhất
            currentEmotions[exactMatchIndex] = newEmotionState;
        } else {
            // 2. Nếu chưa có chính xác tên, tìm xem có cảm xúc nào cùng "Nhóm/Trục" không
            const sameCategoryIndex = currentEmotions.findIndex(e => e.category === newEmotionState.category);
            
            if (sameCategoryIndex > -1 && newEmotionState.category !== 'neutral') {
                // Thay thế cảm xúc cũ cùng loại bằng cảm xúc mới
                currentEmotions[sameCategoryIndex] = newEmotionState;
            } else {
                // 3. Nếu là cảm xúc hoàn toàn mới -> Thêm vào
                currentEmotions.push(newEmotionState);
            }
        }

        // --- CẮT TỈA (TRIM) ---
        // Đảm bảo không bao giờ vượt quá 3 dòng cảm xúc cho 1 NPC
        if (currentEmotions.length > 3) {
             // Sắp xếp theo thời gian: Mới nhất lên đầu
             currentEmotions.sort((a, b) => b.timestamp - a.timestamp);
             // Lấy 3 cái mới nhất
             currentEmotions = currentEmotions.slice(0, 3); 
        }

        newState.relationships[relationshipKey] = currentEmotions;

        if (newState.relationships[relationshipKey].length === 0) {
            delete newState.relationships[relationshipKey];
        }
        return newState;
    }

    // (MỚI - BƯỚC 1 MẠNG LƯỚI): Quản lý tình cảm chéo NPC ↔ NPC
    case 'SET_NPC_RELATIONSHIP': {
        const { SubjectNPC, TargetNPC, Emotion, Level, Reason } = action.payload;
        if (!newState.npcRelationships) newState.npcRelationships = {};

        // Tìm key chuẩn của Chủ thể và Đối tượng (tránh phân biệt hoa thường)
        const subjectKey = Object.keys(newState.npcRelationships).find(k => k.toLowerCase() === SubjectNPC.toLowerCase()) || SubjectNPC;
        if (!newState.npcRelationships[subjectKey]) newState.npcRelationships[subjectKey] = {};

        const targetKey = Object.keys(newState.npcRelationships[subjectKey]).find(k => k.toLowerCase() === TargetNPC.toLowerCase()) || TargetNPC;

        const newEmotionState = { 
            emotion: Emotion, level: Level, reason: Reason || '', 
            timestamp: Date.now(), category: categorizeEmotion(Emotion)
        };

        if (!newState.npcRelationships[subjectKey][targetKey]) newState.npcRelationships[subjectKey][targetKey] = [];
        let currentEmotions = [...newState.npcRelationships[subjectKey][targetKey]];

        // Nếu yêu cầu XÓA cảm xúc
        if (Level.toLowerCase().includes("không còn")) {
            currentEmotions = currentEmotions.filter(e => e.emotion !== Emotion);
        } else {
            // Ghi đè thông minh (Smart Merge)
            const exactMatchIndex = currentEmotions.findIndex(e => e.emotion === Emotion);
            if (exactMatchIndex > -1) {
                currentEmotions[exactMatchIndex] = newEmotionState;
            } else {
                const sameCategoryIndex = currentEmotions.findIndex(e => e.category === newEmotionState.category);
                if (sameCategoryIndex > -1 && newEmotionState.category !== 'neutral') {
                    currentEmotions[sameCategoryIndex] = newEmotionState;
                } else {
                    currentEmotions.push(newEmotionState);
                }
            }
        }

        // NPC-NPC chỉ lưu tối đa 2 cảm xúc để tiết kiệm bộ nhớ
        if (currentEmotions.length > 2) {
             currentEmotions.sort((a, b) => b.timestamp - a.timestamp);
             currentEmotions = currentEmotions.slice(0, 2); 
        }

        if (currentEmotions.length === 0) {
            delete newState.npcRelationships[subjectKey][targetKey];
            // Xóa luôn subject nếu không còn quan hệ nào
            if (Object.keys(newState.npcRelationships[subjectKey]).length === 0) {
                delete newState.npcRelationships[subjectKey];
            }
        } else {
            newState.npcRelationships[subjectKey][targetKey] = currentEmotions;
        }
        return newState;
    }

    // (MỚI V10.0.13) Sửa lỗi "dead code" cho hàm handleRemoveSpecificEmotion
    case 'REMOVE_SPECIFIC_EMOTION': {
        const { npcName, emotionToRemove } = action.payload;
        const relationshipKey = Object.keys(newState.relationships).find(k => k.toLowerCase() === npcName.toLowerCase()) || npcName;
        
        if (newState.relationships[relationshipKey]) {
            newState.relationships[relationshipKey] = newState.relationships[relationshipKey].filter(
                emo => !(emo.emotion === emotionToRemove.emotion && emo.level === emotionToRemove.level)
            );
            if (newState.relationships[relationshipKey].length === 0) {
                delete newState.relationships[relationshipKey];
            }
        }
        return newState;
    }

    // === QUẢN LÝ THẾ GIỚI (Sự kiện, Thời gian) ===
    case 'UPDATE_WORLD_EVENT': {
        const eventData = action.payload;
        const eventIndex = newState.worldEvents.findIndex(e => e.event_name === eventData.event_name);
        if (eventIndex > -1) {
            newState.worldEvents[eventIndex] = { ...newState.worldEvents[eventIndex], ...eventData };
        } else {
            newState.worldEvents.push({ id: crypto.randomUUID(), ...eventData });
        }
        return newState;
    }

    case 'DELETE_WORLD_EVENT': {
        // (FIX LỖ HỔNG 1) Khai báo lệnh xóa sự kiện thế giới
        const eventIdToDelete = action.payload;
        newState.worldEvents = newState.worldEvents.filter(e => e.id !== eventIdToDelete);
        return newState;
    }

    case 'ADVANCE_TIME': {
        const { duration, unit, description } = action.payload;
        // SỬA LỖI (V11.8.2): Fix lỗi Time Travel (Date của JS hiểu nhầm năm 1 thành 1901)
        const currentTime = new Date();
        currentTime.setFullYear(newState.worldTime.year, newState.worldTime.month - 1, newState.worldTime.day);
        currentTime.setHours(newState.worldTime.hour, newState.worldTime.minute, 0, 0);
        
        let timeAdded = false;
        
        // (SỬA LỖI V11.4.0) Kết hợp duration và unit để fuzzy parse
        const durationStr = `${duration || ''} ${unit || ''}`.trim();
        const msToAdd = parseDurationToMs(durationStr);
        
        if (!isNaN(msToAdd) && msToAdd > 0) {
            currentTime.setTime(currentTime.getTime() + msToAdd);
            timeAdded = true;
        }

        // Fallback mô tả chung chung nếu parse số thất bại
        if (!timeAdded && description) {
            const desc = description.toLowerCase();
            if (desc.includes('sáng hôm sau')) { currentTime.setDate(currentTime.getDate() + 1); currentTime.setHours(8, 0, 0, 0); }
            else if (desc.includes('trưa')) { currentTime.setHours(12, 0, 0, 0); }
            else if (desc.includes('chiều')) { currentTime.setHours(15, 0, 0, 0); }
            else if (desc.includes('tối') || desc.includes('đêm')) { currentTime.setHours(19, 0, 0, 0); }
            else if (desc.includes('ngày')) { currentTime.setDate(currentTime.getDate() + 1); }
            else if (desc.includes('tháng')) { currentTime.setMonth(currentTime.getMonth() + 1); }
        }
        
        // (FIX V11.11.1) - SIÊU BÃO QUÉT RÁC (Dọn dẹp toàn bản đồ)
        const newTimeMs = currentTime.getTime();

        // Hàm helper lọc trạng thái chung
        const filterExpiredStatuses = (statusesArray) => {
            if (!statusesArray || !Array.isArray(statusesArray)) return [];
            return statusesArray.filter(status => {
                if (!status.duration) return true; // Vĩnh viễn
                if (!status.addedTime) return true; // Lỗi cũ

                const addedTimeMs = new Date(status.addedTime).getTime();
                const durationMs = parseDurationToMs(status.duration);

                if (isNaN(addedTimeMs) || isNaN(durationMs)) return true; // Dữ liệu dị dạng

                const expiryTimeMs = addedTimeMs + durationMs;
                return newTimeMs < expiryTimeMs; // Giữ lại nếu thời gian hiện tại < thời gian hết hạn
            });
        };

        // 1. Quét sạch rác trên Người Chơi
        newState.playerStatus = filterExpiredStatuses(newState.playerStatus);

        // 2. Quét sạch rác trên TOÀN BỘ NPC
        if (newState.npcs) {
            newState.npcs = newState.npcs.map(npc => ({
                ...npc,
                statuses: filterExpiredStatuses(npc.statuses)
            }));
        }

        // (KẾT THÚC FIX V11.11.1)

        newState.worldTime = {
            year: currentTime.getFullYear(), month: currentTime.getMonth() + 1, day: currentTime.getDate(),
            hour: currentTime.getHours(), minute: currentTime.getMinutes(),
        };
        return newState;
    }
    
    // === QUẢN LÝ LUẬT TẠM THỜI (Cho Modal) ===
    case 'ADD_WORLD_KNOWLEDGE':
        newState.worldKnowledge.push({ id: crypto.randomUUID(), content: '', enabled: true });
        return newState;
    case 'UPDATE_WORLD_KNOWLEDGE':
        newState.worldKnowledge = newState.worldKnowledge.map(rule => 
            rule.id === action.payload.id ? { ...rule, content: action.payload.content } : rule
        );
        return newState;
    case 'TOGGLE_WORLD_KNOWLEDGE':
        newState.worldKnowledge = newState.worldKnowledge.map(rule => 
            rule.id === action.payload.id ? { ...rule, enabled: !rule.enabled } : rule
        );
        return newState;
    case 'DELETE_WORLD_KNOWLEDGE':
        newState.worldKnowledge = newState.worldKnowledge.filter(rule => rule.id !== action.payload.id);
        return newState;

    // (THÊM MỚI v9.0.3) Action mới để tải luật từ tệp
    case 'ADD_SPECIFIC_WORLD_KNOWLEDGE_RULE': {
        // payload là một object rule hoàn chỉnh { id, content, enabled }
        newState.worldKnowledge.push(action.payload);
        return newState;
    }

    // (THÊM MỚI v10.0.10) Action mới để THAY THẾ luật từ tệp
    case 'SET_WORLD_KNOWLEDGE_FROM_FILE': {
        // payload là một mảng các object rule
        newState.worldKnowledge = action.payload;
        return newState;
    }

    // --- (MỚI 1.1) QUẢN LÝ TỪ ĐIỂN ĐA VŨ TRỤ ---
    case 'ADD_ENCYCLOPEDIA_ENTRY': {
        newState.encyclopedia.push({ id: crypto.randomUUID(), keys: '', content: '' });
        return newState;
    }
    case 'UPDATE_ENCYCLOPEDIA_ENTRY': {
        const { id, updates } = action.payload;
        newState.encyclopedia = newState.encyclopedia.map(entry => 
            entry.id === id ? { ...entry, ...updates } : entry
        );
        return newState;
    }
    case 'DELETE_ENCYCLOPEDIA_ENTRY': {
        newState.encyclopedia = newState.encyclopedia.filter(entry => entry.id !== action.payload.id);
        return newState;
    }
    case 'SET_ENCYCLOPEDIA_FROM_FILE': {
        newState.encyclopedia = action.payload;
        return newState;
    }
    case 'AUTO_ADD_ENCYCLOPEDIA': {
        const { Keyword, Content } = action.payload;
        const existingIndex = newState.encyclopedia.findIndex(e => e.keys.toLowerCase() === Keyword.toLowerCase());
        if (existingIndex > -1) {
            newState.encyclopedia[existingIndex].content = Content; // Cập nhật mô tả mới nhất
        } else {
            newState.encyclopedia.push({ id: crypto.randomUUID(), keys: Keyword, content: Content });
        }
        return newState;
    }
    // ------------------------------------------

    default:
      return state;
  }
}
// --- (KẾT THÚC V9.0.0) Knowledge Base Reducer ---


// --- UI Component Definitions ---




const GameSetupScreen = ({ 
    goHome, gameSettings, handleInputChange, initializeGame, isLoading, apiKeys, 
    setInputApiKey, setShowApiModal, handleFetchSuggestions, isFetchingSuggestions,
    handleGenerateBackstory, isGeneratingContent, apiMode, handleGenerateDifficultyDescription, isGeneratingDifficultyDesc,
    addInitialWorldElement, removeInitialWorldElement, handleInitialElementChange, handleGenerateInitialElementDescription,
    isGeneratingInitialElementDesc, handleGenerateGoal, isGeneratingGoal,
    handleGenerateCharacterName, isGeneratingCharacterName, 
    handleGenerateInitialSkill, isGeneratingInitialSkill,
    handleSaveSetupToFile, handleLoadSetupFromFile,
    addCoreRule, updateCoreRule, deleteCoreRule,
    handleAutoGenerateSetup, isAutoGeneratingSetup // THÊM PROPS
}) => {
    const fileInputRef = useRef(null);
    const handleLoadClick = () => {
        fileInputRef.current.click();
    };
    const [quickIdea, setQuickIdea] = useState(''); // THÊM STATE CHO Ô NHẬP

    return (
    <div className="min-h-screen bg-gray-800 text-white p-4 md:p-6 flex flex-col items-center">
      <div className="w-full max-w-4xl bg-gray-700 p-6 md:p-8 rounded-xl shadow-2xl relative">
        <button onClick={goHome} className="absolute top-4 left-4 text-purple-400 hover:text-purple-300 text-sm flex items-center bg-gray-600 hover:bg-gray-500 p-2 rounded-lg shadow transition-colors">
            ↩️ Về Trang Chủ
        </button>
        <h2 className="text-3xl md:text-4xl font-bold text-purple-400 mb-8 text-center pt-10 sm:pt-0">Kiến Tạo Thế Giới Của Ngươi</h2>
        
        {/* --- KHỐI MA THUẬT: TỰ ĐỘNG KHỞI TẠO BỐI CẢNH --- */}
        <div className="bg-gradient-to-r from-indigo-900/40 to-purple-900/40 p-5 md:p-6 rounded-2xl border border-indigo-500/30 mb-8 shadow-[0_0_20px_rgba(99,102,241,0.15)] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/20 rounded-full blur-[50px] pointer-events-none"></div>
            <h3 className="text-xl font-black text-indigo-300 mb-2 flex items-center gap-2">
                <span className="text-2xl animate-bounce">✨</span> Lười Biếng? Để AI Thiết Kế Giúp Bạn!
            </h3>
            <p className="text-sm text-indigo-200/80 mb-4 leading-relaxed">
                Chỉ cần ném vài từ khóa (VD: <i>Xuyên không thành ác nữ, Cyberpunk nuôi mèo, Harry potter phiên bản người Việt...</i>). AI sẽ tự động điền toàn bộ Bối cảnh, Nhân vật, Mục tiêu, Luật lệ và NPC cho bạn!
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
                <textarea value={quickIdea} onChange={(e) => setQuickIdea(e.target.value)} placeholder="Nhập ý tưởng điên rồ của bạn vào đây..." className="flex-grow p-3 bg-[#0B0F19]/60 border border-indigo-500/50 rounded-xl text-white text-sm focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-500" rows="2"/>
                <button onClick={() => handleAutoGenerateSetup(quickIdea)} disabled={isAutoGeneratingSetup || !quickIdea || (apiMode === 'userKey' && apiKeys.length === 0)} className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition-all disabled:opacity-50 disabled:grayscale flex items-center justify-center min-w-[160px]">
                    {isAutoGeneratingSetup ? <><span className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin mr-2"></span> Đang tạo...</> : '🚀 Ma Thuật'}
                </button>
            </div>
            <div className="mt-4 border-t border-indigo-500/30 pt-4 flex items-center justify-center opacity-50">
                <span className="text-xs uppercase tracking-[0.2em] font-bold text-indigo-300">Hoặc tự điền thủ công bên dưới</span>
            </div>
        </div>
        {/* ------------------------------------------------ */}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 mb-6">
            <div className="space-y-6">
                <fieldset className="border border-gray-600 p-4 rounded-lg">
                    <legend className="text-xl font-semibold text-pink-400 px-2 flex items-center gap-2">
                        📜 Bối Cảnh Truyện
                    </legend>
                    <div className="mt-4 space-y-4">
                        <div>
                            <label htmlFor="theme" className="block text-lg font-medium text-gray-300 mb-1">Thể loại:</label>
                            <div className="flex items-center gap-2">
                                <input type="text" name="theme" id="theme" value={gameSettings.theme} onChange={handleInputChange} placeholder="VD: Tiên hiệp, Harry Potter..." className="w-full p-3 bg-gray-600 border border-gray-500 rounded-lg focus:ring-pink-500 focus:border-pink-500" />
                                <button onClick={() => handleFetchSuggestions('theme')} disabled={isFetchingSuggestions || (apiMode === 'userKey' && apiKeys.length === 0)} className="p-3 bg-pink-600 hover:bg-pink-700 rounded-lg disabled:bg-gray-500" title="✨ Gợi ý Chủ đề">
                                    {isFetchingSuggestions ? <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div> : '✨'}
                                </button>
                            </div>
                        </div>
                        <div>
                            <label htmlFor="setting" className="block text-lg font-medium text-gray-300 mb-1">Thế Giới/Bối Cảnh Chi Tiết:</label>
                             <div className="flex items-center gap-2">
                                <input type="text" name="setting" id="setting" value={gameSettings.setting} onChange={handleInputChange} placeholder="VD: Đại Lục Phong Vân, Hogwarts..." className="w-full p-3 bg-gray-600 border border-gray-500 rounded-lg focus:ring-pink-500 focus:border-pink-500" />
                                <button onClick={() => handleFetchSuggestions('setting')} disabled={isFetchingSuggestions || (apiMode === 'userKey' && apiKeys.length === 0)} className="p-3 bg-pink-600 hover:bg-pink-700 rounded-lg disabled:bg-gray-500" title="✨ Gợi ý Bối cảnh">
                                    {isFetchingSuggestions ? <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div> : '✨'}
                                </button>
                            </div>
                        </div>

                        {/* --- (MỚI) KHỐI GIAO DIỆN CHẾ ĐỘ ĐỒNG NHÂN --- */}
                        <div className="mt-4 bg-indigo-900/20 p-3 rounded-lg border border-indigo-500/30">
                            <div className="flex items-center">
                                <input type="checkbox" name="isFanfiction" id="isFanfiction" checked={gameSettings.isFanfiction} onChange={handleInputChange} className="h-5 w-5 text-indigo-500 bg-gray-600 border-gray-500 rounded focus:ring-indigo-600 focus:ring-offset-gray-800" />
                                <label htmlFor="isFanfiction" className="ml-2 text-[15px] font-bold text-indigo-300 uppercase tracking-wide">📚 Bật Chế Độ Đồng Nhân (Fanfic)</label>
                            </div>
                            
                            {gameSettings.isFanfiction && (
                                <div className="mt-3 pl-7 border-l-2 border-indigo-500/50 animate-[fadeIn_0.3s_ease-out]">
                                    <label htmlFor="fanfictionIP" className="block text-sm font-medium text-gray-300 mb-1">Tên Tác Phẩm Gốc (Anime/Truyện):</label>
                                    <input type="text" name="fanfictionIP" id="fanfictionIP" value={gameSettings.fanfictionIP} onChange={handleInputChange} placeholder="VD: Naruto, Harry Potter, Doraemon..." className="w-full p-2.5 bg-gray-800 border border-indigo-500/50 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-sm shadow-inner" />
                                    <p className="text-[11px] text-gray-400 mt-1.5 italic leading-tight">Khi kích hoạt, AI sẽ tải dữ liệu sức mạnh gốc, giữ nguyên tính cách nhân vật (Canon) và cho phép bạn tận dụng việc biết trước cốt truyện.</p>
                                </div>
                            )}
                        </div>
                        {/* --- KẾT THÚC KHỐI ĐỒNG NHÂN --- */}

                        {/* --- KHỐI GIAO DIỆN CHỌN VĂN PHONG KỂ CHUYỆN --- */}
                        <div className="mt-4">
                            <label htmlFor="narratorStyle" className="block text-lg font-medium text-gray-300 mb-1">Văn Phong Kể Chuyện:</label>
                            <select name="narratorStyle" id="narratorStyle" value={gameSettings.narratorStyle} onChange={handleInputChange} className="w-full p-3 bg-gray-600 border border-gray-500 rounded-lg focus:ring-pink-500 focus:border-pink-500">
                                <option value="Mặc định (Tùy AI)">Mặc định (Tùy AI)</option>
                                <option value="Kiếm Hiệp / Cổ Đại">Kiếm Hiệp / Cổ Đại</option>
                                <option value="Đông Phương Huyền Huyễn">Đông Phương Huyền Huyễn (Tiên Hiệp)</option>
                                <option value="Tây Phương Kỳ Huyễn (Fantasy)">Tây Phương Kỳ Huyễn (Fantasy)</option>
                                <option value="Lịch Sử Quân Sự">Lịch Sử Quân Sự</option>
                                <option value="Đô Thị Hiện Đại">Đô Thị Hiện Đại</option>
                            </select>
                        </div>

                    </div>
                </fieldset>
                <fieldset className="border border-gray-600 p-4 rounded-lg">
                    <legend className="text-xl font-semibold text-teal-400 px-2">🎲 Độ Khó & Nội Dung</legend>
                    <div className="mt-2 space-y-4">
                        <div>
                            <label htmlFor="difficulty" className="block text-lg font-medium text-gray-300 mb-1">Chọn Độ Khó:</label>
                            <select name="difficulty" id="difficulty" value={gameSettings.difficulty} onChange={handleInputChange} className="w-full p-3 bg-gray-600 border border-gray-500 rounded-lg focus:ring-teal-500 focus:border-teal-500">
                                <option value="Dễ">Dễ - Dành cho người mới</option>
                                <option value="Thường">Thường - Cân bằng, phù hợp đa số</option>
                                <option value="Khó">Khó - Thử thách cao, cần tính toán</option>
                                <option value="Ác Mộng">Ác Mộng - Cực kỳ khó</option>
                                <option value="Tuỳ Chỉnh AI">Tuỳ Chỉnh AI - Để AI mô tả</option>
                            </select>
                        </div>
                        {(gameSettings.difficulty === "Tuỳ Chỉnh AI" || gameSettings.difficultyDescription) && (
                            <div>
                                <label htmlFor="difficultyDescription" className="block text-lg font-medium text-gray-300 mb-1">Mô Tả Độ Khó:</label>
                                <div className="flex items-center gap-2">
                                    <textarea name="difficultyDescription" id="difficultyDescription" value={gameSettings.difficultyDescription} onChange={handleInputChange} rows="2" placeholder="AI sẽ mô tả độ khó ở đây..." className="w-full p-3 bg-gray-600 border border-gray-500 rounded-lg focus:ring-teal-500 focus:border-teal-500" />
                                    {gameSettings.difficulty === "Tuỳ Chỉnh AI" && (
                                        <button onClick={handleGenerateDifficultyDescription} disabled={isGeneratingDifficultyDesc || (apiMode === 'userKey' && apiKeys.length === 0)} className="p-3 bg-teal-600 hover:bg-teal-700 rounded-lg disabled:bg-gray-500 self-start" title="✨ AI Tạo Mô Tả Độ Khó">
                                            {isGeneratingDifficultyDesc ? <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div> : '✨'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}
                        <div className="flex items-center mt-3">
                            <input type="checkbox" name="allowNsfw" id="allowNsfw" checked={gameSettings.allowNsfw} onChange={handleInputChange} className="h-5 w-5 text-red-500 bg-gray-600 border-gray-500 rounded focus:ring-red-600 focus:ring-offset-gray-800" />
                            <label htmlFor="allowNsfw" className="ml-2 text-sm font-medium text-gray-300">Cho phép nội dung 18+ (NSFW)</label>
                        </div>
                         <p className="text-xs text-gray-400 italic">Khi tick chọn, AI sẽ được phép tạo các nội dung nhạy cảm, bạo lực hoặc tình cảm sâu sắc tùy theo diễn biến cốt truyện.</p>
                    </div>
                </fieldset>
            </div>

            {/* *** START OF RESTORED CHARACTER SECTION *** */}
            <div className="space-y-6">
                <fieldset className="border border-gray-600 p-4 rounded-lg">
                    <legend className="text-xl font-semibold text-sky-400 px-2 flex items-center gap-2">
                        👤 Nhân Vật Của Ngươi
                    </legend>
                    <div className="mt-4 space-y-4">
                        <div>
                            <label htmlFor="characterName" className="block text-lg font-medium text-gray-300 mb-1">Tên Nhân Vật:</label>
                            <div className="flex items-center gap-2">
                                <input type="text" name="characterName" id="characterName" value={gameSettings.characterName} onChange={handleInputChange} placeholder="VD: Lãng Vô Cầu..." className="w-full p-3 bg-gray-600 border border-gray-500 rounded-lg focus:ring-sky-500 focus:border-sky-500" />
                                 <button onClick={handleGenerateCharacterName} disabled={isGeneratingCharacterName || (apiMode === 'userKey' && apiKeys.length === 0)} className="p-3 bg-sky-600 hover:bg-sky-700 rounded-lg disabled:bg-gray-500" title="✨ AI Gợi Ý Tên">
                                    {isGeneratingCharacterName ? <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div> : '✨'}
                                </button>
                            </div>
                        </div>

                         <div>
                            <label htmlFor="characterGender" className="block text-lg font-medium text-gray-300 mb-1">Giới Tính:</label>
                            <select name="characterGender" id="characterGender" value={gameSettings.characterGender} onChange={handleInputChange} className="w-full p-3 bg-gray-600 border border-gray-500 rounded-lg focus:ring-sky-500 focus:border-sky-500">
                                <option value="Không xác định">Không xác định</option>
                                <option value="Nam">Nam</option>
                                <option value="Nữ">Nữ</option>
                                <option value="Khác">Khác</option>
                            </select>
                        </div>

                        <div>
                            <label htmlFor="characterPersonality" className="block text-lg font-medium text-gray-300 mb-1">Tính Cách:</label>
                            <select name="characterPersonality" id="characterPersonality" value={gameSettings.characterPersonality} onChange={handleInputChange} className="w-full p-3 bg-gray-600 border border-gray-500 rounded-lg focus:ring-sky-500 focus:border-sky-500">
                                {PLAYER_PERSONALITIES.map(p => <option key={p} value={p}>{p}</option>)}
                            </select>
                        </div>
                        {gameSettings.characterPersonality === 'Tùy chỉnh...' && (
                            <div>
                                <label htmlFor="customCharacterPersonality" className="block text-lg font-medium text-gray-300 mb-1">Tính Cách Tùy Chỉnh:</label>
                                <input type="text" name="customCharacterPersonality" id="customCharacterPersonality" value={gameSettings.customCharacterPersonality} onChange={handleInputChange} placeholder="VD: Vô sỉ, ham tiền, sợ vợ..." className="w-full p-3 bg-gray-600 border border-gray-500 rounded-lg focus:ring-sky-500 focus:border-sky-500" />
                            </div>
                        )}
                        <div>
                            <label htmlFor="characterBackstory" className="block text-lg font-medium text-gray-300 mb-1">Tiểu Sử:</label>
                            <div className="flex items-start gap-2">
                                <textarea name="characterBackstory" id="characterBackstory" value={gameSettings.characterBackstory} onChange={handleInputChange} rows="3" placeholder="Mô tả ngắn về quá khứ nhân vật..." className="w-full p-3 bg-gray-600 border border-gray-500 rounded-lg focus:ring-sky-500 focus:border-sky-500" />
                                <button onClick={handleGenerateBackstory} disabled={isGeneratingContent || (apiMode === 'userKey' && apiKeys.length === 0)} className="p-3 bg-sky-600 hover:bg-sky-700 rounded-lg disabled:bg-gray-500" title="✨ AI Tạo Tiểu Sử">
                                    {isGeneratingContent ? <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div> : '✨'}
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center mt-3">
                            <input type="checkbox" name="useCharacterGoal" id="useCharacterGoal" checked={gameSettings.useCharacterGoal} onChange={handleInputChange} className="h-5 w-5 text-red-500 bg-gray-600 border-gray-500 rounded focus:ring-red-600 focus:ring-offset-gray-800" />
                            <label htmlFor="useCharacterGoal" className="ml-2 text-sm font-medium text-gray-300">Sử dụng Mục Tiêu/Động Lực Cốt Lõi (Rất quan trọng)</label>
                        </div>
                        {gameSettings.useCharacterGoal && (
                             <div>
                                <label htmlFor="characterGoal" className="block text-lg font-medium text-gray-300 mb-1">Mục Tiêu:</label>
                                <div className="flex items-center gap-2">
                                    <input type="text" name="characterGoal" id="characterGoal" value={gameSettings.characterGoal} onChange={handleInputChange} placeholder="VD: Trở thành kẻ mạnh nhất, trả thù..." className="w-full p-3 bg-gray-600 border border-gray-500 rounded-lg focus:ring-red-500 focus:border-red-500" />
                                    <button onClick={handleGenerateGoal} disabled={isGeneratingGoal || (apiMode === 'userKey' && apiKeys.length === 0)} className="p-3 bg-red-600 hover:bg-red-700 rounded-lg disabled:bg-gray-500" title="✨ AI Gợi Ý Mục Tiêu">
                                        {isGeneratingGoal ? <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div> : '✨'}
                                    </button>
                                </div>
                            </div>
                        )}
                        <div>
                            <label htmlFor="preferredInitialSkill" className="block text-lg font-medium text-gray-300 mb-1">Kỹ Năng Khởi Đầu (Tùy chọn):</label>
                             <div className="flex items-center gap-2">
                                <input type="text" name="preferredInitialSkill" id="preferredInitialSkill" value={gameSettings.preferredInitialSkill} onChange={handleInputChange} placeholder="VD: Hỏa Cầu Thuật, Kiếm Thuật Cơ Bản..." className="w-full p-3 bg-gray-600 border border-gray-500 rounded-lg focus:ring-sky-500 focus:border-sky-500" />
                                <button onClick={handleGenerateInitialSkill} disabled={isGeneratingInitialSkill || (apiMode === 'userKey' && apiKeys.length === 0)} className="p-3 bg-sky-600 hover:bg-sky-700 rounded-lg disabled:bg-gray-500" title="✨ AI Gợi Ý Kỹ Năng">
                                    {isGeneratingInitialSkill ? <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div> : '✨'}
                                </button>
                            </div>
                        </div>
                    </div>
                </fieldset>
            </div>
             {/* *** END OF RESTORED CHARACTER SECTION *** */}

        </div>

        <fieldset className="border-2 border-amber-600 p-4 rounded-lg mb-6 bg-gray-700/30">
            <legend className="text-xl font-semibold text-amber-300 px-2 flex items-center">
                🌍 Luật Lệ Cốt Lõi Của Thế Giới (Bất biến khi vào game)
            </legend>
            <div className="mt-3 space-y-3 max-h-60 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-amber-500 scrollbar-track-gray-700">
                {gameSettings.coreRules.map((rule, index) => (
                    <div key={rule.id} className="p-3 bg-gray-600/50 rounded-lg flex items-center gap-3">
                        <textarea
                            value={rule.content}
                            onChange={(e) => updateCoreRule(rule.id, e.target.value)}
                            placeholder="Nhập một luật lệ cốt lõi (VD: 'Tất cả rồng đều sợ nước')..."
                            className="flex-grow bg-gray-700 border border-gray-500 rounded-lg p-2 text-sm text-gray-200 focus:ring-amber-500 focus:border-amber-500"
                            rows="2"
                        />
                        <button onClick={() => removeCoreRule(rule.id)} className="p-2 text-red-400 hover:bg-red-900/30 rounded-lg transition-colors" title="Xóa luật lệ">
                            <span className="material-symbols-outlined">delete</span>
                        </button>
                    </div>
                ))}
            </div>
            <button onClick={addCoreRule} className="mt-4 w-full p-3 bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 font-bold rounded-lg border border-amber-600/50 transition-all flex items-center justify-center gap-2">
                <span className="material-symbols-outlined">add_circle</span>
                Thêm Luật Lệ Mới
            </button>
        </fieldset>
      </div>
    </div>
  );
};

const CharacterInfoModal = ({ 
    coreMemories, 
    knowledge, 
    coreRules, 
    show, 
    onClose, 
    characterName, 
    finalPersonality, 
    handleRemoveStatus, 
    handleRemoveNpcStatus, 
    handleRemoveSpecificEmotion, 
    handleDeleteNpc, 
    setEditingNpc, 
    setShowEditXungHoModal, 
    setShowEditNpcModal, 
    onEditGenericLore, 
    onDeleteGenericLore, 
    openQuickLoreModal 
}) => {
    const [activeTab, setActiveTab] = useState('character');
    const [expandedNpc, setExpandedNpc] = useState(null);
    const [npcSearchTerm, setNpcSearchTerm] = useState('');
    const [npcCurrentPage, setNpcCurrentPage] = useState(1);
    const NPCS_PER_PAGE = 5;

    const tabs = [
        { id: 'character', label: 'Nhân Vật', icon: '👤' },
        { id: 'core_memories', label: 'Ký Ức Cốt Lõi', icon: '🌟' },
        { id: 'interaction', label: 'Tương Tác', icon: '🗣️' },
        { id: 'world', label: 'Thế Giới', icon: '🌍' }
    ];

    const getStatusIcon = (type) => {
        switch (type?.toLowerCase()) {
            case 'buff': return '✅';
            case 'debuff': return '💔';
            case 'injury': return '⚠️';
            default: return 'ℹ️';
        }
    };

    const renderSection = (title, items, icon, color, renderItem, emptyMsg = "Không có dữ liệu.", onAdd = null) => (
        <div className="mb-8 last:mb-0">
            <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-2">
                <h4 className={`text-lg font-bold ${color} flex items-center gap-2`}>
                    <span className="text-xl">{icon}</span> {title}
                </h4>
                {onAdd && (
                    <button onClick={onAdd} className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white transition-colors" title={`Thêm ${title}`}>
                        <span className="material-symbols-outlined text-lg">add</span>
                    </button>
                )}
            </div>
            {items && items.length > 0 ? (
                <ul className="space-y-3">
                    {items.map((item, index) => renderItem(item, index, color))}
                </ul>
            ) : (
                <p className="text-gray-500 italic text-sm bg-black/20 p-4 rounded-xl border border-white/5 text-center">{emptyMsg}</p>
            )}
        </div>
    );

    const renderTabContent = () => {
        switch (activeTab) {
            case 'character':
                return (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* CỘT TRÁI: TỔNG QUAN & TRẠNG THÁI */}
                        <div className="lg:col-span-4 space-y-6">
                            {/* CARD TỔNG QUAN */}
                            <div className="bg-surface-container rounded-3xl p-6 border border-outline-variant/30 shadow-xl relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-primary/10 transition-colors"></div>
                                <div className="relative z-10">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary border border-primary/30">
                                            <span className="material-symbols-outlined text-2xl">person</span>
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-bold text-primary uppercase tracking-widest">Hồ Sơ Nhân Vật</h4>
                                            <p className="text-xl font-bold text-on-surface tracking-tight">{characterName || "Vô Danh"}</p>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="bg-surface-container-low rounded-2xl p-4 border border-outline-variant/20">
                                            <p className="text-[10px] font-bold text-primary/60 uppercase tracking-widest mb-1">Bản Tính</p>
                                            <p className="text-sm text-on-surface leading-relaxed font-medium">{finalPersonality || "Chưa xác định"}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* CARD TRẠNG THÁI */}
                            <div className="bg-surface-container rounded-3xl p-6 border border-outline-variant/30 shadow-xl">
                                <div className="flex items-center justify-between mb-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-secondary/20 flex items-center justify-center text-secondary border border-secondary/30">
                                            <span className="material-symbols-outlined text-xl">bolt</span>
                                        </div>
                                        <h4 className="text-sm font-bold text-secondary uppercase tracking-widest">Trạng Thái</h4>
                                    </div>
                                    <button onClick={() => onEditGenericLore({ id: crypto.randomUUID(), name: '', description: '', type: 'neutral', duration: 'vô hạn', effects: '', source: 'Hệ thống' }, 'playerStatus')} className="w-8 h-8 rounded-full bg-secondary/10 flex items-center justify-center text-secondary hover:bg-secondary hover:text-on-secondary transition-all">
                                        <span className="material-symbols-outlined text-lg">add</span>
                                    </button>
                                </div>
                                
                                <div className="space-y-3">
                                    {knowledge.playerStatus && knowledge.playerStatus.length > 0 ? (
                                        knowledge.playerStatus.map((item, index) => {
                                            const isBuff = item.type?.toLowerCase() === 'buff';
                                            const isDebuff = item.type?.toLowerCase() === 'debuff';
                                            const isInjury = item.type?.toLowerCase() === 'injury';
                                            
                                            let statusColor = "text-on-surface";
                                            let statusBg = "bg-surface-container-low";
                                            let statusIcon = "info";
                                            
                                            if (isBuff) { statusColor = "text-green-400"; statusBg = "bg-green-400/5"; statusIcon = "check_circle"; }
                                            else if (isDebuff) { statusColor = "text-red-400"; statusBg = "bg-red-400/5"; statusIcon = "error"; }
                                            else if (isInjury) { statusColor = "text-orange-400"; statusBg = "bg-orange-400/5"; statusIcon = "warning"; }

                                            return (
                                                <div key={`status-${index}`} className={`${statusBg} rounded-2xl p-4 border border-outline-variant/20 group hover:border-secondary/30 transition-all`}>
                                                    <div className="flex justify-between items-start mb-2">
                                                        <div className="flex items-center gap-2">
                                                            <span className={`material-symbols-outlined text-lg ${statusColor}`}>{statusIcon}</span>
                                                            <span className={`font-bold text-sm ${statusColor}`}>{item.name}</span>
                                                        </div>
                                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <button onClick={() => onEditGenericLore(item, 'playerStatus')} className="p-1 text-primary hover:bg-primary/10 rounded"><span className="material-symbols-outlined text-sm">edit</span></button>
                                                            <button onClick={() => onDeleteGenericLore(item, 'playerStatus')} className="p-1 text-error hover:bg-error/10 rounded"><span className="material-symbols-outlined text-sm">delete</span></button>
                                                        </div>
                                                    </div>
                                                    <p className="text-xs text-on-surface-variant leading-relaxed mb-2">{cleanLoreDescription(item.description)}</p>
                                                    {item.effects && <div className="text-[10px] text-secondary/70 font-bold uppercase tracking-wider bg-secondary/5 px-2 py-1 rounded-md inline-block">Hiệu ứng: {item.effects}</div>}
                                                </div>
                                            );
                                        })
                                    ) : (
                                        <p className="text-xs text-on-surface-variant italic text-center py-4">Cơ thể đang ở trạng thái bình thường.</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* CỘT GIỮA: DANH HIỆU & KỸ NĂNG */}
                        <div className="lg:col-span-4 space-y-6">
                            {/* CARD DANH HIỆU */}
                            <div className="bg-surface-container rounded-3xl p-6 border border-outline-variant/30 shadow-xl">
                                <div className="flex items-center justify-between mb-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary border border-primary/30">
                                            <span className="material-symbols-outlined text-xl">military_tech</span>
                                        </div>
                                        <h4 className="text-sm font-bold text-primary uppercase tracking-widest">Danh Hiệu</h4>
                                    </div>
                                    <button onClick={() => onEditGenericLore({ id: crypto.randomUUID(), Name: '', Description: '', Scope: 'Chung', Faction: 'Tất cả', Tone: 'Trung lập', Effect: '' }, 'titles')} className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary hover:bg-primary hover:text-on-primary transition-all">
                                        <span className="material-symbols-outlined text-lg">add</span>
                                    </button>
                                </div>

                                <div className="space-y-3">
                                    {knowledge.titles && knowledge.titles.length > 0 ? (
                                        knowledge.titles.map((item, index) => (
                                            <div key={`title-${index}`} className="bg-surface-container-low rounded-2xl p-4 border border-outline-variant/20 group hover:border-primary/30 transition-all">
                                                <div className="flex justify-between items-start mb-2">
                                                    <span className="text-sm font-bold text-on-surface tracking-tight">[{item.Scope || 'Chung'}] {item.Name}</span>
                                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button onClick={() => onEditGenericLore(item, 'titles')} className="p-1 text-primary hover:bg-primary/10 rounded"><span className="material-symbols-outlined text-sm">edit</span></button>
                                                        <button onClick={() => onDeleteGenericLore(item, 'titles')} className="p-1 text-error hover:bg-error/10 rounded"><span className="material-symbols-outlined text-sm">delete</span></button>
                                                    </div>
                                                </div>
                                                <p className="text-xs text-on-surface-variant leading-relaxed">{cleanLoreDescription(item.Effect || item.Description)}</p>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-xs text-on-surface-variant italic text-center py-4">Chưa có danh hiệu nào được ghi nhận.</p>
                                    )}
                                </div>
                            </div>

                            {/* CARD KỸ NĂNG */}
                            <div className="bg-surface-container rounded-3xl p-6 border border-outline-variant/30 shadow-xl">
                                <div className="flex items-center justify-between mb-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-tertiary/20 flex items-center justify-center text-tertiary border border-tertiary/30">
                                            <span className="material-symbols-outlined text-xl">auto_fix_high</span>
                                        </div>
                                        <h4 className="text-sm font-bold text-tertiary uppercase tracking-widest">Kỹ Năng</h4>
                                    </div>
                                    <button onClick={() => onEditGenericLore({ id: crypto.randomUUID(), Name: '', Description: '', level: 'Sơ Cấp', Type: 'Chủ Động', Tier: 'Sơ Cấp', Tags: [] }, 'playerSkills')} className="w-8 h-8 rounded-full bg-tertiary/10 flex items-center justify-center text-tertiary hover:bg-tertiary hover:text-on-tertiary transition-all">
                                        <span className="material-symbols-outlined text-lg">add</span>
                                    </button>
                                </div>

                                <div className="space-y-3">
                                    {knowledge.playerSkills && knowledge.playerSkills.length > 0 ? (
                                        knowledge.playerSkills.map((item, index) => (
                                            <div key={`skill-${index}`} className="bg-surface-container-low rounded-2xl p-4 border border-outline-variant/20 group hover:border-tertiary/30 transition-all">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div>
                                                        <span className="text-sm font-bold text-on-surface tracking-tight">{item.Name}</span>
                                                        <span className="ml-2 text-[10px] font-bold text-tertiary bg-tertiary/10 px-2 py-0.5 rounded-full uppercase">{item.level || 'Sơ Cấp'}</span>
                                                    </div>
                                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button onClick={() => onEditGenericLore(item, 'playerSkills')} className="p-1 text-primary hover:bg-primary/10 rounded"><span className="material-symbols-outlined text-sm">edit</span></button>
                                                        <button onClick={() => onDeleteGenericLore(item, 'playerSkills')} className="p-1 text-error hover:bg-error/10 rounded"><span className="material-symbols-outlined text-sm">delete</span></button>
                                                    </div>
                                                </div>
                                                <p className="text-xs text-on-surface-variant leading-relaxed">{cleanLoreDescription(item.Description)}</p>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-xs text-on-surface-variant italic text-center py-4">Chưa sở hữu kỹ năng đặc biệt nào.</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* CỘT PHẢI: BALO ĐỒ */}
                        <div className="lg:col-span-4">
                            <div className="bg-surface-container rounded-3xl p-6 border border-outline-variant/30 shadow-xl h-full">
                                <div className="flex items-center justify-between mb-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center text-orange-400 border border-orange-500/30">
                                            <span className="material-symbols-outlined text-xl">backpack</span>
                                        </div>
                                        <h4 className="text-sm font-bold text-orange-400 uppercase tracking-widest">Balo Đồ</h4>
                                    </div>
                                    <button onClick={() => onEditGenericLore({ id: crypto.randomUUID(), Name: '', Description: '', Type: 'Vật phẩm', Uses: 1, Equippable: false, Consumable: true, Usable: true }, 'inventory')} className="w-8 h-8 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-400 hover:bg-orange-500 hover:text-white transition-all">
                                        <span className="material-symbols-outlined text-lg">add</span>
                                    </button>
                                </div>

                                <div className="space-y-3">
                                    {knowledge.inventory && knowledge.inventory.length > 0 ? (
                                        knowledge.inventory.map((item, index) => (
                                            <div key={`inventory-${index}`} className="bg-surface-container-low rounded-2xl p-4 border border-outline-variant/20 group hover:border-orange-500/30 transition-all">
                                                <div className="flex justify-between items-start mb-2">
                                                    <span className="text-sm font-bold text-on-surface tracking-tight">{item.Name}</span>
                                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button onClick={() => onEditGenericLore(item, 'inventory')} className="p-1 text-primary hover:bg-primary/10 rounded"><span className="material-symbols-outlined text-sm">edit</span></button>
                                                        <button onClick={() => onDeleteGenericLore(item, 'inventory')} className="p-1 text-error hover:bg-error/10 rounded"><span className="material-symbols-outlined text-sm">delete</span></button>
                                                    </div>
                                                </div>
                                                <p className="text-xs text-on-surface-variant leading-relaxed mb-2">{cleanLoreDescription(item.Description)}</p>
                                                <div className="flex flex-wrap gap-1">
                                                    {item.Type && <span className="text-[9px] font-bold text-orange-400/70 uppercase tracking-wider bg-orange-500/5 px-2 py-0.5 rounded-md border border-orange-500/10">{item.Type}</span>}
                                                    {item.Uses > 0 && <span className="text-[9px] font-bold text-orange-400/70 uppercase tracking-wider bg-orange-500/5 px-2 py-0.5 rounded-md border border-orange-500/10">Sử dụng: {item.Uses}</span>}
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-xs text-on-surface-variant italic text-center py-4">Balo trống rỗng.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 'core_memories':
                return renderSection("Ký Ức Cốt Lõi", coreMemories, '🌟', "text-amber-400", (memory, index) => (
                    <li key={`core-mem-${index}`} className="text-amber-100 p-3 bg-[#161B29] border-l-4 border-amber-400 rounded-r-lg shadow-sm font-medium leading-relaxed">
                        {memory.content}
                    </li>
                ), "Chưa có ký ức cốt lõi nào.");     
            case 'interaction': {
                // --- (MỚI) LOGIC TÌM KIẾM -> SORT -> PHÂN TRANG ---
                const processedNpcs = (knowledge.npcs || [])
                    .filter(npc => (npc.Name || "").toLowerCase().includes(npcSearchTerm.toLowerCase()))
                    // Đẩy NPC đang ở hiện trường (isInScene) lên đầu danh sách
                    .sort((a, b) => (b.isInScene === true ? 1 : 0) - (a.isInScene === true ? 1 : 0));
                
                const totalPages = Math.ceil(processedNpcs.length / NPCS_PER_PAGE) || 1;
                const paginatedNpcs = processedNpcs.slice((npcCurrentPage - 1) * NPCS_PER_PAGE, npcCurrentPage * NPCS_PER_PAGE);

                return (
                    <div className="flex flex-col h-full">
                        {/* THANH TÌM KIẾM NPC */}
                        <div className="sticky top-0 bg-[#0B0F19] pb-4 z-10 mb-2">
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500 text-lg">🔍</span>
                                <input 
                                    type="text" 
                                    placeholder="Tìm kiếm nhân vật..." 
                                    value={npcSearchTerm}
                                    onChange={(e) => setNpcSearchTerm(e.target.value)}
                                    className="w-full bg-[#161B29] text-gray-200 text-sm border border-[#2E3C56] rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500 shadow-inner transition-all"
                                />
                            </div>
                        </div>

                        {/* RENDER ACCORDION DANH SÁCH NPC (Đã phân trang) */}
                        {renderSection("Danh Sách Nhân Vật", paginatedNpcs, '🗣️', "text-sky-400", (npc, index, color) => {
                            const isExpanded = expandedNpc === npc.Name;
                            const relationship = knowledge.relationships ? knowledge.relationships[npc.Name] : null;
                            const displayName = processNarration(npc.Name || "Không rõ tên");

                            return (
                                <li key={`npc-${index}`} className={`text-gray-300 bg-[#161B29] border-l-4 rounded-r-xl shadow-md hover:bg-[#1D2438] transition-colors overflow-hidden ${npc.isInScene ? 'border-green-500' : 'border-sky-500'}`}>
                                    
                                    {/* --- Accordion Header --- */}
                                    <div 
                                        className="p-4 cursor-pointer flex justify-between items-center"
                                        onClick={() => setExpandedNpc(isExpanded ? null : npc.Name)}
                                    >
                                        <div className="flex items-center gap-3">
                                            <strong className={`text-lg ${npc.isInScene ? 'text-green-400' : color}`}>{displayName}</strong>
                                            {npc.isInScene && (
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-green-400 bg-green-900/20 py-0.5 px-2 rounded-md border border-green-500/30 animate-pulse">
                                                    Đang gặp mặt
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-4">
                                            {npc.Personality && <span className="hidden md:inline-block text-[11px] text-sky-300/80 italic max-w-[250px] truncate">{npc.Personality}</span>}
                                            <span className="text-sky-500 font-bold text-lg transform transition-transform duration-300" style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                                                ▼
                                            </span>
                                        </div>
                                    </div>

                                    {/* --- Accordion Body --- */}
                                    {isExpanded && (
                                        <div className="p-4 pt-0 border-t border-gray-700/50 space-y-4 bg-black/10 animate-[fadeIn_0.2s_ease-out]">
                                            <div className="flex justify-end gap-2 mb-2 mt-3">
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); setEditingNpc(npc); setShowEditNpcModal(true); }}
                                                    className="bg-sky-600/80 hover:bg-sky-500 text-white font-bold py-1.5 px-3 rounded-md text-xs shadow-sm transition-colors flex items-center gap-1.5"
                                                >
                                                    ⚙️ Sửa
                                                </button>
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); handleDeleteNpc(npc.Name); }}
                                                    className="bg-red-600/80 hover:bg-red-500 text-white font-bold py-1.5 px-3 rounded-md text-xs shadow-sm transition-colors flex items-center gap-1.5"
                                                >
                                                    🗑️ Xóa
                                                </button>
                                            </div>

                                            <div>
                                                <p className="text-[13.5px] text-gray-300 leading-relaxed border-l-2 border-sky-500/30 pl-3">{cleanLoreDescription(processNarration(npc.Description))}</p>
                                            </div>

                                            {npc.Goal && (
                                                <div>
                                                    <h5 className="text-[11px] font-bold uppercase tracking-wider text-rose-400 mb-1">Mục tiêu:</h5>
                                                    <p className="text-[13px] text-gray-300 bg-black/30 p-2.5 rounded-lg border border-white/5">{processNarration(npc.Goal)}</p>
                                                </div>
                                            )}
                                            
                                            {npc.Boundaries && (
                                                <div>
                                                    <h5 className="text-[11px] font-bold uppercase tracking-wider text-red-500 mb-1">🚫 Vùng Cấm / Ranh Giới:</h5>
                                                    <p className="text-[13px] text-red-200 bg-red-950/20 p-2.5 rounded-lg border border-red-500/20 font-medium">{processNarration(npc.Boundaries)}</p>
                                                </div>
                                            )}

                                            {npc.Plan && npc.Plan.length > 0 && (
                                                <div>
                                                    <h5 className="text-[11px] font-bold uppercase tracking-wider text-amber-400 mb-1">Kế hoạch:</h5>
                                                    <ul className="space-y-1 bg-black/30 p-2.5 rounded-lg border border-white/5 list-decimal list-inside">
                                                        {npc.Plan.map((step, pIndex) => (
                                                            <li key={pIndex} className={`text-[13px] ${step.completed ? 'line-through text-gray-500' : 'text-gray-300'}`}>
                                                                {processNarration(step.text)}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                            
                                            <div>
                                                <h5 className="text-[11px] font-bold uppercase tracking-wider text-teal-400 mb-1">Ký ức về bạn:</h5>
                                                {npc.recentMemories && npc.recentMemories.length > 0 ? (
                                                    <ul className="space-y-1.5 bg-black/30 p-2.5 rounded-lg border border-white/5 list-disc list-inside">
                                                        {npc.recentMemories.map((memory) => (
                                                            <li key={memory.id} className="text-[13px] text-gray-300">
                                                                {processNarration(memory.content)}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                ) : (
                                                    <p className="text-[13px] text-gray-500 italic bg-black/30 p-2.5 rounded-lg border border-white/5">Chưa có ấn tượng gì mới.</p>
                                                )}
                                            </div>

                                            {/* HIỂN THỊ TRẠNG THÁI CỦA NPC */}
                                            {npc.statuses && npc.statuses.length > 0 && (
                                            <div className="border-t border-gray-600/50 pt-3 mt-3">
                                                    <h5 className="text-[11px] font-bold uppercase tracking-wider text-blue-400 mb-2">Trạng thái hiện tại:</h5>
                                                    <div className="flex flex-wrap gap-2">
                                                        {npc.statuses.map((status, sIdx) => {
                                                            let icon = 'ℹ️', borderColor = 'border-blue-500/30', textColor = 'text-blue-300';
                                                            switch (status.type?.toLowerCase()) {
                                                                case 'buff': icon = '✅'; borderColor = 'border-green-500/30'; textColor = 'text-green-300'; break;
                                                                case 'debuff': icon = '💔'; borderColor = 'border-red-500/30'; textColor = 'text-red-300'; break;
                                                                case 'injury': icon = '⚠️'; borderColor = 'border-amber-500/30'; textColor = 'text-amber-300'; break;
                                                            }
                                                            return (
                                                                <div key={sIdx} 
                                                                    className={`flex items-center px-2.5 py-1.5 rounded-lg border bg-black/40 shadow-sm cursor-pointer hover:bg-black/60 transition-colors ${borderColor}`} 
                                                                    onClick={(e) => { e.stopPropagation(); openQuickLoreModal && openQuickLoreModal(status, 'playerStatus'); }}
                                                                    title="Nhấn để xem chi tiết"
                                                                >
                                                                    <span className="text-[10px] mr-1.5 opacity-80">{icon}</span>
                                                                    <span className={`text-[11.5px] font-medium ${textColor}`}>{status.name}</span>
                                                                    <button onClick={(e) => { e.stopPropagation(); handleRemoveNpcStatus(npc.Name, status.name); }} className="ml-2 text-gray-500 hover:text-red-400 transition-colors font-bold text-sm leading-none" title="Xóa trạng thái">&times;</button>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            )}

                                            {relationship && relationship.length > 0 && (() => {
                                                const sortedEmotions = [...relationship].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
                                                return (
                                                    <div className="border-t border-gray-600/50 pt-3 mt-3">
                                                        <h5 className="text-[11px] font-bold uppercase tracking-wider text-pink-400 mb-2">Tình Cảm với bạn:</h5>
                                                        <div className="max-h-32 overflow-y-auto space-y-2 scrollbar-thin scrollbar-thumb-pink-500 scrollbar-track-transparent">
                                                            <ul className="space-y-2">
                                                                {sortedEmotions.map((emo, eIndex) => (
                                                                    <li key={eIndex} className="text-[13px] text-gray-200 flex justify-between items-start bg-black/30 p-2.5 rounded-lg border border-white/5 px-3">
                                                                        <span className="flex-1">
                                                                            <strong className="font-bold text-pink-400 text-sm">{emo.emotion}</strong> <span className="text-gray-400">({emo.level})</span>
                                                                            {emo.reason && <span className="text-gray-400 italic text-[11px] block mt-1 border-t border-white/5 pt-1">Lý do: {emo.reason}</span>}
                                                                        </span>
                                                                        <button 
                                                                            onClick={(e) => { e.stopPropagation(); handleRemoveSpecificEmotion(npc.Name, emo); }}
                                                                            className="ml-2 flex-shrink-0 text-gray-500 hover:text-red-400 font-bold text-lg p-1 leading-none rounded-full transition-colors"
                                                                        >
                                                                            &times;
                                                                        </button>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        </div>
                                                    </div>
                                                );
                                            })()}

                                            {/* SỔ THÙ VẶT (QUAN HỆ CHÉO NPC) */}
                                            {(() => {
                                                const feelingsForOthers = knowledge.npcRelationships ? knowledge.npcRelationships[npc.Name] : null;
                                                if (!feelingsForOthers || Object.keys(feelingsForOthers).length === 0) return null;

                                                return (
                                                    <div className="border-t border-gray-600/50 pt-3 mt-3">
                                                        <h5 className="text-[11px] font-bold uppercase tracking-wider text-purple-400 mb-2 flex items-center gap-1.5"><span className="text-sm">📓</span> Sổ Thù Vặt (Quan Hệ Chéo):</h5>
                                                        <div className="max-h-40 overflow-y-auto space-y-2 scrollbar-thin scrollbar-thumb-purple-500 scrollbar-track-transparent">
                                                            <ul className="space-y-2">
                                                                {Object.entries(feelingsForOthers).map(([targetName, emotions]) => {
                                                                    const sortedRels = [...emotions].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
                                                                    return (
                                                                        <li key={targetName} className="text-[13px] text-gray-200 bg-black/30 p-2.5 rounded-lg border border-white/5 px-3">
                                                                            <div className="flex items-center gap-2 mb-1.5 border-b border-white/5 pb-1.5">
                                                                                <span className="text-gray-400 text-[10px] uppercase tracking-wider">Thái độ với</span>
                                                                                <strong className="text-cyan-300 font-bold">{targetName}</strong>
                                                                            </div>
                                                                            <ul className="space-y-1.5">
                                                                                {sortedRels.map((emo, eIdx) => {
                                                                                    const isNegative = emo.category === 'negative';
                                                                                    const isPositive = emo.category === 'positive';
                                                                                    const colorClass = isNegative ? 'text-red-400' : (isPositive ? 'text-green-400' : 'text-amber-300');
                                                                                    return (
                                                                                        <li key={eIdx} className="text-[12px] leading-tight">
                                                                                            <span className={`font-bold ${colorClass}`}>{emo.emotion}</span> <span className="text-gray-500 text-[11px]">({emo.level})</span>
                                                                                            {emo.reason && <span className="text-gray-400 italic block mt-0.5 ml-2 border-l border-white/10 pl-2">↳ {emo.reason}</span>}
                                                                                        </li>
                                                                                    )
                                                                                })}
                                                                            </ul>
                                                                        </li>
                                                                    )
                                                                })}
                                                            </ul>
                                                        </div>
                                                    </div>
                                                );
                                            })()}

                                            <div className="border-t border-gray-600/50 pt-3 mt-3 flex items-center justify-between">
                                                <div className="text-[12px] bg-black/30 px-3 py-1.5 rounded-lg border border-white/5">
                                                    <span className="text-gray-400">Ngươi gọi:</span> <span className="text-cyan-300 font-semibold">{npc.XungHoPlayer || "Chưa rõ"}</span>
                                                    <span className="mx-3 text-gray-600">|</span>
                                                    <span className="text-gray-400">Gọi ngươi:</span> <span className="text-cyan-300 font-semibold">{npc.XungHoNPC || "Chưa rõ"}</span>
                                                </div>
                                                <button 
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setEditingNpc(npc);
                                                        setShowEditXungHoModal(true);
                                                    }}
                                                    className="text-cyan-400 hover:text-white hover:bg-cyan-600 text-[10px] font-bold uppercase tracking-wider bg-cyan-900/40 px-3 py-2 rounded-lg transition-colors border border-cyan-500/30"
                                                >
                                                    Sửa Xưng Hô
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </li>
                            );
                        }, "Chưa gặp gỡ ai.")}

                        {/* BỘ NÚT CHUYỂN TRANG (Pagination) */}
                        {totalPages > 1 && (
                            <div className="flex justify-center items-center gap-3 mt-4 pt-4 border-t border-gray-600/30">
                                <button 
                                    onClick={() => setNpcCurrentPage(p => Math.max(1, p - 1))}
                                    disabled={npcCurrentPage === 1}
                                    className="px-4 py-2 bg-[#2E3C56] text-white text-sm font-bold rounded-lg hover:bg-indigo-500 disabled:opacity-30 transition-colors shadow-sm"
                                >
                                    « Trước
                                </button>
                                <div className="text-sm text-gray-300 font-semibold bg-[#161B29] px-4 py-2 rounded-lg border border-[#2E3C56]">
                                    Trang <span className="text-sky-400">{npcCurrentPage}</span> / {totalPages}
                                </div>
                                <button 
                                    onClick={() => setNpcCurrentPage(p => Math.min(totalPages, p + 1))}
                                    disabled={npcCurrentPage === totalPages}
                                    className="px-4 py-2 bg-[#2E3C56] text-white text-sm font-bold rounded-lg hover:bg-indigo-500 disabled:opacity-30 transition-colors shadow-sm"
                                >
                                    Sau »
                                </button>
                            </div>
                        )}
                    </div>
                );
            }
            case 'world':
                return (
                    <>
                        {renderSection("Luật Lệ Cốt Lõi (Bất biến)", coreRules, '🌍', "text-emerald-400", (rule, index) => (
                            <li key={`cr-${index}`} className="text-emerald-100 font-medium p-3 bg-[#161B29] border-l-4 border-emerald-500 rounded-r-lg shadow-sm">{rule.content}</li>
                        ), "Không có luật lệ cốt lõi nào được thiết lập.")}
                        {renderSection("Luật Tạm Thời (Trong Game)", knowledge.worldKnowledge.filter(r => r.enabled), '📜', "text-teal-400", (rule, index) => (
                            <li key={`wk-${index}`} className="text-teal-100 font-medium p-3 bg-[#161B29] border-l-4 border-teal-500 rounded-r-lg shadow-sm">{rule.content}</li>
                        ), "Không có luật tạm thời nào đang được áp dụng.")}
                        {renderSection("Địa Điểm Đã Khám Phá", knowledge.locations, '🗺️', "text-indigo-400", (item, index, color) => (
                             <li key={`location-${index}`} className="text-gray-300 p-3 bg-[#161B29] border-l-4 border-indigo-500 rounded-r-lg shadow-sm flex justify-between items-start gap-3">
                                <div className="flex-grow">
                                    <strong className={`${color} text-[15px]`}>{item.Name || "Không rõ tên"}</strong>
                                    <p className="mt-1 text-[13px] leading-relaxed">{cleanLoreDescription(item.Description)}</p>
                                </div>
                                <div className="flex-shrink-0 flex gap-1.5 flex-col sm:flex-row mt-1 sm:mt-0">
                                    <button onClick={() => onEditGenericLore(item, 'locations')} className="text-[10px] uppercase font-bold tracking-wider bg-sky-900/40 hover:bg-sky-600 text-sky-300 hover:text-white px-2 py-1.5 rounded transition-colors border border-sky-700/50" title="Sửa địa điểm">Sửa</button>
                                    <button onClick={() => onDeleteGenericLore(item, 'locations')} className="text-[10px] uppercase font-bold tracking-wider bg-red-900/40 hover:bg-red-600 text-red-300 hover:text-white px-2 py-1.5 rounded transition-colors border border-red-700/50" title="Xóa địa điểm">Xóa</button>
                                </div>
                            </li>
                        ), "Chưa khám phá địa điểm nào.", () => onEditGenericLore({ id: crypto.randomUUID(), Name: '', Description: '' }, 'locations'))}
                        {renderSection("Vật Phẩm Thế Giới (Lore)", knowledge.items, '✨', "text-cyan-400", (item, index, color) => (
                             <li key={`loreitem-${index}`} className="text-gray-300 p-3 bg-[#161B29] border-l-4 border-cyan-500 rounded-r-lg shadow-sm flex justify-between items-start gap-3">
                                <div className="flex-grow">
                                    <strong className={`${color} text-[15px]`}>{item.Name || "Không rõ tên"}</strong>
                                    <p className="mt-1 text-[13px] leading-relaxed">{cleanLoreDescription(item.Description)}</p>
                                </div>
                                <div className="flex-shrink-0 flex gap-1.5 flex-col sm:flex-row mt-1 sm:mt-0">
                                    <button onClick={() => onEditGenericLore(item, 'items')} className="text-[10px] uppercase font-bold tracking-wider bg-sky-900/40 hover:bg-sky-600 text-sky-300 hover:text-white px-2 py-1.5 rounded transition-colors border border-sky-700/50" title="Sửa Lore">Sửa</button>
                                    <button onClick={() => onDeleteGenericLore(item, 'items')} className="text-[10px] uppercase font-bold tracking-wider bg-red-900/40 hover:bg-red-600 text-red-300 hover:text-white px-2 py-1.5 rounded transition-colors border border-red-700/50" title="Xóa Lore">Xóa</button>
                                </div>
                            </li>
                        ), "Chưa phát hiện vật phẩm đặc biệt nào trong thế giới.", () => onEditGenericLore({ id: crypto.randomUUID(), Name: '', Description: '' }, 'items'))}
                    </>
                );
            default:
                return null;
        }
    };

    return (
        <AnimatePresence>
            {show && (
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-surface/90 backdrop-blur-md flex items-center justify-center p-2 md:p-4 z-50"
                >
                    <motion.div 
                        initial={{ scale: 0.95, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.95, opacity: 0, y: 20 }}
                        className="bg-surface-container-lowest rounded-[2.5rem] shadow-[0_0_50px_rgba(0,0,0,0.5)] w-full max-w-7xl max-h-[95vh] flex flex-col border border-outline-variant/30 overflow-hidden"
                    >
                        {/* HEADER MODAL */}
                        <div className="p-4 md:p-6 border-b border-outline-variant/20 bg-surface-container-low flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center text-primary border border-primary/30 shadow-inner">
                                    <span className="material-symbols-outlined text-3xl">auto_stories</span>
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-on-surface tracking-tight font-headline">Hồ Sơ Lưu Trữ</h2>
                                    <p className="text-xs font-bold text-primary/60 uppercase tracking-[0.2em]">The Neon Archive • v2.0</p>
                                </div>
                            </div>

                            <div className="flex overflow-x-auto space-x-2 bg-surface-container-highest/50 rounded-2xl p-1.5 border border-outline-variant/10 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                                {tabs.map(tab => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`min-w-fit whitespace-nowrap py-2.5 px-6 text-[11px] font-black uppercase tracking-[0.15em] rounded-xl transition-all flex items-center justify-center gap-2.5 ${
                                            activeTab === tab.id
                                                ? 'bg-primary text-on-primary shadow-lg shadow-primary/20 scale-[1.02]'
                                                : 'text-on-surface-variant hover:bg-surface-bright hover:text-on-surface'
                                        }`}
                                    >
                                        <span className="text-lg">{tab.icon}</span>
                                        <span>{tab.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                        
                        {/* CONTENT MODAL */}
                        <div className="overflow-y-auto flex-grow p-4 md:p-8 scrollbar-thin scrollbar-thumb-primary/30 scrollbar-track-transparent">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, x: 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3 }}
                            >
                                {renderTabContent()}
                            </motion.div>
                        </div>
                        
                        {/* FOOTER MODAL */}
                        <div className="p-4 md:p-6 border-t border-outline-variant/20 bg-surface-container-low flex justify-end">
                            <button 
                                onClick={onClose} 
                                className="bg-surface-container-highest hover:bg-surface-bright text-on-surface font-bold uppercase tracking-[0.2em] py-3.5 px-10 rounded-2xl transition-all border border-outline-variant/30 shadow-md hover:shadow-lg active:scale-95 text-xs"
                            >
                                Đóng Quyển Trục
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

const QuickLoreModal = ({ loreItem, show, onClose }) => {
    if (!show || !loreItem) return null;
    let icon = 'ℹ️';
    const category = loreItem.category?.toLowerCase();

    if (category === 'npcs') icon = '🗣️';
    else if (category === 'items' || category === 'inventory') icon = '✨';
    else if (category === 'playerskills') icon = '⚡';
    else if (category === 'relationships') icon = '❤️';
    else if (category === 'titles') icon = '🏆'; 
    else if (category === 'playerstatus') {
        const typeToUse = loreItem.type || loreItem.Type;
        switch (typeToUse?.toLowerCase()) {
            case 'buff': icon = '✅'; break;
            case 'debuff': icon = '💔'; break;
            // (FIX V15.2) LỖI CRASH MODAL: Sửa lệnh return làm vỡ cấu trúc React Component
            case 'injury': icon = '⚠️'; break; 
            default: icon = 'ℹ️'; break;
        }
    }

    const rawDescription = loreItem.Description || loreItem.Standing || loreItem.description || "Không có mô tả chi tiết.";
    const cleanDescription = cleanLoreDescription(rawDescription);
        
    const displayDuration = loreItem.duration || loreItem.Duration;
    const displayEffects = loreItem.effects || loreItem.Effects;
    const displaySource = loreItem.source || loreItem.Source;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[80]" onClick={onClose}>
            <div className="bg-[#0B0F19] p-5 rounded-2xl shadow-xl w-full max-w-sm border border-cyan-700/50" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-start mb-3">
                    <span className="text-xl mr-2 mt-1">{icon}</span>
                    <h4 className="text-lg font-bold text-cyan-300">{processNarration(String(loreItem.Name || loreItem.NPC || loreItem.name || loreItem.title || "Không rõ tên"))} {loreItem.level && `(${String(loreItem.level)})`}</h4>
                </div>
                <p className="text-sm text-gray-200 bg-[#161B29] p-3.5 rounded-xl border border-[#2E3C56] max-h-40 overflow-y-auto whitespace-pre-line scrollbar-thin scrollbar-thumb-cyan-500/50 scrollbar-track-transparent">
                    {processNarration(String(cleanDescription))}
                </p>
                {loreItem.Personality && <p className="text-xs text-gray-300 mt-2 bg-black/30 p-2 rounded-lg"><strong>Tính cách:</strong> {String(loreItem.Personality)}</p>}
                {loreItem.Talent && <p className="text-xs text-cyan-300 mt-2 bg-cyan-900/20 p-2 rounded-lg"><strong>Thiên phú:</strong> {String(loreItem.Talent)}</p>}
                {displayDuration && <p className="text-xs text-gray-300 mt-2"><strong>Thời gian:</strong> {String(displayDuration)}</p>}
                {displayEffects && <p className="text-xs text-gray-300 mt-2"><strong>Ảnh hưởng:</strong> {String(displayEffects)}</p>}
                {displaySource && <p className="text-xs text-gray-300 mt-2"><strong>Nguồn gốc:</strong> {String(displaySource)}</p>}

                <button onClick={onClose} className="mt-4 w-full bg-cyan-600/80 hover:bg-cyan-500 text-white font-bold py-2.5 px-3 rounded-xl text-sm transition-colors shadow-md">
                    Đóng
                </button>
            </div>
        </div>
    );
};

const SuggestedActionsModal = ({ show, suggestions, onSelect, onClose, isLoading }) => {
    if (!show) return null;
    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-[90]">
            <div className="bg-[#0B0F19] p-6 rounded-2xl shadow-2xl w-full max-w-md border border-purple-500/30">
                <h3 className="text-lg font-bold text-purple-400 mb-4 flex items-center uppercase tracking-wide">
                    <span className="mr-2">💡</span> Gợi Ý Hành Động
                </h3>
                {isLoading ? (
                    <div className="flex flex-col justify-center items-center py-8">
                        <div className="w-8 h-8 border-4 border-t-transparent border-purple-400 rounded-full animate-spin"></div>
                        <p className="mt-3 text-xs tracking-widest text-purple-300/80 uppercase font-semibold">AI đang suy nghĩ...</p>
                    </div>
                ) : suggestions.length > 0 ? (
                    <ul className="space-y-2 max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-purple-500/50 scrollbar-track-transparent">
                        {suggestions.map((suggestion, index) => (
                            <li key={index}>
                                <button onClick={() => { onSelect(suggestion); onClose(); }} className="w-full text-left p-3.5 bg-[#161B29] border border-[#2E3C56] hover:border-purple-500/50 hover:bg-[#1D2438] rounded-xl text-slate-200 transition-all shadow-sm">
                                    {suggestion}
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-gray-500 font-medium text-center py-6">Không có gợi ý nào được tạo ra lúc này.</p>
                )}
                <button onClick={onClose} className="mt-4 w-full bg-[#1A233A] hover:bg-[#232F4C] text-white font-bold py-3 px-4 rounded-xl transition-all border border-white/5 shadow-md uppercase tracking-widest text-sm">
                    Đóng
                </button>
            </div>
        </div>
    );
};

const AuditRadarModal = ({ show, onClose, onScan, isAuditing }) => {
    const [targets, setTargets] = useState({
        inventory: false,
        skills: false,
        status: false,
        npc: false,
        world: false,
        titles: false
    });

    if (!show) return null;

    const handleToggle = (key) => setTargets(prev => ({ ...prev, [key]: !prev[key] }));
    const hasSelection = Object.values(targets).some(v => v);

    const handleScanClick = () => {
        const selectedKeys = Object.keys(targets).filter(k => targets[k]);
        onScan(selectedKeys);
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
            <div className="bg-[#0B0F19] p-6 rounded-2xl shadow-2xl w-full max-w-md border border-teal-500/50">
                <h3 className="text-xl font-bold text-teal-400 mb-2 flex items-center gap-2">
                    <span className="animate-pulse">📡</span> Radar Quét Lỗi AI
                </h3>
                <p className="text-sm text-teal-100/70 mb-5 leading-relaxed">
                    Nghi ngờ AI quên cập nhật dữ liệu ở lượt trước? Hãy chọn các mục bên dưới để ép AI "ói" thẻ lệnh ra mà không làm lỡ lượt chơi.
                </p>

                <div className="space-y-3 mb-6">
                    <label className="flex items-center gap-3 p-3 bg-[#161B29] rounded-xl border border-[#2E3C56] cursor-pointer hover:border-teal-500/50 transition-colors">
                        <input type="checkbox" checked={targets.inventory} onChange={() => handleToggle('inventory')} className="w-5 h-5 rounded border-gray-500 text-teal-500 focus:ring-teal-500 bg-gray-800" />
                        <div><span className="font-bold text-orange-400">🎒 Balo / Vật phẩm</span><p className="text-xs text-gray-500">Quên nhặt đồ, tiêu hao đồ.</p></div>
                    </label>
                    <label className="flex items-center gap-3 p-3 bg-[#161B29] rounded-xl border border-[#2E3C56] cursor-pointer hover:border-teal-500/50 transition-colors">
                        <input type="checkbox" checked={targets.skills} onChange={() => handleToggle('skills')} className="w-5 h-5 rounded border-gray-500 text-teal-500 focus:ring-teal-500 bg-gray-800" />
                        <div><span className="font-bold text-yellow-400">⚡ Kỹ Năng / Tu Vi</span><p className="text-xs text-gray-500">Quên cập nhật thăng cấp, học chiêu mới.</p></div>
                    </label>
                    <label className="flex items-center gap-3 p-3 bg-[#161B29] rounded-xl border border-[#2E3C56] cursor-pointer hover:border-teal-500/50 transition-colors">
                        <input type="checkbox" checked={targets.status} onChange={() => handleToggle('status')} className="w-5 h-5 rounded border-gray-500 text-teal-500 focus:ring-teal-500 bg-gray-800" />
                        <div><span className="font-bold text-blue-400">💠 Trạng Thái (Buff/Debuff)</span><p className="text-xs text-gray-500">Quên báo chấn thương, trúng độc, giải trừ.</p></div>
                    </label>
                    <label className="flex items-center gap-3 p-3 bg-[#161B29] rounded-xl border border-[#2E3C56] cursor-pointer hover:border-teal-500/50 transition-colors">
                        <input type="checkbox" checked={targets.npc} onChange={() => handleToggle('npc')} className="w-5 h-5 rounded border-gray-500 text-teal-500 focus:ring-teal-500 bg-gray-800" />
                        <div><span className="font-bold text-pink-400">🗣️ Nhân Vật (NPC)</span><p className="text-xs text-gray-500">Quên ghi nhớ tình cảm, gặp người mới.</p></div>
                    </label>
                    <label className="flex items-center gap-3 p-3 bg-[#161B29] rounded-xl border border-[#2E3C56] cursor-pointer hover:border-teal-500/50 transition-colors">
                        <input type="checkbox" checked={targets.world} onChange={() => handleToggle('world')} className="w-5 h-5 rounded border-gray-500 text-teal-500 focus:ring-teal-500 bg-gray-800" />
                        <div><span className="font-bold text-indigo-400">🌍 Thế Giới / Địa Điểm</span><p className="text-xs text-gray-500">Quên lưu địa danh mới, sự kiện ngầm.</p></div>
                    </label>
                    <label className="flex items-center gap-3 p-3 bg-[#161B29] rounded-xl border border-[#2E3C56] cursor-pointer hover:border-teal-500/50 transition-colors">
                        <input type="checkbox" checked={targets.titles} onChange={() => handleToggle('titles')} className="w-5 h-5 rounded border-gray-500 text-yellow-500 focus:ring-yellow-500 bg-gray-800" />
                        <div><span className="font-bold text-yellow-500">🏆 Danh Hiệu / Uy Danh</span><p className="text-xs text-gray-500">Quên phong hiệu khi làm việc lớn.</p></div>
                    </label>
                </div>

                <div className="flex gap-3">
                    <button onClick={onClose} className="flex-1 bg-[#1A233A] hover:bg-[#232F4C] border border-white/5 text-gray-200 font-bold py-3 rounded-xl shadow-md transition-colors text-sm">
                        Đóng
                    </button>
                    <button 
                        onClick={handleScanClick} 
                        disabled={isAuditing || !hasSelection}
                        className="flex-1 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-bold py-3 rounded-xl shadow-lg transition-all disabled:opacity-50 disabled:grayscale flex items-center justify-center gap-2 text-sm"
                    >
                        {isAuditing ? <span className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin"></span> : '📡'}
                        Quét Bắt Buộc
                    </button>
                </div>
            </div>
        </div>
    );
};

const StoryItem = React.memo(({ item, formatStoryText, fontSize, lightMode }) => {
    if (item.type === 'story') {
        return (
            <div className={`mb-7 prose max-w-none ${lightMode ? '' : 'prose-invert'}`}>
                <div className={`${lightMode ? 'text-gray-800' : 'text-slate-300'} tracking-wide transition-all duration-300`} style={{ fontSize: `${fontSize}px`, lineHeight: 1.8 }}>
                    {formatStoryText(item.content)}
                </div>
            </div>
        );
    }

    if (item.type === 'user_choice' || item.type === 'user_custom_action') {
        return (
            <div className="mb-6 flex justify-end w-full">
                <div className={`max-w-[85%] sm:max-w-[75%] backdrop-blur-sm border rounded-[20px] rounded-tr-sm p-4 shadow-[0_5px_20px_rgba(0,0,0,0.3)] relative group ${lightMode ? 'bg-indigo-50 border-indigo-200' : 'bg-gradient-to-br from-[#16213E]/80 to-[#0F172A]/80 border-indigo-500/20'}`}>
                    <div className="absolute top-0 right-0 w-2 h-2 bg-indigo-500/50 rounded-full blur-[4px]"></div>
                    <p className={`text-[10px] font-bold uppercase tracking-widest mb-1.5 flex items-center gap-1.5 ${lightMode ? 'text-indigo-600' : 'text-indigo-400/80'}`}>
                        {item.type === 'user_choice' ? <><span className="text-xs">⚖️</span> Lựa chọn của ngươi</> : <><span className="text-xs">✍️</span> Ý định của ngươi</>}
                    </p>
                    <div className={`${lightMode ? 'text-indigo-900' : 'text-indigo-100'} font-medium leading-relaxed transition-all duration-300`} style={{ fontSize: `${Math.max(12, fontSize - 1)}px` }}>
                        {formatStoryText(item.content)}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="mb-6 flex justify-center w-full">            
            <div className={`inline-flex flex-col items-center border rounded-2xl py-2 px-4 max-w-[90%] ${lightMode ? 'bg-orange-50 border-orange-300' : 'bg-[#2A1515]/40 border-orange-500/20'}`}>
                <p className={`text-[10px] font-bold uppercase tracking-wider mb-0.5 ${lightMode ? 'text-orange-600' : 'text-orange-500/70'}`}>Hệ thống</p>
                <div className={`italic text-center transition-all duration-300 ${lightMode ? 'text-orange-800' : 'text-orange-200/80'}`} style={{ fontSize: `${Math.max(10, fontSize - 3)}px` }}>
                    {formatStoryText(item.content)}
                </div>
            </div>
        </div>
    );
});

const GameplayScreen = ({ 
    goHome, gameSettings, restartGame, storyHistory, isLoading, 
    currentStory, choices, handleChoice, formatStoryText, customActionInput, 
    setCustomActionInput, handleCustomAction, knowledgeBase, setShowCharacterInfoModal, 
    handleGenerateSuggestedActions, isGeneratingSuggestedActions,
    isSaving, setShowMemoryModal, setShowWorldKnowledgeModal, handleSaveGameToFile,
    finalPersonality, handleRemoveStatus, setShowSkillFusionModal,
    fontSize, setFontSize, lightMode, setLightMode,
    setShowAuditModal
}) => {
        // --- THÊM STATE QUẢN LÝ THU GỌN/MỞ RA ---
    const [isStatusExpanded, setIsStatusExpanded] = useState(true);
    const [isTitlesExpanded, setIsTitlesExpanded] = useState(true);

    return (
    <div className={`min-h-screen flex flex-col p-2 md:p-4 font-['Arial',_sans-serif] transition-colors duration-500 ${lightMode ? 'bg-[#E5E7EB] text-gray-900' : 'bg-[#0B0F19] text-gray-100'}`}>
        <header className={`flex flex-col sm:flex-row justify-between items-center mb-4 gap-3 p-3 backdrop-blur-md rounded-2xl border shadow-[0_5px_30px_rgba(0,0,0,0.4)] transition-colors duration-500 ${lightMode ? 'bg-white/80 border-gray-300' : 'bg-[#121826]/80 border-white/5'}`}>
            <button onClick={goHome} className={`font-semibold py-2 px-3.5 rounded-xl border transition-all flex items-center self-start sm:self-center text-sm shadow-md ${lightMode ? 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200' : 'bg-[#1A233A] hover:bg-[#232F4C] text-gray-300 border-white/5 hover:border-indigo-400/30'}`}>
                <span className="mr-1.5 opacity-70">↩️</span> Trang Chủ
            </button>
            <div className="text-center flex-1 mx-2 order-first sm:order-none w-full sm:max-w-full relative"> 
                <h1 className="text-xl md:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 drop-shadow-md tracking-tight" title={gameSettings.theme}>{gameSettings.theme || "Cuộc Phiêu Lưu"}</h1>
                 
                {/* --- (MỚI GIAI ĐOẠN 3) HIỂN THỊ TAG ĐỒNG NHÂN --- */}
                {gameSettings.isFanfiction && gameSettings.fanfictionIP && (
                     <div className="text-[11px] text-indigo-300/90 flex items-start justify-center text-center mt-1 uppercase tracking-wider font-bold animate-pulse" title={`Đồng nhân: ${gameSettings.fanfictionIP}`}>
                        <span className="mr-1.5 opacity-80">📚</span> Nguyên tác: <span className="ml-1 text-indigo-200">{gameSettings.fanfictionIP}</span>
                    </div>
                )}
                {/* ----------------------------------------------- */}

                 {gameSettings.characterPersonality && (
                    <p className="text-[11px] text-cyan-300/80 flex items-center justify-center mt-1 uppercase tracking-wider font-semibold" title={`Tính cách: ${gameSettings.characterPersonality}`}>
                        <span className="mr-1.5 opacity-70">🎭</span> Tính cách: <span className="ml-1 text-cyan-200">{finalPersonality}</span>
                    </p>
                )}
                {gameSettings.useCharacterGoal && gameSettings.characterGoal && (
                     <div className="text-[11px] text-rose-300/80 flex items-start justify-center text-center mt-0.5 uppercase tracking-wider font-semibold" title={`Mục tiêu: ${gameSettings.characterGoal}`}>
                        <span className="mr-1.5 opacity-70">🎯</span> Mục tiêu: <span className="ml-1 text-rose-200">{gameSettings.characterGoal}</span>
                    </div>
                )}
            </div>
            <div className="flex gap-2 self-end sm:self-center flex-wrap justify-end items-center">
                {isSaving && <div className="text-xs text-pink-400/80 font-medium italic mr-1 animate-pulse tracking-wide flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-pink-500 rounded-full"></span>Đang lưu...</div>}
                 <button onClick={handleSaveGameToFile} disabled={isLoading} className={`font-semibold py-2 px-3 rounded-xl border transition-all flex items-center text-xs shadow-md disabled:opacity-50 ${lightMode ? 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200' : 'bg-[#1A233A] hover:bg-[#232F4C] text-gray-300 border-white/5 hover:border-cyan-400/30'}`}>
                    <span className="opacity-70 sm:mr-1.5">📥</span> <span className="hidden sm:inline">Lưu Tệp</span>
                </button>
                 <button onClick={() => setShowWorldKnowledgeModal(true)} disabled={isLoading} className={`font-semibold py-2 px-3 rounded-xl border transition-all flex items-center text-xs shadow-md disabled:opacity-50 ${lightMode ? 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200' : 'bg-[#1A233A] hover:bg-[#232F4C] text-gray-300 border-white/5 hover:border-green-400/30'}`}>
                    <span className="opacity-70 sm:mr-1.5">📜</span> <span className="hidden sm:inline">Tri Thức</span>
                </button>
                <button onClick={() => setShowMemoryModal(true)} disabled={isLoading} className={`font-semibold py-2 px-3 rounded-xl border transition-all flex items-center text-xs shadow-md disabled:opacity-50 ${lightMode ? 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200' : 'bg-[#1A233A] hover:bg-[#232F4C] text-gray-300 border-white/5 hover:border-pink-400/30'}`}>
                    <span className="opacity-70 sm:mr-1.5">🧠</span> <span className="hidden sm:inline">Ký Ức</span>
                </button>
                <button onClick={() => setShowCharacterInfoModal(true)} disabled={isLoading} className={`font-semibold py-2 px-3 rounded-xl border transition-all flex items-center text-xs shadow-md disabled:opacity-50 ${lightMode ? 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200' : 'bg-[#1A233A] hover:bg-[#232F4C] text-gray-300 border-white/5 hover:border-amber-400/30'}`}>
                    <span className="opacity-70 sm:mr-1.5">📝</span> <span className="hidden sm:inline">Thông Tin</span>
                </button>
            <div className={`flex items-center rounded-xl border shadow-md ml-1 h-[34px] ${lightMode ? 'bg-gray-100 border-gray-300' : 'bg-[#1A233A] border-white/5'}`}>
                <button onClick={() => setFontSize(f => Math.max(12, f - 2))} className={`px-2 h-full transition-colors border-r flex items-center justify-center font-bold ${lightMode ? 'text-gray-600 hover:text-gray-900 border-gray-300' : 'text-gray-400 hover:text-white border-white/5'}`} title="Giảm cỡ chữ">A-</button>
                <span className={`px-2 text-[11px] font-bold w-8 text-center flex items-center justify-center ${lightMode ? 'text-indigo-600' : 'text-indigo-300'}`}>{fontSize}</span>
                <button onClick={() => setFontSize(f => Math.min(32, f + 2))} className={`px-2 h-full transition-colors border-l flex items-center justify-center font-bold ${lightMode ? 'text-gray-600 hover:text-gray-900 border-gray-300' : 'text-gray-400 hover:text-white border-white/5'}`} title="Tăng cỡ chữ">A+</button>
            </div>
            {/* NÚT BẬT/TẮT LIGHT MODE */}
            <button onClick={() => setLightMode(!lightMode)} className={`px-3 h-[34px] rounded-xl font-bold transition-all shadow-md ml-1 border flex items-center justify-center ${lightMode ? 'bg-white text-yellow-500 border-yellow-400 hover:bg-yellow-50 shadow-[0_0_10px_rgba(250,204,21,0.3)]' : 'bg-[#1A233A] text-sky-300 border-white/5 hover:bg-[#232F4C]'}`} title="Đổi giao diện Sáng/Tối">
                {lightMode ? '☀️' : '🌙'}
            </button>
            </div>
        </header>
        
            {/* Đổi từ grid-cols-3 thành grid-cols-2 vì đã xóa tab Nhiệm Vụ */}        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">

            {/* --- KHỐI 1: CƠ THỂ / TINH THẦN --- */}
            <div className={`p-4 rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.3)] border relative overflow-hidden group transition-colors duration-500 ${lightMode ? 'bg-white/90 border-gray-300' : 'bg-[#121826]/90 border-white/5'}`}>
                <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-blue-500 to-cyan-500 opacity-60"></div>
                {/* Header Có thể Click để Thu gọn/Mở ra */}
                <div 
                    className="flex justify-between items-center cursor-pointer mb-3"
                    onClick={() => setIsStatusExpanded(!isStatusExpanded)}
                >
                    <h4 className="text-xs uppercase tracking-[0.2em] font-bold text-cyan-400/80 flex items-center gap-2">
                        <span className="text-sm">💠</span> Cơ Thể / Tinh Thần
                    </h4>
                    <span className="text-cyan-500 font-bold transform transition-transform duration-300" style={{ transform: isStatusExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}>▼</span>
                </div>
                
                {/* Nội dung được ẩn/hiện dựa trên State */}
                {isStatusExpanded && (
                    (knowledgeBase.playerStatus && knowledgeBase.playerStatus.length > 0) ? (
                    <div className="flex flex-wrap gap-2 text-xs animate-[fadeIn_0.2s_ease-out]">
                        {knowledgeBase.playerStatus.map((status) => {
                             let icon, glowColor, borderColor, textColor;
                             switch (status.type?.toLowerCase()) {
                                 case 'buff': icon = '✅'; glowColor = 'shadow-[0_0_10px_rgba(34,197,94,0.15)]'; borderColor = 'border-green-500/30'; textColor = 'text-green-300'; break;
                                 case 'debuff': icon = '💔'; glowColor = 'shadow-[0_0_10px_rgba(239,68,68,0.15)]'; borderColor = 'border-red-500/30'; textColor = 'text-red-300'; break;
                                 case 'injury': icon = '⚠️'; glowColor = 'shadow-[0_0_10px_rgba(234,179,8,0.15)]'; borderColor = 'border-amber-500/30'; textColor = 'text-amber-300'; break;
                                 default: icon = 'ℹ️'; glowColor = 'shadow-[0_0_10px_rgba(56,189,248,0.15)]'; borderColor = 'border-cyan-500/30'; textColor = 'text-cyan-300'; break;
                             }
                             return (
                                <div key={status.id} className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border ${glowColor} ${lightMode ? 'bg-gray-50' : 'bg-[#1A233A]'} ${borderColor}`} title={String(status.description || '')}>
                                    <div className="flex items-center flex-grow min-w-0">
                                        <span className="mr-2 opacity-80 text-[10px]">{icon}</span>
                                        <span className={`truncate font-medium ${textColor}`}>{String(status.name || 'Không tên')}</span>
                                    </div>
                                    <button onClick={() => handleRemoveStatus(status)} className="ml-3 text-gray-500 hover:text-red-400 transition-colors flex-shrink-0 font-bold">&times;</button>
                                </div>
                             );
                        })}
                    </div>
                    ) : (
                        <p className="text-xs text-gray-500/70 italic mt-1 font-medium animate-[fadeIn_0.2s_ease-out]">Bình thường, không có gì đáng ngại.</p>
                    )
                )}
            </div>

            {/* --- KHỐI 2: DANH HIỆU --- */}
            <div className={`p-4 rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.3)] border relative overflow-hidden transition-colors duration-500 ${lightMode ? 'bg-white/90 border-gray-300' : 'bg-[#121826]/90 border-white/5'}`}>
                <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-indigo-500 to-purple-500 opacity-60"></div>
                {/* Header Có thể Click để Thu gọn/Mở ra */}
                <div 
                    className="flex justify-between items-center cursor-pointer mb-3"
                    onClick={() => setIsTitlesExpanded(!isTitlesExpanded)}
                >
                    <h4 className="text-xs uppercase tracking-[0.2em] font-bold text-indigo-400/80 flex items-center gap-2">
                        <span className="text-sm">🏆</span> Danh Hiệu
                    </h4>
                    <span className="text-indigo-500 font-bold transform transition-transform duration-300" style={{ transform: isTitlesExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}>▼</span>
                </div>

                {/* Nội dung được ẩn/hiện dựa trên State */}
                {isTitlesExpanded && (
                    (knowledgeBase.titles && knowledgeBase.titles.length > 0) ? (
                    <ul className="space-y-2 text-sm animate-[fadeIn_0.2s_ease-out]">
                        {knowledgeBase.titles.map((title) => (
                            <li key={title.id || crypto.randomUUID()} className={`px-3 py-1.5 rounded-lg border shadow-[0_0_10px_rgba(99,102,241,0.05)] ${lightMode ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-[#1A233A] border-indigo-500/30 text-indigo-200'}`} title={title.Effect || ''}>
                                <span className="font-bold text-indigo-300 mr-1.5">[{title.Scope || title.Region || 'Chung'}]</span>
                                <span className={`font-semibold ${lightMode ? 'text-indigo-900' : 'text-gray-100'}`}>{title.Name}</span>
                            </li>
                        ))}
                    </ul>
                    ) : (
                        <p className="text-xs text-gray-500/70 italic mt-1 font-medium animate-[fadeIn_0.2s_ease-out]">Kẻ vô danh tiểu tốt.</p>
                    )
                )}
            </div>

        </div>

        <div className={`flex-grow backdrop-blur-sm p-4 md:p-8 rounded-3xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] overflow-y-auto mb-5 scrollbar-thin scrollbar-track-transparent border relative transition-colors duration-500 ${lightMode ? 'bg-white/80 border-gray-300 scrollbar-thumb-gray-300' : 'bg-[#121826]/60 border-white/5 scrollbar-thumb-[#2E3C56]'}`} style={{ maxHeight: '55vh', minHeight: '300px' }} id="story-content-area">
            <div className="flex items-center justify-center mb-8 opacity-40">
                <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-gray-500"></div>
                <span className={`mx-4 text-[10px] tracking-[0.3em] uppercase font-semibold ${lightMode ? 'text-gray-600' : 'text-gray-400'}`}>Diễn biến</span>
                <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-gray-500"></div>
            </div>

            {storyHistory.map((item) => (
                <StoryItem key={item.id} item={item} formatStoryText={formatStoryText} fontSize={fontSize} lightMode={lightMode} />
            ))}
            
            {isLoading && currentStory === '' && (
                <div className="flex flex-col items-center justify-center py-12 opacity-70">
                    <div className="w-10 h-10 border-t-2 border-b-2 border-pink-500 rounded-full animate-spin"></div>
                    <p className="mt-4 text-xs font-semibold tracking-widest text-pink-400 uppercase">Hệ thống đang suy diễn...</p>
                </div>
            )}
        </div>

        {!isLoading && (
            <div className={`p-5 md:p-7 rounded-3xl border shadow-[0_10px_50px_rgba(0,0,0,0.5)] mt-auto relative overflow-hidden transition-colors duration-500 ${lightMode ? 'bg-white/90 border-gray-300' : 'bg-[#121826]/90 border-white/5'}`}>
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-[1px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-30"></div>
                
                {choices.length > 0 && (
                    <div className="mb-6">
                        <h3 className={`text-[11px] uppercase tracking-[0.2em] font-bold mb-4 flex items-center gap-2 ${lightMode ? 'text-indigo-600' : 'text-indigo-400'}`}>
                            <span className="text-sm">⚖️</span> Lựa chọn của ngươi:
                        </h3>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                            {choices.map((choice, index) => {
                                // (FIX V15.4) TRỊ BỆNH CẮT CHỮ NGU NGỐC CỦA REGEX
                                // Thay vì dùng Regex mò mẫm từng dấu ngoặc rất dễ dính ngoặc lồng nhau (VD: "thông tin (lore)"),
                                // Ta sẽ "chém" dứt khoát từ vị trí bắt đầu của các từ khóa Rủi ro/Phần thưởng cho đến hết chuỗi!
                                let mainText = choice;
                                let subText = '';
                                
                                const analysisMatchRegex = /(?:\s*-\s*|\s+)?([([]\s*(?:Rủi ro|Tỷ lệ|Phần thưởng).*)$/i;
                                const match = choice.match(analysisMatchRegex);

                                if (match) {
                                    subText = match[1];
                                    mainText = choice.substring(0, match.index).trim();
                                    // Dọn rác dấu chấm thừa ở đuôi
                                    mainText = mainText.replace(/\s+\.$/, '').replace(/(?<!\.)\.\.$/, '.'); 
                                }

                                return (
                                <button key={index} onClick={() => handleChoice(choice)} className={`group relative w-full border py-4 px-5 rounded-2xl transition-all duration-300 text-left focus:outline-none flex flex-col justify-start ${lightMode ? 'bg-gray-50 hover:bg-indigo-50 border-gray-300 hover:border-indigo-400 text-gray-800 shadow-sm hover:shadow-[0_0_15px_rgba(99,102,241,0.2)]' : 'bg-[#161B29] hover:bg-[#1D2438] border-[#2E3C56] hover:border-indigo-400/70 text-slate-300 hover:shadow-[0_0_20px_rgba(99,102,241,0.15)]'}`}>
                                    <div className="flex items-start gap-3 w-full">
                                        <span className={`font-black text-lg leading-none mt-0.5 ${lightMode ? 'text-indigo-600 group-hover:text-indigo-500' : 'text-indigo-500 group-hover:text-indigo-400'}`}>{index + 1}.</span>
                                        <div className="flex flex-col gap-1.5 w-full">
                                            <span className="font-medium leading-snug transition-all duration-300" style={{ fontSize: `${Math.max(12, fontSize - 1)}px` }}>{mainText}</span>
                                            {subText && <span className={`italic border-t pt-1.5 transition-all duration-300 ${lightMode ? 'text-orange-600/80 border-gray-200' : 'text-orange-300/70 border-white/5'}`} style={{ fontSize: `${Math.max(10, fontSize - 4)}px` }}>{subText}</span>}
                                        </div>
                                    </div>
                                </button>
                                )
                            })}
                        </div>
                    </div>
                )}

                {gameSettings.allowCustomActionInput && ( 
                    <div className="mb-2">
                        <label htmlFor="customActionInput" className={`block text-[10px] uppercase tracking-widest font-bold mb-2 ml-1 ${lightMode ? 'text-gray-600' : 'text-gray-500'}`}>Hoặc tự quyết định hành động:</label>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                id="customActionInput"
                                value={customActionInput}
                                onChange={(e) => setCustomActionInput(e.target.value)}
                                placeholder="Ví dụ: Rút kiếm tấn công, Quan sát kỹ xung quanh..."
                                className={`flex-grow p-3.5 border rounded-xl text-sm focus:outline-none focus:ring-1 transition-colors ${lightMode ? 'bg-gray-50 border-gray-300 text-gray-900 focus:border-indigo-500 focus:ring-indigo-500/50 placeholder-gray-400' : 'bg-[#0B0F19] border-[#2E3C56] text-slate-200 focus:border-indigo-500 focus:ring-indigo-500/50 placeholder-gray-600'}`}
                                onKeyPress={(e) => e.key === 'Enter' && handleCustomAction(customActionInput)}
                            />
                             <button
                                onClick={() => handleCustomAction(customActionInput)}
                                disabled={isLoading}
                                className={`font-bold py-3.5 px-6 rounded-xl shadow-md transition-colors disabled:opacity-50 text-sm ${lightMode ? 'bg-indigo-600 hover:bg-indigo-700 text-white' : 'bg-[#2E3C56] hover:bg-indigo-600 text-white'}`}
                            >
                                Thực Hiện
                            </button>
                        </div>
                    </div>
                )}
                 
                 <div className="flex justify-end mt-4 gap-3">
                    
                    {/* --- BẠN TỰ COPY PASTE NÚT NÀY VÀO ĐÂY --- */}
                    <button onClick={() => setShowAuditModal(true)} disabled={isLoading} className={`text-[11px] font-bold uppercase tracking-wider py-2 px-4 rounded-full transition-all disabled:opacity-50 flex items-center border ${lightMode ? 'text-orange-700 hover:text-orange-800 bg-orange-100 hover:bg-orange-200 border-orange-300' : 'text-orange-400 hover:text-orange-300 bg-orange-900/20 hover:bg-orange-900/40 border-orange-500/20'}`} title="Ép AI nhả thẻ lệnh bị sót">
                        <span className="mr-2 text-sm opacity-80">📡</span> Radar Quét Thẻ
                    </button>
                    {/* ----------------------------- */}
                    <button onClick={handleGenerateSuggestedActions} disabled={isGeneratingSuggestedActions || isLoading} className={`text-[11px] font-bold uppercase tracking-wider py-2 px-4 rounded-full transition-all disabled:opacity-50 flex items-center border ${lightMode ? 'text-teal-700 hover:text-teal-800 bg-teal-100 hover:bg-teal-200 border-teal-300' : 'text-teal-400 hover:text-teal-300 bg-teal-900/20 hover:bg-teal-900/40 border-teal-500/20'}`} title="AI Gợi Ý Hành Động">
                        {isGeneratingSuggestedActions ? <span className="w-3 h-3 border-2 border-t-transparent border-teal-400 rounded-full animate-spin mr-2"></span> : <span className="mr-2 text-sm opacity-80">💡</span>}
                        Hỏi Ý Kiến AI
                    </button>
                </div>
            </div>
        )}
         {isLoading && choices.length === 0 && currentStory !== '' && ( 
            <div className="text-center py-6">
                <div className="w-8 h-8 border-t-2 border-b-2 border-indigo-500 rounded-full animate-spin mx-auto opacity-70"></div>
                <p className="mt-3 text-[10px] font-bold tracking-widest text-indigo-400 uppercase opacity-80">Đang kiến tạo ngã rẽ...</p>
            </div>
        )}
    </div>
    );

};


const MessageModal = ({ show, title, content, type, onClose }) => {
    if (!show) return null;
    let titleColor = 'text-blue-400', icon = 'ℹ️', borderColor = 'border-blue-500/30';
    if (type === 'error') { titleColor = 'text-red-400'; icon = '⚠️'; borderColor = 'border-red-500/30'; } 
    else if (type === 'success') { titleColor = 'text-green-400'; icon = '✅'; borderColor = 'border-green-500/30'; }

    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-[120]"> 
        <div className={`bg-[#0B0F19] p-6 rounded-2xl shadow-2xl w-full max-w-md border ${borderColor}`}>
          <div className="flex items-center mb-4">
            <span className="text-2xl mr-3">{icon}</span>
            <h3 className={`text-xl font-bold ${titleColor}`}>{title}</h3>
          </div>
          <p className="text-gray-300 mb-6 whitespace-pre-line leading-relaxed">{content}</p>
          <button onClick={onClose} className="w-full bg-[#1A233A] hover:bg-[#232F4C] border border-white/5 text-gray-200 font-bold uppercase tracking-widest py-3 px-4 rounded-xl transition-all shadow-md">
            Đã hiểu
          </button>
        </div>
      </div>
    );
};

const ConfirmationModal = ({ show, title, content, onConfirm, onCancel, confirmText = "Xác nhận", cancelText = "Hủy", setConfirmationModal: localSetConfirmationModal }) => {
    if (!show) return null;
    const isDanger = confirmText.toLowerCase().includes("xóa");
    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-[100]"> 
        <div className="bg-[#0B0F19] p-6 rounded-2xl shadow-2xl w-full max-w-md border border-yellow-500/30">
          <div className="flex items-center mb-4">
            <span className="text-2xl mr-3">⚠️</span>
            <h3 className="text-xl font-bold text-yellow-400">{title}</h3>
          </div>
          <p className="text-gray-300 mb-6 whitespace-pre-line leading-relaxed">{content}</p>
          <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3">
            <button onClick={() => { onConfirm(); localSetConfirmationModal(prev => ({ ...prev, show: false })); }} className={`flex-1 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all ${isDanger ? 'bg-red-600/80 hover:bg-red-500' : 'bg-green-600/80 hover:bg-green-500'}`}>
              {confirmText}
            </button>
            <button onClick={() => { if (onCancel) onCancel(); localSetConfirmationModal(prev => ({ ...prev, show: false })); }} className="flex-1 bg-[#1A233A] hover:bg-[#232F4C] border border-white/5 text-gray-200 font-bold py-3 px-4 rounded-xl transition-all shadow-md">
              {cancelText}
            </button>
          </div>
        </div>
      </div>
    );
};

const SuggestionsModal = ({ show, title, suggestions, onSelect, onClose, isLoading }) => {
    if (!show) return null;
    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-[70]">
            <div className="bg-[#0B0F19] p-6 rounded-2xl shadow-2xl w-full max-w-md border border-pink-500/30">
                <h3 className="text-lg font-bold text-pink-400 mb-4 flex items-center uppercase tracking-wide">
                    <span className="mr-2">💡</span> {title}
                </h3>
                {isLoading ? (
                    <div className="flex flex-col justify-center items-center py-8">
                        <div className="w-8 h-8 border-4 border-t-transparent border-pink-400 rounded-full animate-spin"></div>
                        <p className="mt-3 text-xs tracking-widest text-pink-300/80 uppercase font-semibold">Đang tạo gợi ý...</p>
                    </div>
                ) : suggestions.length > 0 ? (
                    <ul className="space-y-2 max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-pink-500/50 scrollbar-track-transparent">
                        {suggestions.map((suggestion, index) => (
                            <li key={index}>
                                <button onClick={() => { onSelect(suggestion); onClose(); }} className="w-full text-left p-3.5 bg-[#161B29] border border-[#2E3C56] hover:border-pink-500/50 hover:bg-[#1D2438] rounded-xl text-slate-200 transition-all shadow-sm">
                                    {suggestion}
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-gray-500 font-medium text-center py-6">Không có gợi ý nào được tạo ra.</p>
                )}
                <button onClick={onClose} className="mt-4 w-full bg-[#1A233A] hover:bg-[#232F4C] text-white font-bold py-3 px-4 rounded-xl transition-all border border-white/5 shadow-md uppercase tracking-widest text-sm">
                    Đóng
                </button>
            </div>
        </div>
    );
};

// [BƯỚC 1.2 - MẢNH 1] THIẾT KẾ LẠI GIAO DIỆN MEMORY MODAL 2 TAB
const MemoryModal = ({ 
    show, onClose, memories, worldEvents, // (MỚI) Thêm prop worldEvents
    togglePinMemory, clearAllMemories, handleDeleteMemory, 
    handleDeleteWorldEvent, // (MỚI) Thêm prop hàm xóa sự kiện thế giới
    handleUpgradeMemory, handleAddManualMemory, handleEditMemory, 
    handleSummarizeUnpinnedMemories, isSummarizingMemories 
}) => {
    const [activeTab, setActiveTab] = useState('personal'); // (MỚI) State quản lý Tab
    const [newMemoryText, setNewMemoryText] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editContent, setEditText] = useState('');

    if (!show) return null;

    const onAddNew = () => {
        if (newMemoryText.trim()) {
            handleAddManualMemory(newMemoryText);
            setNewMemoryText('');
        }
    };

    const startEdit = (mem) => {
        setEditingId(mem.id);
        setEditText(mem.content);
    };

    const saveEdit = (id) => {
        handleEditMemory(id, editContent);
        setEditingId(null);
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
            <div className="bg-[#0B0F19] p-6 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col border border-blue-500/30">
                <div className="flex justify-between items-center mb-5">
                    <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400 flex items-center gap-2">
                        <span className="text-3xl text-white">🧠</span> Trung Tâm Ký Ức
                    </h2>
                    {activeTab === 'personal' && (
                        <div className="flex gap-2">
                            <button 
                                onClick={handleSummarizeUnpinnedMemories} 
                                disabled={isSummarizingMemories}
                                className="bg-[#2E3C56] hover:bg-purple-600 disabled:bg-gray-600 text-white font-bold py-2 px-3 rounded-xl text-xs shadow-md transition-all flex items-center gap-1.5 border border-white/5"
                                title="Tóm tắt các ký ức chưa ghim để tiết kiệm bộ nhớ cho AI"
                            >
                                {isSummarizingMemories ? <span className="animate-spin text-sm leading-none">⏳</span> : <span className="text-sm">🤖</span>}
                                AI Tóm Tắt
                            </button>
                            <button onClick={clearAllMemories} className="bg-red-600/20 hover:bg-red-500 text-red-400 hover:text-white font-bold py-2 px-3 rounded-xl text-xs shadow-md transition-all border border-red-500/30">
                                🗑️ Xóa Tất Cả Tạm
                            </button>
                        </div>
                    )}
                </div>

                {/* --- THANH ĐIỀU HƯỚNG TAB --- */}
                <div className="flex space-x-2 bg-black/40 rounded-xl p-1.5 mb-4 border border-white/5">
                    <button
                        onClick={() => setActiveTab('personal')}
                        className={`flex-1 py-2.5 px-4 text-sm font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 ${activeTab === 'personal' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md' : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'}`}
                    >
                        <span className="opacity-80">👤</span> Ký Ức Nhân Vật
                    </button>
                    <button
                        onClick={() => setActiveTab('world')}
                        className={`flex-1 py-2.5 px-4 text-sm font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 ${activeTab === 'world' ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md' : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'}`}
                    >
                        <span className="opacity-80">🌍</span> Thế Giới Tiếp Diễn
                    </button>
                </div>

                <div className="overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-blue-500/50 scrollbar-track-transparent flex-grow flex flex-col">
                    {/* --- NỘI DUNG TAB 1: KÝ ỨC CÁ NHÂN --- */}
                    {activeTab === 'personal' && (
                        <>
                            <div className="mb-4 flex gap-2 flex-shrink-0">
                                <input 
                                    type="text" 
                                    value={newMemoryText}
                                    onChange={(e) => setNewMemoryText(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && onAddNew()}
                                    placeholder="AI quên ghi nhớ? Tự nhập tay vào đây..." 
                                    className="flex-grow p-3 bg-[#161B29] border border-[#2E3C56] rounded-xl text-white focus:ring-blue-500 focus:border-blue-500 text-sm"
                                />
                                <button onClick={onAddNew} className="bg-blue-600/80 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded-xl text-sm transition-colors whitespace-nowrap shadow-md">
                                    ➕ Tự Thêm
                                </button>
                            </div>

                            <div className="space-y-3 flex-grow">
                                {memories.length === 0 ? (
                                    <p className="text-gray-500 font-medium text-center py-10 bg-[#161B29] rounded-xl border border-dashed border-[#2E3C56]">Chưa có ký ức cá nhân nào.</p>
                                ) : (
                                    memories.map(memory => (
                                        <div key={memory.id} className={`p-3.5 rounded-xl transition-colors shadow-sm flex justify-between items-start gap-3 border ${memory.pinned ? 'bg-blue-900/20 border-blue-500/50' : 'bg-[#161B29] border-[#2E3C56]'}`}>
                                            {editingId === memory.id ? (
                                                <div className="flex-1 flex flex-col gap-2">
                                                    <textarea 
                                                        value={editContent}
                                                        onChange={(e) => setEditText(e.target.value)}
                                                        className="w-full p-2 bg-[#0B0F19] text-white rounded border border-blue-400 text-sm focus:outline-none"
                                                        rows="2"
                                                    />
                                                    <div className="flex gap-2">
                                                        <button onClick={() => saveEdit(memory.id)} className="text-xs bg-green-600 hover:bg-green-500 px-3 py-1.5 rounded-lg text-white font-bold shadow-sm">Lưu</button>
                                                        <button onClick={() => setEditingId(null)} className="text-xs bg-gray-600 hover:bg-gray-500 px-3 py-1.5 rounded-lg text-white font-bold shadow-sm">Hủy</button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex-1">
                                                    {memory.pinned && <span className="inline-block text-[9px] uppercase tracking-widest font-bold bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded border border-blue-500/30 mb-1.5">Đã Ghim</span>}
                                                    <p className="text-[13px] text-gray-200 whitespace-pre-line leading-relaxed">{memory.content}</p>
                                                </div>
                                            )}
                                            
                                            {editingId !== memory.id && (
                                                <div className="flex items-center gap-1.5 flex-shrink-0 flex-col sm:flex-row">
                                                    <button
                                                        onClick={() => startEdit(memory)}
                                                        className="py-1 px-2.5 rounded-lg text-xs font-bold transition-colors bg-[#2E3C56] hover:bg-gray-500 text-white"
                                                        title="Sửa nội dung"
                                                    >
                                                        ✏️
                                                    </button>
                                                    <button
                                                        onClick={() => handleUpgradeMemory(memory.id)}
                                                        className="py-1 px-2.5 rounded-lg text-xs font-bold transition-colors bg-amber-600/80 hover:bg-amber-500 text-white"
                                                        title="Nâng cấp thành Ký Ức Cốt Lõi (Không thể hoàn tác)"
                                                    >
                                                        🌟
                                                    </button>
                                                    <button
                                                        onClick={() => togglePinMemory(memory.id)}
                                                        className={`py-1 px-2.5 rounded-lg text-xs font-bold transition-colors ${memory.pinned ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-[0_0_10px_rgba(245,158,11,0.3)]' : 'bg-[#2E3C56] hover:bg-gray-500 text-white'}`}
                                                        title={memory.pinned ? 'Bỏ ghim' : 'Ghim ký ức này'}
                                                    >
                                                        {memory.pinned ? '✅' : '📌'}
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteMemory(memory.id)}
                                                        className="bg-red-600/20 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/30 font-bold py-1 px-2.5 rounded-lg text-xs transition-colors"
                                                        title="Xóa ký ức này"
                                                    >
                                                        🗑️
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </>
                    )}

                    {/* --- NỘI DUNG TAB 2: THẾ GIỚI TIẾP DIỄN --- */}
                    {activeTab === 'world' && (
                        <div className="space-y-3">
                            {(!worldEvents || worldEvents.length === 0) ? (
                                <p className="text-gray-500 font-medium text-center py-10 bg-[#161B29] rounded-xl border border-dashed border-[#2E3C56]">Chưa có biến động nào ở nơi khác.</p>
                            ) : (
                                worldEvents.map(event => {
                                    // (FIX 2.4) Bộ nắn màu UI dựa trên tên sự kiện
                                    let themeConfig = {
                                        gradient: "from-amber-900/20 to-orange-900/10", borderMain: "border-amber-500", borderSub: "border-amber-500/20",
                                        titleColor: "text-amber-400", textColor: "text-amber-100/90", icon: "🌍"
                                    };
                                    
                                    const lowerName = (event.event_name || '').toLowerCase();
                                    if (lowerName.includes('hiểm nguy') || lowerName.includes('danger') || lowerName.includes('âm mưu')) {
                                        themeConfig = {
                                            gradient: "from-rose-900/30 to-red-900/10", borderMain: "border-rose-600", borderSub: "border-rose-500/20",
                                            titleColor: "text-rose-400", textColor: "text-rose-100/90", icon: "☠️"
                                        };
                                    } else if (lowerName.includes('tương tư') || lowerName.includes('romance') || lowerName.includes('tình cảm')) {
                                        themeConfig = {
                                            gradient: "from-fuchsia-900/20 to-pink-900/10", borderMain: "border-fuchsia-500", borderSub: "border-fuchsia-500/20",
                                            titleColor: "text-fuchsia-400", textColor: "text-fuchsia-100/90", icon: "🌸"
                                        };
                                    } else if (lowerName.includes('bí ẩn') || lowerName.includes('mystery')) {
                                        themeConfig = {
                                            gradient: "from-purple-900/30 to-indigo-900/10", borderMain: "border-purple-500", borderSub: "border-purple-500/20",
                                            titleColor: "text-purple-400", textColor: "text-purple-100/90", icon: "🔮"
                                        };
                                    }

                                    return (
                                        <div key={event.id} className={`p-4 rounded-xl shadow-sm flex justify-between items-start gap-3 bg-gradient-to-r ${themeConfig.gradient} border-l-4 ${themeConfig.borderMain} border-t border-r border-b ${themeConfig.borderSub}`}>
                                            <div className="flex-1">
                                                <h4 className={`${themeConfig.titleColor} font-bold text-[13px] mb-1.5 uppercase tracking-wider flex items-center gap-2`}>
                                                    <span className="text-base drop-shadow-md">{themeConfig.icon}</span> {event.event_name}
                                                </h4>
                                                <p className={`text-[13px] ${themeConfig.textColor} leading-relaxed italic`}>"{event.outcome || event.status}"</p>
                                            </div>
                                            <button
                                                onClick={() => handleDeleteWorldEvent(event.id)}
                                                className="bg-red-600/20 hover:bg-red-500 text-red-400 hover:text-white font-bold p-2 rounded-lg text-xs transition-colors border border-red-500/30 flex-shrink-0"
                                                title="Xóa sự kiện này"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    )}
                </div>

                <button onClick={onClose} className="mt-5 w-full bg-[#1A233A] hover:bg-[#232F4C] border border-white/5 text-gray-200 font-bold uppercase tracking-widest py-3.5 px-4 rounded-xl transition-all shadow-md">
                    Đóng Trung Tâm Ký Ức
                </button>
            </div>
        </div>
    );
};

// (SỬA ĐỔI HOÀN TẤT) - TÁCH MODAL THÀNH 2 TAB VÀ THÊM GIAO DIỆN TỪ ĐIỂN
const WorldKnowledgeModal = ({ 
    show, onClose, worldKnowledge, encyclopedia, 
    addRule, updateRule, toggleRule, deleteRule, handleSaveKnowledgeToFile, handleLoadKnowledgeFromFile, 
    addEncyclopediaEntry, updateEncyclopediaEntry, deleteEncyclopediaEntry, handleSaveEncyclopediaToFile, handleLoadEncyclopediaFromFile,
    isFanfiction, fanfictionIP, onUpdateFanfictionIP, onToggleFanfiction 
}) => {
    const [activeTab, setActiveTab] = useState('rules');
    
    // Khai báo Hook an toàn
    const knowledgeFileInputRef = useRef(null);
    const encyclopediaFileInputRef = useRef(null);

    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
            <div className="bg-[#0B0F19] rounded-2xl shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col border border-green-500/30 overflow-hidden">
                <div className="p-3 border-b border-white/10 bg-[#121826]">
                    <div className="flex space-x-2 bg-black/40 rounded-xl p-1.5">
                        <button onClick={() => setActiveTab('rules')} className={`flex-1 py-2 px-4 text-sm font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 ${activeTab === 'rules' ? 'bg-gradient-to-r from-green-600 to-teal-600 text-white shadow-md' : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'}`}>
                            <span>⚖️</span> Luật Tạm Thời
                        </button>
                        <button onClick={() => setActiveTab('encyclopedia')} className={`flex-1 py-2 px-4 text-sm font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 ${activeTab === 'encyclopedia' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md' : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'}`}>
                            <span>📖</span> Từ Điển Bách Khoa
                        </button>
                    </div>
                </div>

                <div className="overflow-y-auto flex-grow p-4 md:p-6 scrollbar-thin scrollbar-thumb-gray-500/50 scrollbar-track-transparent">
                    {activeTab === 'rules' && (
                        <>
                            {/* --- KHỐI CHUYỂN ĐỔI MAP / PHI THĂNG --- */}
                            {isFanfiction ? (
                                <div className="bg-indigo-900/20 p-4 rounded-xl border border-indigo-500/30 mb-4 shadow-inner relative">
                                    <button onClick={onToggleFanfiction} className="absolute top-2 right-2 text-[10px] text-indigo-400/50 hover:text-red-400 font-bold uppercase">Tắt Chế Độ Này</button>
                                    <label className="block text-sm font-bold text-indigo-300 mb-2 uppercase tracking-wide">
                                        🌌 Sân Khấu Hiện Tại (Nguyên Tác/IP):
                                    </label>
                                    <div className="flex gap-2">
                                        <input 
                                            type="text" value={fanfictionIP || ''} onChange={(e) => onUpdateFanfictionIP(e.target.value)} placeholder="VD: Naruto, Phong Vân, Hồng Hoang..."
                                            className="flex-grow p-2.5 bg-[#161B29] border border-indigo-500/50 rounded-lg text-white focus:ring-indigo-500 focus:border-indigo-500 text-sm shadow-sm transition-colors"
                                        />
                                    </div>
                                    <p className="text-[11px] text-indigo-200/70 mt-2 italic leading-relaxed">
                                        💡 <strong>Gợi ý Phi Thăng:</strong> Bạn có thể đổi tên nguyên tác ngay tại đây. Sau khi đổi, hãy ra lệnh cho nhân vật kiểu như *"Ta xé rách hư không bay lên [Tên Map Mới]"*, AI sẽ tự động điều chỉnh độ khó và bối cảnh cho phù hợp.
                                    </p>
                                </div>
                            ) : (
                                <button onClick={onToggleFanfiction} className="w-full mb-4 bg-indigo-900/20 hover:bg-indigo-800/40 border border-indigo-500/30 text-indigo-300 font-bold py-2.5 rounded-xl text-sm transition-all shadow-sm flex items-center justify-center gap-2">
                                    <span>🌌</span> Mở Khóa Chế Độ Xuyên Không / Phi Thăng
                                </button>
                            )}
                            
                            <div className="bg-green-900/20 text-green-200/80 text-xs p-3 rounded-xl border border-green-500/20 mb-4 leading-relaxed font-medium">
                                <strong>Gợi ý:</strong> Chỉ nên thêm các quy tắc tạm thời hoặc tình huống mới phát sinh tại đây (VD: "Trong hang động này, ma thuật lửa bị yếu đi").
                            </div>
                            <div className="space-y-3">
                                {worldKnowledge.length === 0 ? (
                                    <p className="text-gray-500 font-medium text-center py-6">Chưa có luật lệ hay ghi chú nào được thêm vào.</p>
                                ) : (
                                    worldKnowledge.map((rule) => (
                                        <div key={rule.id} className="p-3 bg-[#161B29] rounded-xl flex items-start gap-3 border border-[#2E3C56]">
                                            <textarea
                                                value={rule.content} onChange={(e) => updateRule(rule.id, e.target.value)} placeholder="Nhập luật lệ hoặc ghi chú thế giới..."
                                                className="flex-grow bg-[#0B0F19] text-white p-2.5 rounded-lg text-sm border border-[#2E3C56] focus:ring-green-500 focus:border-green-500 transition-colors" rows="2"
                                            />
                                            <div className="flex flex-col gap-2">
                                                <button onClick={() => toggleRule(rule.id)} className={`py-1.5 px-3 text-xs rounded-lg font-bold transition-all shadow-sm ${rule.enabled ? 'bg-green-600/80 hover:bg-green-500 text-white' : 'bg-gray-600 hover:bg-gray-500 text-white'}`}>
                                                    {rule.enabled ? '✅ Bật' : '⚫ Tắt'}
                                                </button>
                                                <button onClick={() => deleteRule(rule.id)} className="bg-red-600/80 hover:bg-red-500 text-white font-bold py-1.5 px-3 rounded-lg text-xs shadow-sm transition-all">
                                                    🗑️ Xóa
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
                                <button onClick={addRule} className="bg-green-600/80 hover:bg-green-500 text-white font-bold py-2 px-4 rounded-xl shadow-md transition-colors text-sm">➕ Thêm Luật Mới</button>
                                <button onClick={handleSaveKnowledgeToFile} className="bg-sky-600/80 hover:bg-sky-500 text-white font-bold py-2 px-4 rounded-xl shadow-md transition-colors text-sm">💾 Lưu ra Tệp</button>
                                <button onClick={() => knowledgeFileInputRef.current.click()} className="bg-orange-600/80 hover:bg-orange-500 text-white font-bold py-2 px-4 rounded-xl shadow-md transition-colors text-sm">📂 Tải từ Tệp</button>
                                <input type="file" ref={knowledgeFileInputRef} onChange={handleLoadKnowledgeFromFile} accept=".json" className="hidden" />
                            </div>
                        </>
                    )}

                    {activeTab === 'encyclopedia' && (
                        <>
                            <div className="bg-blue-900/20 text-blue-200/80 text-xs p-3 rounded-xl border border-blue-500/20 mb-4 leading-relaxed font-medium">
                                <strong>Từ Điển RAG (Mới):</strong> AI sẽ CHỈ đọc thông tin của nhân vật/khái niệm này NẾU bạn vô tình nhắc đến từ khóa của họ trong hành động. Cực kỳ tiết kiệm bộ nhớ, chống ảo giác 100%.<br/>
                                <span className="text-yellow-400">Cách dùng:</span> Nhập từ khóa cách nhau bằng dấu phẩy (VD: <i>Shigure, Kousaka Shigure, Vũ khí sư phụ</i>).
                            </div>
                            <div className="space-y-4">
                                {(!encyclopedia || encyclopedia.length === 0) ? (
                                    <p className="text-gray-500 font-medium text-center py-6">Từ điển đang trống. Hãy thêm các khái niệm hoặc tải từ tệp JSON.</p>
                                ) : (
                                    encyclopedia.map((entry) => (
                                        <div key={entry.id} className="p-3 bg-[#161B29] rounded-xl flex flex-col gap-2 border border-[#2E3C56]">
                                            <div className="flex gap-2 items-start">
                                                <div className="flex-grow flex flex-col gap-2">
                                                    <input 
                                                        type="text" value={entry.keys} onChange={(e) => updateEncyclopediaEntry(entry.id, { keys: e.target.value })}
                                                        placeholder="Từ khóa (VD: Shigure, Ma Kensei...)"
                                                        className="w-full bg-[#0B0F19] text-sky-300 font-bold p-2 rounded-lg text-sm border border-[#2E3C56] focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                                    />
                                                    <textarea
                                                        value={entry.content} onChange={(e) => updateEncyclopediaEntry(entry.id, { content: e.target.value })}
                                                        placeholder="Mô tả chuẩn xác (ngắn gọn) về nhân vật/khái niệm này..."
                                                        className="w-full bg-[#0B0F19] text-gray-200 p-2 rounded-lg text-sm border border-[#2E3C56] focus:ring-blue-500 focus:border-blue-500 transition-colors" rows="3"
                                                    />
                                                </div>
                                                <button onClick={() => deleteEncyclopediaEntry(entry.id)} className="bg-red-600/80 hover:bg-red-500 text-white font-bold py-2 px-3 rounded-lg text-xs shadow-sm transition-all self-stretch">
                                                    🗑️ Xóa
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
                                <button onClick={addEncyclopediaEntry} className="bg-blue-600/80 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded-xl shadow-md transition-colors text-sm">➕ Thêm Mục Mới</button>
                                <button onClick={handleSaveEncyclopediaToFile} className="bg-sky-600/80 hover:bg-sky-500 text-white font-bold py-2 px-4 rounded-xl shadow-md transition-colors text-sm">💾 Lưu Từ Điển</button>
                                <button onClick={() => encyclopediaFileInputRef.current.click()} className="bg-orange-600/80 hover:bg-orange-500 text-white font-bold py-2 px-4 rounded-xl shadow-md transition-colors text-sm">📂 Nạp Từ Điển JSON</button>
                                <input type="file" ref={encyclopediaFileInputRef} onChange={handleLoadEncyclopediaFromFile} accept=".json" className="hidden" />
                            </div>
                        </>
                    )}
                </div>
                <div className="p-4 border-t border-white/10 bg-[#121826]">
                    <button onClick={onClose} className="w-full bg-[#1A233A] hover:bg-[#232F4C] text-white font-bold uppercase tracking-widest py-3 px-4 rounded-xl border border-white/5 shadow-md transition-colors text-sm">
                        Đóng Quyển Trục
                    </button>
                </div>
            </div>
        </div>
    );
};

const EditXungHoModal = ({ show, onClose, npc, onSave }) => {
    const [xungHoData, setXungHoData] = useState({ player: '', npc: '' });

    useEffect(() => {
        if (npc) { setXungHoData({ player: npc.XungHoPlayer || '', npc: npc.XungHoNPC || '' }); }
    }, [npc]);

    if (!show || !npc) return null;

    const handleSave = () => { onSave(npc.Name, xungHoData); onClose(); };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-[110]">
            <div className="bg-[#0B0F19] p-6 rounded-2xl shadow-2xl w-full max-w-md border border-cyan-500/30">
                <h3 className="text-xl font-bold text-cyan-400 mb-5">Chỉnh Sửa Xưng Hô: {npc.Name}</h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Bạn gọi họ:</label>
                        <input
                            type="text"
                            value={xungHoData.player}
                            onChange={(e) => setXungHoData(prev => ({ ...prev, player: e.target.value }))}
                            className="w-full p-3 bg-[#161B29] border border-[#2E3C56] rounded-xl text-white focus:ring-cyan-500 focus:border-cyan-500 text-sm"
                            placeholder="VD: Tiền bối, Đại nhân..."
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Họ gọi bạn:</label>
                        <input
                            type="text"
                            value={xungHoData.npc}
                            onChange={(e) => setXungHoData(prev => ({ ...prev, npc: e.target.value }))}
                            className="w-full p-3 bg-[#161B29] border border-[#2E3C56] rounded-xl text-white focus:ring-cyan-500 focus:border-cyan-500 text-sm"
                            placeholder="VD: Tiểu tử, Ngươi..."
                        />
                    </div>
                </div>
                <div className="flex justify-end gap-3 mt-6 pt-5 border-t border-white/10">
                    <button onClick={onClose} className="py-2.5 px-5 bg-[#1A233A] hover:bg-[#232F4C] border border-white/5 text-gray-200 font-bold rounded-xl shadow-md transition-colors text-sm">Hủy</button>
                    <button onClick={handleSave} className="py-2.5 px-5 bg-cyan-600/80 hover:bg-cyan-500 text-white font-bold rounded-xl shadow-md transition-colors text-sm">Lưu Thay Đổi</button>
                </div>
            </div>
        </div>
    );
};

const EditNpcModal = ({ show, onClose, npc, onSave, onAiGenerate, isGeneratingLore }) => {
    const [formData, setFormData] = useState({ Description: '', Personality: '', Boundaries: '', Goal: '', Beliefs: '', Plan: '' });

    useEffect(() => {
        if (npc) {
            setFormData({
                Description: npc.Description || '', Personality: npc.Personality || '',
                Boundaries: npc.Boundaries || '',
                Goal: npc.Goal || '', Beliefs: npc.Beliefs || '',
                Plan: (npc.Plan && Array.isArray(npc.Plan)) ? npc.Plan.map(p => p.text).join('; ') : ''
            });
        }
    }, [npc]); 

    if (!show || !npc) return null;

    const handleChange = (e) => { const { name, value } = e.target; setFormData(prev => ({ ...prev, [name]: value })); };

    const handleAiFill = () => { if (onAiGenerate) { onAiGenerate({ Name: npc.Name, ...formData }); } };

    const handleSave = () => {
        onSave({ Name: npc.Name, ...formData });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 md:p-4 z-[110]">
            <div className="bg-[#0B0F19] p-6 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col border border-sky-500/30">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-sky-400">Chỉnh Sửa NPC: {npc.Name}</h3>
                    <button 
                        onClick={handleAiFill}
                        disabled={isGeneratingLore}
                        className="bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold py-2 px-4 rounded-xl text-sm shadow-md transition-all flex items-center gap-2 disabled:opacity-50"
                        title="AI sẽ viết lại toàn bộ thông tin dựa trên các từ khóa hiện có."
                    >
                        {isGeneratingLore ? (
                            <><div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin"></div>Đang viết...</>
                        ) : (
                            <>✨ AI Viết Chi Tiết (Lore)</>
                        )}
                    </button>
                </div>
                
                <div className="bg-sky-900/20 p-3 rounded-xl border border-sky-500/20 mb-4 text-[13px] text-sky-200/80 font-medium">
                    💡 <strong>Mẹo:</strong> Nhập vài từ khóa đơn giản (VD: "Thần lửa, tính nóng, thích mèo") rồi bấm nút <strong>AI Viết Chi Tiết</strong> ở trên để AI tự sáng tạo hồ sơ hoàn chỉnh.
                </div>

                <div className="space-y-4 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-sky-500/50 scrollbar-track-transparent flex-grow">
                    <div>
                        <label className="block text-sm font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Mô tả (Description):</label>
                        <textarea
                            name="Description" value={formData.Description} onChange={handleChange}
                            className="w-full p-3 bg-[#161B29] border border-[#2E3C56] rounded-xl text-white focus:ring-sky-500 focus:border-sky-500 text-sm leading-relaxed"
                            rows="4" placeholder="Mô tả ngoại hình, thân thế..."
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Tính cách (Personality):</label>
                        <textarea
                            name="Personality" value={formData.Personality} onChange={handleChange}
                            className="w-full p-3 bg-[#161B29] border border-[#2E3C56] rounded-xl text-white focus:ring-sky-500 focus:border-sky-500 text-sm leading-relaxed"
                            rows="2" placeholder="Các đặc điểm tính cách nổi bật..."
                        />
                    </div>
                        <div>
                            <label className="block text-sm font-bold text-red-400 mb-1.5 uppercase tracking-wide">Vùng Cấm (Boundaries):</label>
                            <textarea
                                name="Boundaries" value={formData.Boundaries} onChange={handleChange}
                                className="w-full p-3 bg-red-950/20 border border-red-500/30 rounded-xl text-red-200 focus:ring-red-500 focus:border-red-500 text-sm leading-relaxed placeholder-red-500/50"
                                rows="3" placeholder="Giới hạn đạo đức/tình dục tuyệt đối không vi phạm dù yêu đến mấy (VD: Không gọi chủ nhân)..."
                            />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Mục tiêu (Goal):</label>
                        <textarea
                            name="Goal" value={formData.Goal} onChange={handleChange}
                            className="w-full p-3 bg-[#161B29] border border-[#2E3C56] rounded-xl text-white focus:ring-sky-500 focus:border-sky-500 text-sm leading-relaxed"
                            rows="2" placeholder="Động lực thúc đẩy nhân vật..."
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Niềm tin (Beliefs):</label>
                        <textarea
                            name="Beliefs" value={formData.Beliefs} onChange={handleChange}
                            className="w-full p-3 bg-[#161B29] border border-[#2E3C56] rounded-xl text-white focus:ring-sky-500 focus:border-sky-500 text-sm leading-relaxed"
                            rows="2" placeholder="Quan điểm sống, điều cấm kỵ..."
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Kế hoạch (Plan) - cách nhau bởi dấu ;</label>
                        <textarea
                            name="Plan" value={formData.Plan} onChange={handleChange}
                            className="w-full p-3 bg-[#161B29] border border-[#2E3C56] rounded-xl text-white focus:ring-sky-500 focus:border-sky-500 text-sm leading-relaxed"
                            rows="2" placeholder="Duy trì luyện tập; Tìm kiếm Nobita..."
                        />
                    </div>
                </div>
                <div className="flex justify-end gap-3 mt-5 pt-5 border-t border-white/10">
                    <button onClick={onClose} className="py-2.5 px-5 bg-[#1A233A] hover:bg-[#232F4C] border border-white/5 text-gray-200 font-bold rounded-xl shadow-md transition-colors text-sm">Hủy Bỏ</button>
                    <button onClick={handleSave} className="py-2.5 px-5 bg-sky-600/80 hover:bg-sky-500 text-white font-bold rounded-xl shadow-md transition-colors text-sm">Lưu Thay Đổi</button>
                </div>
            </div>
        </div>
    );
};

// --- (MỚI GIAI ĐOẠN 2) COMPONENT EDIT LORE CHUNG ---
const EditGenericLoreModal = ({ show, onClose, item, category, onSave, onAiGenerate, isGenerating }) => {
    const [formData, setFormData] = useState({});

    useEffect(() => {
        if (item) {
            // Khởi tạo state. Chuyển mảng Tags thành chuỗi để dễ gõ
            setFormData({
                ...item,
                Tags: (item.Tags && Array.isArray(item.Tags)) ? item.Tags.join(', ') : (item.Tags || '')
            });
        }
    }, [item]);

    if (!show || !item) return null;

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        const finalValue = type === 'checkbox' ? checked : (type === 'number' ? Number(value) : value);
        setFormData(prev => ({ ...prev, [name]: finalValue }));
    };

    const handleSave = () => {
        const finalData = { ...formData };
        // Chuyển Tags ngược lại thành mảng trước khi lưu nếu là Kỹ Năng
        if (category === 'playerSkills' && typeof finalData.Tags === 'string') {
            finalData.Tags = finalData.Tags.split(',').map(t => t.trim()).filter(t => t);
        }
        // Chuẩn hóa tên cho Trạng Thái vì dữ liệu hiển thị đọc biến chữ thường
        if (category === 'playerStatus') {
             finalData.name = finalData.Name || finalData.name;
             finalData.description = finalData.Description || finalData.description;
        }
        onSave(finalData);
    };

    const getCategoryTitle = () => {
        switch(category) {
            case 'playerSkills': return 'Kỹ Năng';
            case 'inventory': return 'Vật Phẩm Balo';
            case 'locations': return 'Địa Điểm';
            case 'items': return 'Lore Thế Giới';
            case 'titles': return 'Danh Hiệu'; // (MỚI 2.1) Tiêu đề cho modal sửa
            case 'playerStatus': return 'Trạng Thái';
            default: return 'Thông Tin';
        }
    };

    const isNew = !item.Name && !item.name;
    const modalTitle = isNew ? `Thêm Mới ${getCategoryTitle()}` : `Sửa ${getCategoryTitle()}: ${item.Name || item.name}`;

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 md:p-4 z-[115]">
            <div className="bg-[#0B0F19] p-6 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col border border-indigo-500/30">
                <div className="flex justify-between items-center mb-4 gap-2">
                    <h3 className="text-xl font-bold text-indigo-400 truncate">{modalTitle}</h3>
                    <button 
                        onClick={() => onAiGenerate(formData)}
                        disabled={isGenerating}
                        className="flex-shrink-0 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold py-2 px-3 rounded-xl text-sm shadow-md transition-all flex items-center gap-1.5 disabled:opacity-50"
                    >
                        {isGenerating ? <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin"></div> : '✨'}
                        <span className="hidden sm:inline">AI Viết Lại</span>
                    </button>
                </div>
                
                <div className="space-y-4 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-indigo-500/50 scrollbar-track-transparent flex-grow">
                    <div>
                        <label className="block text-sm font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Tên (Name):</label>
                        <input
                            type="text" name="Name" value={formData.Name || formData.name || ''} onChange={handleChange}
                            className="w-full p-2.5 bg-[#161B29] border border-[#2E3C56] rounded-xl text-white focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Mô tả chi tiết:</label>
                        <textarea
                            name="Description" value={formData.Description || formData.description || ''} onChange={handleChange}
                            className="w-full p-3 bg-[#161B29] border border-[#2E3C56] rounded-xl text-white focus:ring-indigo-500 focus:border-indigo-500 text-sm leading-relaxed"
                            rows="5"
                        />
                    </div>

                    {/* --- (MỚI 2.1) CÁC TRƯỜNG DÀNH RIÊNG CHO DANH HIỆU --- */}
                    {category === 'titles' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-indigo-900/10 p-3 rounded-xl border border-indigo-500/20">
                            <div>
                                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Khu vực (Scope):</label>
                                <input type="text" name="Scope" value={formData.Scope || formData.Region || ''} onChange={handleChange} className="w-full p-2 bg-[#161B29] border border-[#2E3C56] rounded-lg text-white text-sm" placeholder="VD: Trường Teitan, Tokyo..." />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Phe phái (Faction):</label>
                                <input type="text" name="Faction" value={formData.Faction || ''} onChange={handleChange} className="w-full p-2 bg-[#161B29] border border-[#2E3C56] rounded-lg text-white text-sm" placeholder="VD: Học sinh, Cảnh sát..." />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Sắc thái (Tone):</label>
                                <input type="text" name="Tone" value={formData.Tone || ''} onChange={handleChange} className="w-full p-2 bg-[#161B29] border border-[#2E3C56] rounded-lg text-white text-sm" placeholder="VD: Ngưỡng mộ, Khiếp sợ..." />
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Tác dụng (Effect):</label>
                                <textarea name="Effect" value={formData.Effect || ''} onChange={handleChange} className="w-full p-2 bg-[#161B29] border border-[#2E3C56] rounded-lg text-white text-sm" rows="2" placeholder="Tác động lên NPC..." />
                            </div>
                        </div>
                    )}

                    
                    {/* --- CÁC TRƯỜNG DÀNH RIÊNG CHO KỸ NĂNG --- */}
                    {category === 'playerSkills' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-indigo-900/10 p-3 rounded-xl border border-indigo-500/20">
                            <div>
                                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Cấp độ (Level):</label>
                                <input type="text" name="level" value={formData.level || ''} onChange={handleChange} className="w-full p-2 bg-[#161B29] border border-[#2E3C56] rounded-lg text-white text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Phân Loại (Type):</label>
                                <input type="text" name="Type" value={formData.Type || ''} onChange={handleChange} className="w-full p-2 bg-[#161B29] border border-[#2E3C56] rounded-lg text-white text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Bậc (Tier):</label>
                                <input type="text" name="Tier" value={formData.Tier || ''} onChange={handleChange} className="w-full p-2 bg-[#161B29] border border-[#2E3C56] rounded-lg text-white text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Thẻ (Tags - cách nhau bằng phẩy):</label>
                                <input type="text" name="Tags" value={formData.Tags || ''} onChange={handleChange} className="w-full p-2 bg-[#161B29] border border-[#2E3C56] rounded-lg text-white text-sm" />
                            </div>
                        </div>
                    )}

                    {/* --- CÁC TRƯỜNG DÀNH RIÊNG CHO TRẠNG THÁI --- */}
                    {category === 'playerStatus' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-blue-900/10 p-3 rounded-xl border border-blue-500/20">
                            <div>
                                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Phân Loại (Type):</label>
                                <select name="type" value={formData.type || 'neutral'} onChange={handleChange} className="w-full p-2 bg-[#161B29] border border-[#2E3C56] rounded-lg text-white text-sm">
                                    <option value="neutral">Bình thường (Neutral)</option>
                                    <option value="buff">Có lợi (Buff)</option>
                                    <option value="debuff">Bất lợi (Debuff)</option>
                                    <option value="injury">Chấn thương (Injury)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Thời gian (Duration):</label>
                                <input type="text" name="duration" value={formData.duration || ''} onChange={handleChange} className="w-full p-2 bg-[#161B29] border border-[#2E3C56] rounded-lg text-white text-sm" placeholder="VD: 3 day, 12 hour, vô hạn..." />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Nguồn gốc (Source):</label>
                                <input type="text" name="source" value={formData.source || ''} onChange={handleChange} className="w-full p-2 bg-[#161B29] border border-[#2E3C56] rounded-lg text-white text-sm" placeholder="VD: Hệ thống, Kẻ thù..." />
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Ảnh hưởng cụ thể (Effects):</label>
                                <textarea name="effects" value={formData.effects || ''} onChange={handleChange} className="w-full p-2 bg-[#161B29] border border-[#2E3C56] rounded-lg text-white text-sm" rows="2" placeholder="Mô tả tác dụng của trạng thái này..." />
                            </div>
                        </div>
                    )}

                    {/* --- CÁC TRƯỜNG DÀNH RIÊNG CHO BALO --- */}
                    {category === 'inventory' && (
                        <div className="bg-orange-900/10 p-3 rounded-xl border border-orange-500/20 space-y-3">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Loại:</label>
                                    <input type="text" name="Type" value={formData.Type || ''} onChange={handleChange} className="w-full p-2 bg-[#161B29] border border-[#2E3C56] rounded-lg text-white text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Số lượng / Lần dùng:</label>
                                    <input type="number" name="Uses" value={formData.Uses || 0} onChange={handleChange} className="w-full p-2 bg-[#161B29] border border-[#2E3C56] rounded-lg text-white text-sm" />
                                </div>
                            </div>
                            <div className="flex gap-4 pt-2">
                                <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                                    <input type="checkbox" name="Equippable" checked={!!formData.Equippable} onChange={handleChange} className="rounded text-indigo-500 bg-gray-700 border-gray-600" /> Có thể trang bị
                                </label>
                                <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                                    <input type="checkbox" name="Consumable" checked={!!formData.Consumable} onChange={handleChange} className="rounded text-indigo-500 bg-gray-700 border-gray-600" /> Vật phẩm tiêu hao
                                </label>
                            </div>
                        </div>
                    )}
                </div>
                <div className="flex justify-end gap-3 mt-5 pt-5 border-t border-white/10">
                    <button onClick={onClose} className="py-2.5 px-5 bg-[#1A233A] hover:bg-[#232F4C] border border-white/5 text-gray-200 font-bold rounded-xl shadow-md transition-colors text-sm">Hủy</button>
                    <button onClick={handleSave} className="py-2.5 px-5 bg-indigo-600/80 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md transition-colors text-sm">Lưu Dữ Liệu</button>
                </div>
            </div>
        </div>
    );
};

// --- (MỚI FIX CHÍ MẠNG) ĐỘNG CƠ CHỐNG TREO MẠNG (TIMEOUT FETCH) ---
const fetchWithTimeout = async (url, options, timeout = 20000) => {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);
    try {
        const response = await fetch(url, { ...options, signal: controller.signal });
        clearTimeout(id);
        return response;
    } catch (error) {
        clearTimeout(id);
        if (error.name === 'AbortError') {
            throw new Error('Đường truyền AI quá tải hoặc không phản hồi. Vui lòng thử lại.');
        }
        throw error;
    }
};
// ------------------------------------------------------------------

// --- Main App Component ---
const App = () => {
  const [currentScreen, setCurrentScreen] = useState('initial');
  const [apiKeys, setApiKeys] = useState([]); 
  const [apiMode, setApiMode] = useState(() => localStorage.getItem('apiMode') || 'defaultGemini'); 
  const [apiKeyStatus, setApiKeyStatus] = useState({ status: 'Đang dùng Gemini AI Mặc Định', message: 'Không cần API Key.', color: 'text-sky-400' });
  const [gameSettings, setGameSettings] = useState({ 
    theme: '', setting: '', 
    characterName: '', characterPersonality: PLAYER_PERSONALITIES[0], customCharacterPersonality: '', 
    characterGender: 'Không xác định', characterBackstory: '', preferredInitialSkill: '', 
    difficulty: 'Thường', difficultyDescription: '', allowNsfw: false, 
    initialWorldElements: [], useCharacterGoal: false, characterGoal: '', allowCustomActionInput: true,
    coreRules: [],
    // (MỚI) Thêm state cho Đồng nhân
    isFanfiction: false,
    fanfictionIP: '',
    narratorStyle: 'Mặc định (Tùy AI)'
  });
  const [storyHistory, setStoryHistory] = useState([]); 
  const [currentStory, setCurrentStory] = useState('');
  const [choices, setChoices] = useState([]);
  const [isLoading, setIsLoading] = useState(false); 
  const [isSaving, setIsSaving] = useState(false);
  const [userId, setUserId] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [showApiModal, setShowApiModal] = useState(false);
  const [showUpdateLogModal, setShowUpdateLogModal] = useState(false);
  const [inputApiKey, setInputApiKey] = useState(''); 
  const [chatHistoryForGemini, setChatHistoryForGemini] = useState([]);
  const [currentGameId, setCurrentGameId] = useState(null);
  const [savedGames, setSavedGames] = useState([]);
  const [showLoadGameModal, setShowLoadGameModal] = useState(false);
  const [modalMessage, setModalMessage] = useState({ show: false, title: '', content: '', type: 'info' });
  const [confirmationModal, setConfirmationModal] = useState({ show: false, title: '', content: '', onConfirm: null, onCancel: null, confirmText: 'Xác nhận', cancelText: 'Hủy'});
  const [customActionInput, setCustomActionInput] = useState('');
  
  // TÍNH NĂNG MỚI: State quản lý Cỡ chữ cho khung truyện
  const [fontSize, setFontSize] = useState(16);

  // TÍNH NĂNG MỚI: State quản lý Chế độ Ban Ngày
  const [lightMode, setLightMode] = useState(() => {
     const saved = localStorage.getItem('simulator_lightMode');
     return saved ? JSON.parse(saved) : false;
  });
  useEffect(() => {
      localStorage.setItem('simulator_lightMode', JSON.stringify(lightMode));
  }, [lightMode]);

  // --- TÍNH NĂNG MỚI: State Model AI ---
  const [selectedModel, setSelectedModel] = useState(() => localStorage.getItem('simulator_selectedModel') || 'gemini-2.5-flash');
  useEffect(() => {
      localStorage.setItem('simulator_selectedModel', selectedModel);
  }, [selectedModel]);

  // --- TÍNH NĂNG MỚI: Reverse Proxy ---
  const [proxySettings, setProxySettings] = useState(() => {
    const saved = localStorage.getItem('simulator_proxySettings');
    return saved ? JSON.parse(saved) : {
      enabled: false,
      name: '',
      url: '',
      password: '',
      availableModels: []
    };
  });
  useEffect(() => {
    localStorage.setItem('simulator_proxySettings', JSON.stringify(proxySettings));
  }, [proxySettings]);

  const testProxy = async (tempProxy) => {
    setIsLoading(true);
    setApiKeyStatus({ status: 'Đang kết nối', message: `Đang kiểm tra Proxy: ${tempProxy.url}...`, color: 'text-blue-500' });
    
    const payload = { contents: [{ role: "user", parts: [{ text: "Xin chào!" }] }] };
    // Thử dùng model mặc định để test
    const testModel = selectedModel || 'gemini-2.5-flash';
    const apiUrl = `${tempProxy.url.replace(/\/$/, '')}/v1beta/models/${testModel}:generateContent?key=${tempProxy.password}`;
    
    try {
      const response = await fetchWithTimeout(apiUrl, { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(payload) 
      }, 10000);
      
      if (response.ok) {
        setProxySettings(prev => ({ ...prev, ...tempProxy }));
        setApiKeyStatus({ status: 'Thành công', message: 'Kết nối Proxy thành công và đã lưu!', color: 'text-green-500' });
        setModalMessage({ show: true, title: "Kết Nối Thành Công", content: "Đã kết nối và lưu cấu hình Reverse Proxy.", type: "success" });
      } else {
        const errData = await response.json().catch(() => ({}));
        setApiKeyStatus({ status: 'Thất bại', message: `Proxy lỗi: ${response.status} - ${errData.error?.message || 'Không xác định'}`, color: 'text-red-500' });
      }
    } catch (error) {
      setApiKeyStatus({ status: 'Lỗi kết nối', message: error.message, color: 'text-red-500' });
    } finally {
      setIsLoading(false);
    }
  };

  const loadProxyModels = async (currentProxy) => {
    if (!currentProxy.url || !currentProxy.password) {
        setModalMessage({ show: true, title: "Thiếu Thông Tin", content: "Vui lòng nhập URL và Key của Proxy trước.", type: "info" });
        return;
    }
    setIsLoading(true);
    try {
        const apiUrl = `${currentProxy.url.replace(/\/$/, '')}/v1beta/models?key=${currentProxy.password}`;
        const response = await fetchWithTimeout(apiUrl, { method: 'GET' }, 10000);
        if (response.ok) {
            const data = await response.json();
            const models = data.models || [];
            const modelIds = models.map(m => m.name.replace('models/', ''));
            setProxySettings(prev => ({ ...prev, availableModels: modelIds }));
            setModalMessage({ show: true, title: "Tải Model Thành Công", content: `Đã tìm thấy ${modelIds.length} mô hình từ Proxy.`, type: "success" });
        } else {
            setModalMessage({ show: true, title: "Lỗi Tải Model", content: "Không thể lấy danh sách model từ Proxy này.", type: "error" });
        }
    } catch (error) {
        setModalMessage({ show: true, title: "Lỗi Kết Nối", content: error.message, type: "error" });
    } finally {
        setIsLoading(false);
    }
  };

  // (THAY ĐỔI V9.0.0) Sử dụng useReducer thay vì useState
  const [knowledgeBase, dispatchKnowledge] = useReducer(knowledgeReducer, initialKnowledgeBase);

  const [showCharacterInfoModal, setShowCharacterInfoModal] = useState(false);
  const [isFetchingSuggestions, setIsFetchingSuggestions] = useState(false);
  const [showSuggestionsModal, setShowSuggestionsModal] = useState({ show: false, fieldType: null, suggestions: [], isLoading: true, title: '' });
  const [isGeneratingContent, setIsGeneratingContent] = useState(false); 
  const [isGeneratingDifficultyDesc, setIsGeneratingDifficultyDesc] = useState(false);
  const [isGeneratingInitialElementDesc, setIsGeneratingInitialElementDesc] = useState({});
  const [isGeneratingGoal, setIsGeneratingGoal] = useState(false); 
  const [isGeneratingSuggestedActions, setIsGeneratingSuggestedActions] = useState(false);
  const [isAuditing, setIsAuditing] = useState(false); // (MỚI) State cho nút Quét Lỗi Thẻ
  const [suggestedActionsList, setSuggestedActionsList] = useState([]);
  const [showSuggestedActionsModal, setShowSuggestedActionsModal] = useState(false);
  const [isGeneratingCharacterName, setIsGeneratingCharacterName] = useState(false);
  const [isGeneratingInitialSkill, setIsGeneratingInitialSkill] = useState(false);
  const [showQuickLoreModal, setShowQuickLoreModal] = useState(false);
  const [isAutoGeneratingSetup, setIsAutoGeneratingSetup] = useState(false);
  const [quickLoreContent, setQuickLoreContent] = useState(null);
  const [memories, setMemories] = useState([]);
  const [showMemoryModal, setShowMemoryModal] = useState(false);
  const [showWorldKnowledgeModal, setShowWorldKnowledgeModal] = useState(false);
  const [longTermMemories, setLongTermMemories] = useState([]);
  const [coreMemories, setCoreMemories] = useState([]);
  const [showEditXungHoModal, setShowEditXungHoModal] = useState(false);
  const [editingNpc, setEditingNpc] = useState(null);
  const [showEditNpcModal, setShowEditNpcModal] = useState(false);
  // (MỚI) State cho loading AI generate lore
  const [isGeneratingLore, setIsGeneratingLore] = useState(false);
  // (MỚI) State cho loading tóm tắt ký ức
  const [isSummarizingMemories, setIsSummarizingMemories] = useState(false);
    // --- (MỚI) STATE QUẢN LÝ RADAR QUÉT LỖI ---
  const [showAuditModal, setShowAuditModal] = useState(false);


  // --- (MỚI GIAI ĐOẠN 2) STATE & HÀM CHO EDIT LORE CHUNG ---
  const [showEditGenericLoreModal, setShowEditGenericLoreModal] = useState(false);
  const [editingGenericLore, setEditingGenericLore] = useState(null);
  const [editGenericLoreCategory, setEditGenericLoreCategory] = useState('');
  const [isGeneratingGenericLore, setIsGeneratingGenericLore] = useState(false);

  // (FIX CHÍ MẠNG) Phục hồi lại ổ khóa cơ học bị mất khi quay về bản cũ
  const isProcessingRef = useRef(false);

  // --- (MỚI GIAI ĐOẠN 1.2) HÀM QUẢN LÝ TỪ ĐIỂN BÁCH KHOA ---
  const addEncyclopediaEntry = () => dispatchKnowledge({ type: 'ADD_ENCYCLOPEDIA_ENTRY' });
  const updateEncyclopediaEntry = (id, updates) => dispatchKnowledge({ type: 'UPDATE_ENCYCLOPEDIA_ENTRY', payload: { id, updates } });
  const deleteEncyclopediaEntry = (id) => dispatchKnowledge({ type: 'DELETE_ENCYCLOPEDIA_ENTRY', payload: { id } });

  const handleSaveEncyclopediaToFile = () => {
    const data = knowledgeBase.encyclopedia || [];
    if (data.length === 0) {
        setModalMessage({ show: true, title: 'Trống', content: 'Từ điển đang trống, không có gì để lưu.', type: 'info' });
        return;
    }
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `encyclopedia_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setModalMessage({ show: true, title: 'Đã Lưu', content: `Từ điển đã được xuất ra tệp thành công.`, type: 'success' });
  };

  const handleLoadEncyclopediaFromFile = (event) => {
    const fileInput = event.target;
    const file = fileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const text = e.target.result;
            const data = JSON.parse(text);
            if (Array.isArray(data)) {
                // Thêm id (chuẩn UUID) cho các mục nếu file tải lên không có
                const processedData = data.map(item => ({ ...item, id: item.id || crypto.randomUUID() }));
                dispatchKnowledge({ type: 'SET_ENCYCLOPEDIA_FROM_FILE', payload: processedData });
                setModalMessage({ show: true, title: 'Thành Công', content: `Đã nạp ${processedData.length} mục vào Từ điển.`, type: 'success' });
            } else {
                throw new Error("Tệp không đúng định dạng mảng JSON [ {keys: '', content: ''} ].");
            }
        } catch (error) {
            console.error("Error loading encyclopedia:", error);
            setModalMessage({ show: true, title: 'Lỗi', content: `Tải từ điển thất bại: ${error.message}`, type: 'error' });
        } finally {
            fileInput.value = null; // Reset input để tải lại cùng 1 file không bị lỗi
        }
    };
    reader.readAsText(file);
  };
  // --------------------------------------------------------

  const handleGenerateGenericLore = async (inputData, category, currentStoryHistory, currentMemories) => {
      setIsGeneratingGenericLore(true);
      const { Name, Description, name, description, level } = inputData;
      const { theme, setting } = gameSettings;
      // Bơm Ký Ức: Xé tường phòng tối cho AI thấy lịch sử truyện
      const recentStory = (currentStoryHistory || []).filter(i => i.type === 'story').slice(-3).map(i => i.content).join('\n\n');
      const unpinnedMemories = (currentMemories || []).filter(m => !m.pinned).map(m => `- ${m.content}`).join('\n');
      const storyContextInjection = `
      **DIỄN BIẾN MỚI NHẤT (BẮT BUỘC ĐỌC ĐỂ TÓM TẮT CHO ĐÚNG):**
      --- Mạch truyện đang diễn ra:
      ${recentStory || "Chưa có cốt truyện."}
      --- Ký ức ngắn hạn hệ thống ghi nhận:
      ${unpinnedMemories || "Chưa có ký ức."}
      `;

      let categoryName = "Vật phẩm/Thực thể";
      let instructionDesc = "Mô tả (Description) BẮT BUỘC phải cực kỳ súc tích, đi thẳng vào đặc điểm cốt lõi. Tối đa 2-3 câu.";
      let extraInstructions = "";
      let exampleOutput = `{\n  "Name": "Vật Phẩm Lạ",\n  "Description": "Một món đồ không rõ lai lịch."\n}`;

      if (category === 'playerSkills') {
          categoryName = "Kỹ năng/Pháp thuật";
          instructionDesc = "Mô tả PHẢI đi thẳng vào CÔNG DỤNG THỰC TẾ và UY LỰC của chiêu thức. Tối đa 2-3 câu (20-40 chữ). Cấm viết văn tự sự lê thê.";
          exampleOutput = `{\n  "Name": "Hỏa Cầu Thuật",\n  "Description": "Ngưng tụ hỏa linh khí thành quả cầu lửa, gây sát thương thiêu đốt diện rộng."\n}`;
      } else if (category === 'inventory') {
          categoryName = "Vật phẩm trong balo";
          instructionDesc = "Mô tả công dụng thực tế của vật phẩm khi sử dụng hoặc trang bị. Ngắn gọn, rõ ràng.";
          exampleOutput = `{\n  "Name": "Kim Sang Dược",\n  "Description": "Bột thuốc trị thương hảo hạng, cầm máu tức thì và làm liền sẹo nhanh chóng."\n}`;
      } else if (category === 'locations') {
          categoryName = "Địa điểm (Khung Cảnh)";
          instructionDesc = "Mô tả CẢNH QUAN, BẦU KHÔNG KHÍ (Atmosphere) và SỰ THAY ĐỔI VẬT LÝ (VD: bị phá hủy, tàn tích). Cấm miêu tả công dụng.";
          exampleOutput = `{\n  "Name": "Bờ Sông Hoang Vắng",\n  "Description": "Một đoạn sông tĩnh lặng, nước chảy xiết. Xung quanh lau sậy mọc um tùm, thỉnh thoảng có tiếng quạ kêu lạnh lẽo."\n}`;
      } else if (category === 'items') {
          categoryName = "Vật phẩm Thế giới / Truyền thuyết (Lore)";
          instructionDesc = "Mô tả NGUỒN GỐC, LỊCH SỬ hoặc HÀO QUANG BÍ ẨN của sự vật này trong thế giới.";
          exampleOutput = `{\n  "Name": "Ngọc Bội Cổ Xưa",\n  "Description": "Miếng ngọc sứt mẻ mang theo một luồng khí tức xa xưa, dường như ẩn chứa bí mật về một gia tộc đã diệt vong."\n}`;
      } else if (category === 'playerStatus') {
          categoryName = "Trạng Thái (Buff/Debuff/Chấn thương)";
          instructionDesc = "Mô tả ngắn gọn nguyên nhân gây ra trạng thái này (Cảm giác cơ thể/tinh thần).";
          extraInstructions = "\n4. **Trường dữ liệu bắt buộc:** Phải tạo thêm trường `effects` (Tác dụng cụ thể) và `type` (Phân loại: 'buff', 'debuff', hoặc 'injury').";
          exampleOutput = `{\n  "Name": "Nội Thương Ẩn",\n  "Description": "Kinh mạch bị chấn động sau trận chiến ác liệt.",\n  "effects": "Đau nhói mỗi khi vận công, giảm tốc độ hồi phục.",\n  "type": "injury"\n}`;
      } else if (category === 'titles') {
          categoryName = "Danh Hiệu / Uy Danh";
          instructionDesc = "Mô tả nguyên nhân hoặc chiến tích giúp đạt được danh hiệu này.";
          extraInstructions = "\n4. **Trường dữ liệu bắt buộc:** Phải tạo thêm trường `Effect` (Tác dụng thực tế), `Scope` (Khu vực), `Faction` (Phe phái), và `Tone` (Sắc thái).";
          exampleOutput = `{\n  "Name": "Đồ Tể Chợ Đen",\n  "Description": "Kẻ đã nhuộm máu toàn bộ khu chợ đen chỉ trong một đêm.",\n  "Effect": "Gây khiếp sợ cho tội phạm. Hắc bang tự động lùi bước.",\n  "Scope": "Thành phố",\n  "Faction": "Thế giới ngầm",\n  "Tone": "Khiếp sợ"\n}`;
      }

      const currentName = Name || name || "Chưa rõ";
      const currentDesc = Description || description || "Chưa có";

      // --- BỘ LỆNH ĐA HÌNH (CHAMELEON PROMPT) CHO AI VIẾT LẠI ---
      const prompt = `
--- YÊU CẦU: TỐI ƯU HÓA MÔ TẢ (LORE REWRITE) ---
Ngươi là một nhà thiết kế hệ thống game (Game Designer) chuyên nghiệp. Nhiệm vụ của ngươi là viết lại mô tả (Tooltip) cho đối tượng sau.

**Thông tin:**
- Bối cảnh chung: ${theme} - ${setting}
- Phân loại: ${categoryName}
- Tên hiện tại: ${currentName}
- Cấp độ/Thứ hạng mục tiêu: ${level || 'Không rõ'} (LƯU Ý: Phải viết mô tả tương xứng với cấp độ này!)
- Mô tả cũ/Ghi chú của người chơi: ${currentDesc}
${storyContextInjection}

**QUY TẮC NGHIÊM NGẶT (CHỐNG TRUNG NHỊ/CHUUNIBYOU):**
1. **Trọng tâm Mô tả:** ${instructionDesc}
2. **Khống chế Tên (Name):** CÓ THỂ sửa Tên cho mượt tai hơn, nhưng BẮT BUỘC giữ đúng bản chất và bối cảnh. 
   - Nếu bối cảnh là "Đời thường", tên phải thực tế (VD: "Bắn súng" -> "Xạ thủ bẩm sinh"). 
   - TUYỆT ĐỐI CẤM lạm dụng các từ ngữ "ảo tưởng sức mạnh" (như Thần, Thánh, Vô Ảnh, Hủy Diệt, Truy Tung...) trừ khi người chơi đang ở cấp độ Thần Minh trong bối cảnh Tiên hiệp/Fantasy.
3. **Định dạng:** Chỉ trả về chuỗi JSON thuần túy (không dùng \`\`\`json markdown).${extraInstructions}

+Ví dụ Output mong muốn:
${exampleOutput}
`;
      // ---------------------------------------------------------------
      
      try {
          const generatedText = await fetchGenericGeminiText(prompt);
          if (generatedText) {
              const jsonStr = generatedText.replace(/```json/g, '').replace(/```/g, '').trim();
              const parsedData = JSON.parse(jsonStr);
              return parsedData; 
          }
      } catch (e) {
          console.error("Lỗi AI Rewrite Generic Lore:", e);
          setModalMessage({ show: true, title: "Lỗi AI", content: "AI không thể viết lại lúc này (Lỗi parse hoặc mạng).", type: "error" });
      } finally {
          setIsGeneratingGenericLore(false);
      }
      return null;
  };

  const handleSaveGenericLore = (updatedData) => {
      dispatchKnowledge({
          type: 'EDIT_GENERIC_LORE',
          payload: { category: editGenericLoreCategory, id: updatedData.id, newData: updatedData }
      });
      setModalMessage({ show: true, title: "Thành Công", content: `Đã cập nhật ${updatedData.Name || updatedData.name || 'thông tin'}.`, type: "success" });
      setShowEditGenericLoreModal(false);
  };

  // (MỚI GIAI ĐOẠN 3) Các hàm móc nối cho Nút Sửa / Xóa
  const handleEditGenericLoreClick = (item, category) => {
      setEditingGenericLore(item);
      setEditGenericLoreCategory(category);
      setShowEditGenericLoreModal(true);
  };

  const handleDeleteGenericLoreClick = (item, category) => {
      setConfirmationModal({
          show: true,
          title: `Xác Nhận Xóa`,
          content: `Bạn có chắc chắn muốn xóa vĩnh viễn "${item.Name || item.name}" không? Hành động này không thể hoàn tác.`,
          onConfirm: () => {
              dispatchKnowledge({ type: 'DELETE_GENERIC_LORE', payload: { category, id: item.id } });
              setModalMessage({ show: true, title: "Thành Công", content: `Đã xóa ${item.Name || item.name}.`, type: "success" });
          },
          confirmText: "Xóa Vĩnh Viễn",
          cancelText: "Hủy"
      });
  };

  // (MỚI) Hàm xử lý gọi AI để sinh Lore chi tiết cho NPC
  const handleGenerateNpcLore = async (npcInputData, currentStoryHistory, currentMemories) => {
      setIsGeneratingLore(true);
      const { Name, Description, Personality, Boundaries, Goal, Beliefs } = npcInputData;
      const { theme, setting } = gameSettings;

 // Bơm Ký Ức: Xé tường phòng tối cho AI thấy lịch sử truyện
      const recentStory = (currentStoryHistory || []).filter(i => i.type === 'story').slice(-3).map(i => i.content).join('\n\n');
      const unpinnedMemories = (currentMemories || []).filter(m => !m.pinned).map(m => `- ${m.content}`).join('\n');
      const storyContextInjection = `
      **DIỄN BIẾN MỚI NHẤT (BẮT BUỘC ĐỌC ĐỂ TÓM TẮT CHO ĐÚNG):**
      --- Mạch truyện đang diễn ra:
      ${recentStory || "Chưa có cốt truyện."}
      --- Ký ức ngắn hạn hệ thống ghi nhận:
      ${unpinnedMemories || "Chưa có ký ức."}
      `;

      // --- (FIX V13.4) TRỊ DỨT ĐIỂM BỆNH "TRUNG NHỊ/ẢO TƯỞNG" CHO NPC ---
      const prompt = `
--- YÊU CẦU: CHUẨN HÓA HỒ SƠ NHÂN VẬT (NPC LORE OPTIMIZATION) ---
Ngươi là một nhà thiết kế hệ thống game (Game Designer) chuyên nghiệp, KHÔNG PHẢI là tiểu thuyết gia mạng. 
Nhiệm vụ của ngươi là "Gọt giũa và Chuẩn hóa" hồ sơ của NPC sau đây dựa trên từ khóa gốc.

**Thông tin đầu vào:**
- Bối cảnh: ${theme} - ${setting}.
- Tên NPC: ${Name}
- Từ khóa/Ghi chú của người chơi:
  - Mô tả: ${Description || "Chưa có"}
  - Tính cách: ${Personality || "Chưa có"}
  - Giới hạn/Đạo đức: ${Boundaries || "Chưa có"}
  - Mục tiêu: ${Goal || "Chưa có"}
  - Niềm tin: ${Beliefs || "Chưa có"}
  +${storyContextInjection}

**QUY TẮC NGHIÊM NGẶT (CHỐNG LÀM QUÁ/OVER-DRAMATIZE):**
1. **Thực tế & Bám sát gốc:** TUYỆT ĐỐI CẤM tự bịa ra quá khứ bi thảm, sức mạnh siêu phàm, hay âm mưu đen tối nếu ghi chú của người chơi KHÔNG hề nhắc tới. 
   - (VD: Nếu ghi chú là "Học sinh bình thường", hãy tả họ là học sinh bình thường. ĐỪNG biến họ thành sát thủ ngầm hay có huyết thống thần thánh).
2. **Độ dài Cực Ngắn (Hồ sơ tình báo):** Văn phong súc tích, đi thẳng vào vấn đề. Mỗi trường (Field) CHỈ ĐƯỢC VIẾT TỐI ĐA 2 ĐẾN 3 CÂU NGẮN. Cấm viết lê thê.
3. **Định dạng Output:** Trả về kết quả dưới dạng **JSON thuần túy** (không dùng \`\`\`json markdown).

Ví dụ Output mong muốn (Thực tế, ngắn gọn):
{
  "Description": "Một nữ sinh trung học ngoại hình hiền lành. Thường mặc đồng phục và mang theo cặp xách chứa nhiều sách vở.",
  "Personality": "Nhút nhát nhưng rất tốt bụng. Thường hay bối rối khi nói chuyện với người lạ.",
  "Boundaries": "Rất coi trọng phẩm giá. Tuyệt đối không chấp nhận các hành động hạ nhục, gọi là chủ nhân hay bạo lực dù yêu đến mức nào.",
  "Goal": "Đạt điểm cao trong kỳ thi sắp tới và tìm được những người bạn chân thành.",
  "Beliefs": "Sự chân thành sẽ đổi lấy được lòng tin từ người khác."
}
`;
      // -----------------------------------------------------------------

      try {
          const generatedText = await fetchGenericGeminiText(prompt);
          if (generatedText) {
              // Xử lý JSON từ AI (có thể chứa markdown ```json ... ```)
              const jsonStr = generatedText.replace(/```json/g, '').replace(/```/g, '').trim();
              const parsedLore = JSON.parse(jsonStr);
              return parsedLore; 
          }
      } catch (e) {
          console.error("Lỗi tạo Lore NPC:", e);
          setModalMessage({ show: true, title: "Lỗi AI", content: "AI không thể tạo hồ sơ lúc này (Lỗi parse JSON hoặc mạng).", type: "error" });
      } finally {
          setIsGeneratingLore(false);
      }
      return null;
  };

  const finalPersonality = gameSettings.characterPersonality === 'Tùy chỉnh...'
  ? gameSettings.customCharacterPersonality?.trim() || "Không rõ"
  : gameSettings.characterPersonality;

  const openQuickLoreModal = useCallback((item, category) => {
    if (item) {
        setQuickLoreContent({...item, category: category.toLowerCase()}); 
        setShowQuickLoreModal(true);
    } else {
        console.error("openQuickLoreModal was called with an invalid item.");
        setModalMessage({show: true, title: "Lỗi Hiển Thị", content: `Không thể hiển thị thông tin chi tiết.`, type: 'error'});
    }
  }, []); 

  const addCoreRule = () => setGameSettings(prev => ({ ...prev, coreRules: [...(prev.coreRules || []), { id: crypto.randomUUID(), content: '' }] }));
  const updateCoreRule = (id, content) => setGameSettings(prev => ({ ...prev, coreRules: prev.coreRules.map(rule => rule.id === id ? { ...rule, content } : rule) }));
  const deleteCoreRule = (id) => setGameSettings(prev => ({ ...prev, coreRules: prev.coreRules.filter(rule => rule.id !== id) }));
  
  // (THAY ĐỔI V9.0.0) Chuyển các hàm này sang dùng dispatchKnowledge
  const addWorldKnowledge = () => dispatchKnowledge({ type: 'ADD_WORLD_KNOWLEDGE' });
  const updateWorldKnowledge = (id, content) => dispatchKnowledge({ type: 'UPDATE_WORLD_KNOWLEDGE', payload: { id, content } });
  const toggleWorldKnowledge = (id) => dispatchKnowledge({ type: 'TOGGLE_WORLD_KNOWLEDGE', payload: { id } });
  const deleteWorldKnowledge = (id) => dispatchKnowledge({ type: 'DELETE_WORLD_KNOWLEDGE', payload: { id } });

  useEffect(() => {
    setIsAuthReady(true);
    setUserId('local-user');
    setApiKeyStatus({ status: 'Đang dùng Gemini AI Mặc Định', message: 'Không cần API Key.', color: 'text-sky-400' });
  }, []);

  const handleInputChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    setGameSettings((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (name === "difficulty" && value !== "Tuỳ Chỉnh AI") setGameSettings(prev => ({ ...prev, difficultyDescription: '' }));
    if (name === "useCharacterGoal" && !checked) setGameSettings(prev => ({ ...prev, characterGoal: '' }));
  }, []);

  const addInitialWorldElement = () => setGameSettings(prev => ({ ...prev, initialWorldElements: [...prev.initialWorldElements, { id: crypto.randomUUID(), type: 'NPC', name: '', description: '', personality: '' }] }));
  const removeInitialWorldElement = (id) => setGameSettings(prev => ({ ...prev, initialWorldElements: prev.initialWorldElements.filter(el => el.id !== id) }));
  const handleInitialElementChange = (index, event) => {
    const { name, value } = event.target;
    setGameSettings(prev => {
        const updatedElements = [...prev.initialWorldElements];
        updatedElements[index] = { ...updatedElements[index], [name]: value };
        return { ...prev, initialWorldElements: updatedElements };
    });
  };

  const handleGenerateInitialElementDescription = async (index) => {
    const element = gameSettings.initialWorldElements[index];
    if (!element || !element.name) { setModalMessage({show: true, title: "Thiếu Tên", content: "Vui lòng nhập tên thực thể trước khi tạo mô tả.", type: "info"}); return; }
    setIsGeneratingInitialElementDesc(prev => ({...prev, [element.id]: true}));
    const { theme, setting } = gameSettings; 
    const personalityInfo = element.type === 'NPC' && element.personality ? `Tính cách NPC đã cho: ${element.personality}.` : 'Tính cách NPC: AI tự quyết định.';
    const promptText = `Chủ đề: '${theme || "Chưa rõ"}', Bối cảnh: '${setting || "Chưa rõ"}', Tên: '${element.name}', Loại: '${element.type}', ${personalityInfo}. Viết một mô tả ngắn (1-3 câu) bằng tiếng Việt cho thực thể này, phong cách tiểu thuyết mạng. Chỉ trả về mô tả.`;
    const generatedText = await fetchGenericGeminiText(promptText);
    if (generatedText) {
        setGameSettings(prev => {
            const updatedElements = [...prev.initialWorldElements];
            updatedElements[index] = { ...updatedElements[index], description: generatedText };
            return { ...prev, initialWorldElements: updatedElements };
        });
    }
    setIsGeneratingInitialElementDesc(prev => ({...prev, [element.id]: false}));
  };

  const saveApiKey = async () => { 
    const keysArray = inputApiKey.split('\n').map(k => k.trim()).filter(k => k);
    if (keysArray.length === 0) { setModalMessage({ show: true, title: 'Thiếu Thông Tin', content: 'API Key không được để trống.', type: 'error' }); return; }
    
    setApiKeys(keysArray); 
    setApiMode('userKey'); 
    localStorage.setItem('apiMode', 'userKey');
    setApiKeyStatus({ status: 'Đã lưu', message: `Đã lưu ${keysArray.length} API Key! Sẵn sàng xoay vòng.`, color: 'text-green-500' });
    setShowApiModal(false);
    setModalMessage({ show: true, title: 'Thành Công', content: `Đã cập nhật danh sách gồm ${keysArray.length} API Key!`, type: 'success' });
  };

  const loadApiKey = async (currentUserId) => {
    return null;
  };

  const testApiKey = async () => { 
    const keysArray = inputApiKey.split('\n').map(k => k.trim()).filter(k => k);
    if (keysArray.length === 0) { setModalMessage({ show: true, title: 'Thiếu Thông Tin', content: 'Vui lòng nhập API Key để kiểm tra.', type: 'info' }); return; }
    
    setIsLoading(true);
    setApiKeyStatus({ status: 'Đang kiểm tra', message: `Đang quét ${keysArray.length} key...`, color: 'text-blue-500' });
    
    let liveCount = 0;
    let deadCount = 0;

    for (const key of keysArray) {
        const payload = { contents: [{ role: "user", parts: [{ text: "Xin chào!" }] }] };
        
        let apiUrl;
        if (proxySettings.enabled && proxySettings.url && proxySettings.password) {
            apiUrl = `${proxySettings.url.replace(/\/$/, '')}/v1beta/models/${selectedModel}:generateContent?key=${proxySettings.password}`;
        } else {
            apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${key}`;
        }

        try {
          const response = await fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
          if (response.ok) {
            liveCount++;
          } else {
            deadCount++;
          }
        } catch (error) {
          deadCount++;
        }
    }

    if (liveCount > 0) {
        setApiKeyStatus({ status: 'Hoàn tất', message: `${liveCount} key sống, ${deadCount} key hỏng/quá tải.`, color: 'text-green-500' });
    } else {
        setApiKeyStatus({ status: 'Thất bại', message: `Toàn bộ ${deadCount} key đều không hoạt động!`, color: 'text-red-500' });
    }
    
    setIsLoading(false);
  };
  
  const fetchGenericGeminiText = useCallback(async (promptText) => {
    if (apiMode === 'userKey' && apiKeys.length === 0) { setModalMessage({ show: true, title: 'Lỗi API Key', content: 'Vui lòng vào Thiết Lập API.', type: 'error' }); setShowApiModal(true); return null; }
    
    const payload = { 
        contents: [{ role: "user", parts: [{ text: promptText }] }],
        safetySettings: gameSettings.allowNsfw ? [
            { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" }
        ] : [
            { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
            { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
            { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
            { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" }
        ]
    };
    
    let response;
    let keysToTry = apiMode === 'userKey' ? [...apiKeys] : ['DEFAULT'];
    
    for (let i = 0; i < keysToTry.length; i++) {
        const keyToUse = keysToTry[i] === 'DEFAULT' ? "" : keysToTry[i];
        
        let apiUrl;
        if (proxySettings.enabled && proxySettings.url && proxySettings.password) {
            apiUrl = `${proxySettings.url.replace(/\/$/, '')}/v1beta/models/${selectedModel}:generateContent?key=${proxySettings.password}`;
        } else {
            apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${keyToUse}`;
        }
        
        try {
            // (FIX CHÍ MẠNG) Sử dụng fetchWithTimeout để chống kẹt mạng (15 giây)
            response = await fetchWithTimeout(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }, 15000);
            
            // Xử lý Xoay Vòng Key nếu gặp lỗi Rate Limit (429) ở chế độ Key Cá Nhân
            if (!response.ok && response.status === 429 && apiMode === 'userKey' && keysToTry.length > 1) {
                console.warn(`Key ${keyToUse.substring(0,6)}... bị Rate Limit (429). Đang xoay vòng sang key tiếp theo...`);
                // Cập nhật state apiKeys: Đẩy key bị lỗi xuống cuối mảng
                setApiKeys(prev => {
                    if (prev.length <= 1) return prev;
                    const newArr = [...prev];
                    const badKey = newArr.splice(newArr.indexOf(keyToUse), 1)[0];
                    if (badKey) newArr.push(badKey);
                    return newArr;
                });
                continue; // Thử tiếp key kế tiếp trong vòng lặp
            }

            // (MỚI V11.7.0) Cơ chế Fallback tự động cho các truy vấn phụ (Gợi ý, tạo tên...)
            if (!response.ok && apiMode === 'defaultGemini' && apiKeys.length > 0) {
                console.warn("Default API Key failed. Auto-falling back to Private Key...");
                let fallbackUrl;
                if (proxySettings.enabled && proxySettings.url && proxySettings.password) {
                    fallbackUrl = `${proxySettings.url.replace(/\/$/, '')}/v1beta/models/${selectedModel}:generateContent?key=${proxySettings.password}`;
                } else {
                    fallbackUrl = `https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${apiKeys[0]}`;
                }
                // (FIX CHÍ MẠNG) Fallback cũng phải chống treo mạng
                response = await fetchWithTimeout(fallbackUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }, 15000);
            }
            
            break; // Nếu request thành công, hoặc gặp lỗi khác không phải 429 -> Kết thúc vòng lặp
        } catch (error) {
            console.error("AI Helper Fetch Error:", error);
            if (i === keysToTry.length - 1) return null; // Đã thử hết key mà vẫn lỗi mạng
        }
    }

    try {
      if (!response) return null;
      const result = await response.json();
      if (result.candidates && result.candidates[0]?.content?.parts[0]?.text) {
        return result.candidates[0].content.parts[0].text.trim();
      } else {
        console.warn("AI Helper failed:", result.error?.message);
        return null;
      }
    } catch (error) {
      console.error("AI Helper JSON Parse Error:", error);
      return null;
    }
  }, [apiMode, apiKeys, gameSettings.allowNsfw, selectedModel]); // Added dependency

  const handleFetchSuggestions = async (fieldType) => {
    setIsFetchingSuggestions(true);
    setShowSuggestionsModal({ show: true, fieldType, suggestions: [], isLoading: true, title: fieldType === 'theme' ? "✨ Gợi Ý Chủ Đề" : "✨ Gợi Ý Bối Cảnh" });
    let promptText = '';
    if (fieldType === 'theme') promptText = "Gợi ý 5 chủ đề độc đáo (tiếng Việt) cho game phiêu lưu văn bản, phong cách tiểu thuyết mạng. Mỗi chủ đề trên một dòng. Chỉ trả về chủ đề.";
    else if (fieldType === 'setting') {
      const currentTheme = gameSettings.theme || 'phiêu lưu chung';
      promptText = `Gợi ý 5 bối cảnh (tiếng Việt) cho game có chủ đề '${currentTheme}', phong cách tiểu thuyết mạng. Mỗi bối cảnh trên một dòng. Chỉ trả về bối cảnh.`;
    }
    const suggestionsText = await fetchGenericGeminiText(promptText);
    if (suggestionsText) {
      const suggestionsArray = suggestionsText.split('\n').map(s => s.trim()).filter(s => s);
      setShowSuggestionsModal(prev => ({ ...prev, suggestions: suggestionsArray, isLoading: false }));
    } else setShowSuggestionsModal(prev => ({ ...prev, suggestions: [], isLoading: false })); 
    setIsFetchingSuggestions(false);
  };
  
  const handleGenerateBackstory = async () => {
    setIsGeneratingContent(true);
    const { characterName, characterGender, theme, setting, characterPersonality } = gameSettings; 
    const promptText = `Tên='${characterName || 'NV chính'}', Giới tính='${characterGender}', Tính cách='${finalPersonality}', Chủ đề='${theme || 'Chưa rõ'}', Bối cảnh='${setting || 'Chưa rõ'}. Viết một tiểu sử ngắn (2-3 câu, tiếng Việt) cho nhân vật này, văn phong tiểu thuyết mạng. Chỉ trả về tiểu sử.`;
    const backstoryText = await fetchGenericGeminiText(promptText);
    if (backstoryText) setGameSettings(prev => ({ ...prev, characterBackstory: backstoryText }));
    setIsGeneratingContent(false);
  };

  const handleGenerateDifficultyDescription = async () => {
    setIsGeneratingDifficultyDesc(true);
    const { theme, setting } = gameSettings;
    const promptText = `Chủ đề='${theme || "Chưa rõ"}', bối cảnh='${setting || "Chưa rõ"}'. Viết mô tả ngắn (1-2 câu, tiếng Việt) về độ khó "Tuỳ Chỉnh AI" cho game, văn phong tiểu thuyết mạng. Chỉ trả về mô tả.`;
    const descText = await fetchGenericGeminiText(promptText);
    if (descText) setGameSettings(prev => ({ ...prev, difficultyDescription: descText }));
    setIsGeneratingDifficultyDesc(false);
  };

  const handleGenerateGoal = async () => {
    setIsGeneratingGoal(true);
    const { theme, setting, characterPersonality, characterBackstory } = gameSettings; 
    const promptText = `Chủ đề='${theme}', Bối cảnh='${setting}', Tính cách='${finalPersonality}', Tiểu sử='${characterBackstory}'. Gợi ý 3-4 mục tiêu/động lực (tiếng Việt) cho nhân vật. Mỗi mục tiêu trên một dòng.`;
    const generatedText = await fetchGenericGeminiText(promptText);
    if (generatedText) {
        const suggestionsArray = generatedText.split('\n').map(s => s.trim()).filter(s => s);
        setShowSuggestionsModal({ show: true, fieldType: 'characterGoal', suggestions: suggestionsArray, isLoading: false, title: "✨ Gợi Ý Mục Tiêu/Động Lực" });
    }
    setIsGeneratingGoal(false);
  };

  const handleGenerateCharacterName = async () => {
    setIsGeneratingCharacterName(true);
    const { theme, characterGender } = gameSettings;
    
    // (FIX V17.3.2) Đổi prompt ép AI phải trả về Họ và Tên đầy đủ
    const promptText = `Chủ đề='${theme || "Chưa rõ"}', giới tính='${characterGender}'. Gợi ý MỘT HỌ VÀ TÊN ĐẦY ĐỦ cho nhân vật chính (tiếng Việt, ví dụ: Bảo Huy, Trần Mộng Tuyết, Lãnh Vô Tình...) phong cách tiểu thuyết mạng phù hợp bối cảnh. CHỈ trả về đúng họ tên, tuyệt đối không giải thích thêm.`;
    
    const generatedName = await fetchGenericGeminiText(promptText);
    if (generatedName) {
        // Cạo sạch dấu ngoặc kép thừa nếu AI lỡ tay sinh ra (VD: "Bảo Huy" -> Bảo Huy)
        const cleanName = generatedName.split('\n')[0].replace(/["'*]/g, '').trim();
        setGameSettings(prev => ({ ...prev, characterName: cleanName }));
    }
    setIsGeneratingCharacterName(false);
  };

  const handleGenerateInitialSkill = async () => {
    setIsGeneratingInitialSkill(true);
    const { theme, characterBackstory } = gameSettings;
    const promptText = `Chủ đề='${theme || "Chưa rõ"}', tiểu sử='${characterBackstory || "Chưa rõ"}'. Gợi ý MỘT kỹ năng khởi đầu phù hợp (tiếng Việt). Chỉ trả về tên kỹ năng.`;
    const generatedSkill = await fetchGenericGeminiText(promptText);
    if (generatedSkill) setGameSettings(prev => ({ ...prev, preferredInitialSkill: generatedSkill.split('\n')[0].trim() }));
    setIsGeneratingInitialSkill(false);
  };

  const handleGenerateSuggestedActions = async () => {
    setIsGeneratingSuggestedActions(true);
    setSuggestedActionsList([]);
    const lastStoryItem = storyHistory.filter(item => item.type === 'story').pop()?.content || "Chưa có diễn biến.";
    
    // (FIX LỖI TỪ DISCORD) Đặt giới hạn cho AI để nó không đẻ ra quá nhiều gợi ý Seggg
    const nsfwLimiter = gameSettings.allowNsfw ? " LƯU Ý BẮT BUỘC: TUYỆT ĐỐI CẤM đưa ra quá 1 lựa chọn mang thiên hướng tình dục/lãng mạn. Các lựa chọn còn lại BẮT BUỘC phải tập trung vào sinh tồn, điều tra, cốt truyện chính hoặc sinh hoạt đời thường." : "";
    
    const promptText = `Bối cảnh: ${lastStoryItem}. Tính cách NV: ${finalPersonality}. Mục tiêu: ${gameSettings.characterGoal || 'Chưa rõ'}. Gợi ý 3-4 hành động ngắn gọn, phù hợp (tiếng Việt). Mỗi gợi ý trên một dòng.${nsfwLimiter}`;
    const suggestionsText = await fetchGenericGeminiText(promptText);
    if (suggestionsText) {
        const suggestionsArray = suggestionsText.split('\n').map(s => s.trim()).filter(s => s);
        setSuggestedActionsList(suggestionsArray);
        setShowSuggestedActionsModal(true);
    }
    setIsGeneratingSuggestedActions(false);
  };

  const handleAuditMissingTags = async (selectedTargets) => {
    setIsAuditing(true);
    try {
        const recentHistory = storyHistory.slice(-10).map(item => `[${item.role ? item.role.toUpperCase() : (item.type === 'story' ? 'MODEL' : 'USER')}]: ${item.content}`).join('\n');
        
        let instructions = [];
        let allowedPrefixes = [];

        if (selectedTargets.includes('inventory')) {
            instructions.push("- Balo/Vật phẩm: Xuất thẻ [ITEM_AQUIRED: Name=\"...\", Description=\"...\", Type=\"...\"] hoặc [ITEM_CONSUMED: Name=\"...\"] hoặc [ITEM_UPDATED: Name=\"...\", Uses=...]");
            allowedPrefixes.push('ITEM_');
        }
        if (selectedTargets.includes('skills')) {
            // (FIX) Ép đầy đủ Description, Level, Type
            instructions.push("- Kỹ năng/Tu vi: Xuất thẻ [SKILL_LEVEL_UP: Name=\"...\", NewLevel=\"...\", NewDescription=\"...\"] hoặc [SKILL_LEARNED: Name=\"...\", Level=\"...\", Description=\"Mô tả chi tiết tác dụng\", Type=\"...\"]");
            allowedPrefixes.push('SKILL_');
        }
        if (selectedTargets.includes('status')) {
            // (FIX) Ép Bắt buộc có effects và description
            instructions.push("- Trạng thái: Xuất thẻ [STATUS_APPLIED_SELF: name=\"...\", description=\"Mô tả cảm giác\", duration=\"...\", effects=\"Tác động cụ thể\", source=\"...\"] hoặc [STATUS_CURED_SELF: Name=\"...\"]");
            allowedPrefixes.push('STATUS_', 'NPC_STATUS_');
        }
        if (selectedTargets.includes('npc')) {
            // (FIX) Ép đủ Description, Personality
            instructions.push("- Nhân vật (NPC): Xuất thẻ [LORE_NPC: Name=\"...\", Description=\"...\", Personality=\"...\"] hoặc [RELATIONSHIP_SET: NPC=\"...\", Emotion=\"...\", Level=\"...\", Reason=\"...\"]");
            allowedPrefixes.push('LORE_NPC', 'RELATIONSHIP_', 'NPC_RELATIONSHIP_', 'NPC_MEMORY_', 'NPC_PLAN_', 'NPC_CORE_');
        }
        if (selectedTargets.includes('world')) {
            instructions.push("- Thế giới/Địa điểm: Xuất thẻ [LORE_LOCATION: Name=\"...\", Description=\"...\"] hoặc [WORLD_EVENT_UPDATE: event_name=\"...\", status=\"...\", outcome=\"...\"]");
            allowedPrefixes.push('LORE_LOCATION', 'WORLD_EVENT_UPDATE', 'ENCYCLOPEDIA_');
        }
        if (selectedTargets.includes('titles')) {
            // (FIX) Ép đủ Description, Effect, Tone
            instructions.push("- Danh hiệu/Uy danh: Xuất thẻ [TITLE_ACQUIRED: Name=\"...\", Description=\"Lý do đạt được\", Scope=\"...\", Faction=\"...\", Tone=\"...\", Effect=\"Tác dụng thực tế\"]");
            allowedPrefixes.push('TITLE_ACQUIRED', 'TITLE_UPDATED');
        }

        const currentSkills = knowledgeBase.playerSkills?.map(s => s.Name).join(', ') || 'Không có';
        const currentStatuses = knowledgeBase.playerStatus?.map(s => s.name).join(', ') || 'Không có';
        const currentInventory = knowledgeBase.inventory?.map(i => i.Name).join(', ') || 'Không có';
        const currentNpcs = knowledgeBase.npcs?.map(n => n.Name).join(', ') || 'Không có';
        const currentLocations = knowledgeBase.locations?.map(l => l.Name).join(', ') || 'Không có';
        const currentTitles = knowledgeBase.titles?.map(t => t.Name).join(', ') || 'Không có';

        const auditPrompt = `Ngươi là HỆ THỐNG KIỂM TOÁN DỮ LIỆU GAME (Auditor Radar).
Hãy quét 10 lượt lịch sử chat gần nhất sau đây để tìm dữ liệu MỚI CHƯA ĐƯỢC LƯU:
${recentHistory}

**MỤC TIÊU CẦN QUÉT VÀ CÁCH XUẤT THẺ (CHỈ XUẤT NHỮNG MỤC NÀY):**
${instructions.join('\n')}

**DANH SÁCH DỮ LIỆU ĐÃ CÓ (BẮT BUỘC DÙNG ĐÚNG TÊN NÀY NẾU CÙNG LOẠI, CẤM BỊA TÊN ĐỒNG NGHĨA):**
- Kỹ năng đang có: ${currentSkills}
- Trạng thái đang có: ${currentStatuses}
- Balo đang có: ${currentInventory}
- Nhân vật (NPC) đã biết: ${currentNpcs}
- Địa điểm đã biết: ${currentLocations}
- Danh hiệu đang có: ${currentTitles}

**MỆNH LỆNH TỐI THƯỢNG:**
1. CHỈ ĐƯỢC PHÉP xuất các loại thẻ được liệt kê ở trên. TUYỆT ĐỐI CẤM xuất các thẻ không liên quan!
2. 🔴 CẤM LƯỜI BIẾNG: BẮT BUỘC ĐIỀN ĐẦY ĐỦ CÁC THAM SỐ (Description, effects, Reason...). Nếu là thẻ thêm mới, TUYỆT ĐỐI KHÔNG ĐƯỢC để trống Mô tả (Description)!
3. BẢO TOÀN DANH XƯNG: Nếu dữ liệu bị bỏ sót có ý nghĩa tương đồng với danh sách "Đã có", BẮT BUỘC dùng lại Tên Gốc.
4. Nếu không có gì MỚI bị thiếu, CHỈ ĐƯỢC TRẢ VỀ ĐÚNG MỘT CHỮ: "OK".`;

        let response;
        const payload = { contents: [{ role: "user", parts: [{ text: auditPrompt }] }] };
        let keysToTry = apiMode === 'userKey' ? [...apiKeys] : ['DEFAULT'];
        let effectiveModel = apiMode === 'defaultGemini' ? 'gemini-2.5-flash' : selectedModel; 
        
        for (let i = 0; i < keysToTry.length; i++) {
            const keyToUse = keysToTry[i] === 'DEFAULT' ? "" : keysToTry[i];
            
            let apiUrl;
            if (proxySettings.enabled && proxySettings.url && proxySettings.password) {
                apiUrl = `${proxySettings.url.replace(/\/$/, '')}/v1beta/models/${effectiveModel}:generateContent?key=${proxySettings.password}`;
            } else {
                apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${effectiveModel}:generateContent?key=${keyToUse}`;
            }

            try {
                response = await fetchWithTimeout(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }, 25000);
                if (response.ok) break;
            } catch (e) {
                if (i === keysToTry.length - 1) throw e;
            }
        }

        if (!response || !response.ok) throw new Error("Mạng lưới AI từ chối kết nối.");
        const result = await response.json();
        
        if (result.candidates && result.candidates[0]?.content?.parts[0]?.text) {
            const rawText = result.candidates[0].content.parts[0].text.trim();
            if (rawText.toUpperCase() === 'OK' || rawText === '') {
                setStoryHistory(prev => [...prev, { type: 'system', content: '📡 Radar quét hoàn tất. Không phát hiện thẻ lệnh nào bị bỏ sót ở lượt trước.', id: crypto.randomUUID() }]);
                setModalMessage({ show: true, title: "Radar Hoàn Tất", content: "Không phát hiện thẻ lệnh nào bị sót.", type: "success" });
            } else {
                // 1. Cho máy xén nạp dữ liệu vào Database
                await parseGeminiResponseAndUpdateState(rawText, knowledgeBase, dispatchKnowledge);
                
                // 2. (FIX BẤT TỬ V100) BỘ DỊCH THUẬT SIÊU HẠNG KHÔNG DÙNG OBJECT KEY
                let readableLogs = [];

                // Cạo sạch Markdown và chẻ văn bản
                const tagBlocks = rawText.split(/[\[【［]/);
                
                tagBlocks.forEach(block => {
                    if (!block.trim()) return;
                    
                    // Cạo rác phần đuôi
                    const contentOnly = block.split(/[\]】］]/)[0];
                    
                    // Ép lõi game bóc tách thông số
                    const parsedData = parseKeyValueString(contentOnly);
                    
                    // Lấy tên đối tượng
                    const targetName = parsedData.Name || parsedData.name || parsedData.NPC || parsedData.SubjectNPC || parsedData.OldName || parsedData.Keyword || parsedData.event_name;
                    
                    // Nếu không bắt được tên -> bỏ qua thẻ rác/thẻ ẩn
                    if (!targetName) return;
                    
                    // Bóc tách chính xác Tên Thẻ Lệnh (Phần chữ in hoa ở đầu)
                    const tagMatch = contentOnly.match(/^\s*([A-Z_]+)/i);
                    const tagName = tagMatch ? tagMatch[1].toUpperCase() : '';

                    let actionPrefix = '⚙️ Lệnh Xử Lý';

                    // Dùng cơ chế bao hàm (Includes) nhưng sắp xếp thứ tự ưu tiên cực kỳ chặt chẽ
                    if (tagName.includes('SKILL_LEVEL_UP')) actionPrefix = '🟡 Thăng cấp Kỹ năng';
                    else if (tagName.includes('SKILL_LEARNED')) actionPrefix = '🟢 Học Kỹ năng';
                    else if (tagName.includes('ITEM_AQUIRED') || tagName.includes('ITEM_ACQUIRED')) actionPrefix = '🟢 Thêm Vật phẩm';
                    else if (tagName.includes('ITEM_CONSUMED')) actionPrefix = '🔴 Xóa Vật phẩm';
                    else if (tagName.includes('ITEM_UPDATED')) actionPrefix = '🟡 Cập nhật Vật phẩm';
                    
                    // Ưu tiên check Trạng Thái NPC trước để không bị dính nhầm vào Main
                    else if (tagName.includes('STATUS_APPLIED_NPC') || tagName === 'NPC_STATUS_APPLIED') actionPrefix = '🔴 Thêm Trạng thái NPC';
                    else if (tagName.includes('STATUS_CURED_NPC') || tagName === 'NPC_STATUS_CURED' || tagName.includes('STATUS_EXPIRED_NPC')) actionPrefix = '🟢 Xóa Trạng thái NPC';
                    else if (tagName.includes('STATUS_UPDATED_NPC') || tagName === 'NPC_STATUS_UPDATED') actionPrefix = '🟡 Cập nhật Trạng thái NPC';
                    
                    // Sau đó mới check Trạng Thái Main (Bao dung cả trường hợp AI quên chữ _SELF)
                    else if (tagName.includes('STATUS_APPLIED') || tagName.includes('STATUS_ADD')) actionPrefix = '🔴 Thêm Trạng thái';
                    else if (tagName.includes('STATUS_CURED') || tagName.includes('STATUS_EXPIRED')) actionPrefix = '🟢 Xóa Trạng thái';
                    else if (tagName.includes('STATUS_UPDATED')) actionPrefix = '🟡 Cập nhật Trạng thái';
                    
                    // Các thẻ còn lại
                    else if (tagName.includes('LORE_NPC') || tagName.includes('LORE_UPDATE_NPC')) actionPrefix = '👤 Cập nhật NPC';
                    else if (tagName === 'NPC_RELATIONSHIP_SET') actionPrefix = '💞 Tình cảm chéo';
                    else if (tagName.includes('RELATIONSHIP_SET')) actionPrefix = '💗 Cập nhật Tình cảm';
                    else if (tagName.includes('NPC_MEMORY_ADD')) actionPrefix = '🧠 Thêm Ký ức';
                    else if (tagName.includes('LORE_LOCATION')) actionPrefix = '🌍 Địa Điểm';
                    else if (tagName.includes('WORLD_EVENT')) actionPrefix = '📜 Sự Kiện';
                    else if (tagName.includes('TITLE_ACQUIRED')) actionPrefix = '🏆 Nhận Danh hiệu';
                    else if (tagName.includes('TITLE_UPDATED')) actionPrefix = '🌟 Nâng cấp Danh hiệu';

                    readableLogs.push(`- ${actionPrefix}: **${targetName}**`);
                });

                const displayLog = readableLogs.length > 0 ? readableLogs.join('\n') : rawText;

                setStoryHistory(prev => [...prev, { 
                    type: 'system', 
                    content: `📡 Radar đã thu hồi và xử lý thành công:\n${displayLog}`, 
                    id: crypto.randomUUID() 
                }]);
                
                setModalMessage({ show: true, title: "Radar Hoàn Tất", content: "Đã quét và xử lý thẻ lệnh thành công!", type: "success" });
            }
        } else {
            throw new Error("Phản hồi từ AI rỗng hoặc bị chặn.");
        }
    } catch (error) {
        console.error("Lỗi Radar:", error);
        setModalMessage({ show: true, title: "❌ Đường Truyền Đứt Đoạn", content: "AI của Google không phản hồi hoặc bị ngắt kết nối giữa chừng. Vui lòng ấn Quét Bắt Buộc lại.", type: "error" });
    } finally {
        setIsAuditing(false);
        setShowAuditModal(false);
    }
  };

  // --- (MỚI) TÍNH NĂNG TỰ ĐỘNG KHỞI TẠO BỐI CẢNH 1 CHẠM ---
  const handleAutoGenerateSetup = async (idea) => {
      setIsAutoGeneratingSetup(true);
      const prompt = `Ngươi là một Game Master chuyên thiết kế thế giới nhập vai phiêu lưu.
Người chơi vừa đưa ra một ý tưởng gốc gọn lỏn như sau: "${idea}"

Nhiệm vụ của ngươi là từ ý tưởng trên, khai triển nó thành một hệ thống bối cảnh hoàn chỉnh, sâu sắc, có tính liên kết chặt chẽ.
BẮT BUỘC TRẢ VỀ CHUỖI JSON THEO ĐÚNG CẤU TRÚC SAU (Không Markdown, Không giải thích):
{
  "theme": "Thể loại ngắn gọn (VD: Cyberpunk, Tu Tiên, Sci-fi...)",
  "setting": "Tên và mô tả ngắn gọn bối cảnh thế giới",
  "characterName": "Tên nhân vật chính thật ngầu",
  "characterGender": "Nam, Nữ, hoặc Khác",
  "customCharacterPersonality": "Mô tả tính cách chi tiết (khoảng 2 câu)",
  "characterBackstory": "Tiểu sử và quá khứ của nhân vật (khoảng 3 câu)",
  "characterGoal": "Mục tiêu cháy bỏng nhất hiện tại",
  "preferredInitialSkill": "Tên 1 kỹ năng hoặc dị năng khởi đầu",
  "coreRules": [
    "Luật lệ cốt lõi số 1 của thế giới này",
    "Luật lệ cốt lõi số 2 của thế giới này"
  ],
  "initialWorldElements": [
    { "type": "NPC", "name": "Tên 1 nhân vật liên quan", "description": "Mô tả NPC này", "personality": "Tính cách NPC", "boundaries": "Vùng cấm đạo đức không thể xâm phạm", "goal": "Mục tiêu", "beliefs": "Niềm tin" },
    { "type": "LOCATION", "name": "Tên 1 địa danh khởi đầu", "description": "Mô tả địa danh", "personality": "", "boundaries": "", "goal": "", "beliefs": "" },
    { "type": "ITEM", "name": "Tên 1 bảo vật/vật phẩm quan trọng", "description": "Mô tả vật phẩm", "personality": "", "boundaries": "", "goal": "", "beliefs": "" }
  ]
}
LƯU Ý: Phải đẻ ra ít nhất 1 NPC, 1 Địa điểm, và 1 Vật phẩm trong mảng initialWorldElements.`;

      try {
          const generatedText = await fetchGenericGeminiText(prompt);
          if (generatedText) {
              const jsonStr = generatedText.replace(/```json/gi, '').replace(/```/g, '').trim();
              const parsedData = JSON.parse(jsonStr);
              
              // Mapping lại dữ liệu vào chuẩn gameSettings
              setGameSettings(prev => ({
                  ...prev,
                  theme: parsedData.theme || prev.theme,
                  setting: parsedData.setting || prev.setting,
                  characterName: parsedData.characterName || prev.characterName,
                  characterGender: parsedData.characterGender || 'Nam',
                  characterPersonality: 'Tùy chỉnh...', // Ép về tùy chỉnh để dùng custom
                  customCharacterPersonality: parsedData.customCharacterPersonality || '',
                  characterBackstory: parsedData.characterBackstory || '',
                  useCharacterGoal: true, // Tự động bật mục tiêu
                  characterGoal: parsedData.characterGoal || '',
                  preferredInitialSkill: parsedData.preferredInitialSkill || '',
                  narratorStyle: 'Mặc định (Tùy AI)',
                  coreRules: Array.isArray(parsedData.coreRules) 
                      ? parsedData.coreRules.map(rule => ({ id: crypto.randomUUID(), content: rule }))
                      : prev.coreRules,
                  initialWorldElements: Array.isArray(parsedData.initialWorldElements)
                      ? parsedData.initialWorldElements.map(el => ({
                          id: crypto.randomUUID(),
                          type: el.type === 'LOCATION' || el.type === 'ITEM' ? el.type : 'NPC',
                          name: el.name || '',
                          description: el.description || '',
                          personality: el.personality || '',
                          boundaries: el.boundaries || '',
                          goal: el.goal || '',
                          beliefs: el.beliefs || ''
                      }))
                      : prev.initialWorldElements
              }));
              setModalMessage({ show: true, title: "Ma Thuật Hoàn Tất!", content: "AI đã thiết kế xong toàn bộ thế giới dựa trên ý tưởng của bạn! Hãy rà soát lại các ô bên dưới trước khi Khởi tạo.", type: "success" });
          }
      } catch (error) {
          console.error("Lỗi Auto Generate Setup:", error);
          setModalMessage({ show: true, title: "Lỗi Ma Thuật", content: "AI không thể xử lý ý tưởng này hoặc định dạng bị lỗi. Vui lòng thử lại.", type: "error" });
      } finally {
          setIsAutoGeneratingSetup(false);
      }
  };
  // -------------------------------------------------------------

  const addMemory = useCallback((memoryContent, currentWorldKnowledge) => {
    if (!memoryContent || memoryContent.trim() === '') return;
    
    const autoPinRule = currentWorldKnowledge.find(rule => 
        rule.enabled && rule.content.toLowerCase().includes('tự động ghim các ký ức mới')
    );

    const newMemory = { 
        id: crypto.randomUUID(), 
        content: memoryContent, 
        pinned: !!autoPinRule, 
        timestamp: Date.now() 
    };

    setMemories(prevMemories => {
        const updatedMemories = [newMemory, ...prevMemories];
        const MAX_UNPINNED_MEMORIES = 15; 
        const pinned = updatedMemories.filter(m => m.pinned);
        const unpinned = updatedMemories.filter(m => !m.pinned);
        const latestUnpinned = unpinned.slice(0, MAX_UNPINNED_MEMORIES);
        return [...pinned, ...latestUnpinned].sort((a, b) => b.timestamp - a.timestamp);
    });
  }, []);


  const togglePinMemory = (id) => {
      setMemories(mems => mems.map(mem => mem.id === id ? { ...mem, pinned: !mem.pinned } : mem).sort((a, b) => b.timestamp - a.timestamp));
  };
  
  const clearAllMemories = () => {
    setConfirmationModal({
        show: true,
        title: 'Xóa Tất Cả Ký Ức Tạm Thời?',
        content: 'Bạn có chắc muốn xóa tất cả ký ức tạm thời (không bao gồm ký ức đã ghim và Ký Ức Cốt Lõi) không? Hành động này không thể hoàn tác.',
        onConfirm: () => {
            setMemories(prevMems => prevMems.filter(m => m.pinned)); // Chỉ giữ lại các ký ức đã ghim
            setModalMessage({ show: true, title: "Hoàn tất", content: "Đã xóa tất cả ký ức tạm thời không được ghim.", type: "success" });
        },
        confirmText: "Xóa Tất Cả",
        cancelText: "Hủy"
    });
  };

  const deleteMemoryById = (memoryId) => {
    setMemories(prev => prev.filter(mem => mem.id !== memoryId));
    setModalMessage({ show: true, title: "Thành Công", content: "Đã xóa ký ức.", type: "success" });
  };

    const handleUpgradeMemory = (memoryId) => {
    const memoryToUpgrade = memories.find(m => m.id === memoryId);
    if (memoryToUpgrade) {
        setCoreMemories(prevCore => [...prevCore, { 
            ...memoryToUpgrade, 
            content: memoryToUpgrade.content,
            pinned: false 
        }]);

        setMemories(prevMems => prevMems.filter(m => m.id !== memoryId));
        setModalMessage({ show: true, title: "Thành Công", content: "Ký Ức Tạm Thời đã được nâng cấp thành Ký Ức Cốt Lõi.", type: "success" });
    }
  };
  
  const handleDeleteMemory = (memoryId) => {
      setConfirmationModal({
          show: true,
          title: 'Xóa Ký Ức?',
          content: 'Bạn có chắc muốn xóa vĩnh viễn ký ức này không? Hành động này không thể hoàn tác.',
          onConfirm: () => deleteMemoryById(memoryId),
          confirmText: "Xóa Vĩnh Viễn",
          cancelText: "Hủy"
      });
  };

  // --- [BƯỚC 1] VÁ LỖ HỔNG HÀM XÓA SỰ KIỆN ---
  const handleDeleteWorldEvent = (eventId) => {
      setConfirmationModal({
          show: true,
          title: 'Xóa Biến Động?',
          content: 'Bạn có chắc muốn xóa ghi chép về biến động thế giới này không?',
          onConfirm: () => {
              dispatchKnowledge({ type: 'DELETE_WORLD_EVENT', payload: eventId });
              setModalMessage({ show: true, title: "Thành Công", content: "Đã xóa ghi chép sự kiện.", type: "success" });
          },
          confirmText: "Xóa",
          cancelText: "Hủy"
      });
  };
  // ------------------------------------------

  // (MỚI) Nhóm Hàm Can thiệp Bộ nhớ Thủ công
  const handleAddManualMemory = useCallback((content) => {
      if (!content || !content.trim()) return;
      addMemory(content.trim(), knowledgeBase.worldKnowledge);
      setModalMessage({ show: true, title: "Thành công", content: "Đã thêm ký ức thủ công thành công.", type: "success" });
  }, [addMemory, knowledgeBase.worldKnowledge]);

  const handleEditMemory = useCallback((id, newContent) => {
      if (!newContent || !newContent.trim()) return;
      setMemories(prev => prev.map(m => m.id === id ? { ...m, content: newContent.trim() } : m));
  }, []);

  const handleSummarizeUnpinnedMemories = useCallback(async () => {
      const unpinnedMemories = memories.filter(m => !m.pinned);
      if (unpinnedMemories.length < 2) {
          setModalMessage({ show: true, title: "Chưa cần thiết", content: "Cần ít nhất 2 ký ức chưa ghim để thực hiện tóm tắt.", type: "info" });
          return;
      }

      setIsSummarizingMemories(true);
      const textToSummarize = unpinnedMemories.map(m => `- ${m.content}`).join('\n');
      const prompt = `--- YÊU CẦU DỌN DẸP BỘ NHỚ ---
Dưới đây là một danh sách các ký ức ngắn hạn rời rạc của trò chơi:
${textToSummarize}

Nhiệm vụ của ngươi: Tóm tắt tất cả các sự kiện trên thành MỘT ĐOẠN VĂN DUY NHẤT (1-3 câu dài, mạch lạc).
- BẮT BUỘC giữ lại: Tên nhân vật, sự kiện chính, vật phẩm lấy được, kết quả trận chiến.
- Bỏ đi: Các mô tả thừa thãi, cảm xúc lặp lại.
- Dùng tiếng Việt. Chỉ trả về kết quả tóm tắt, không giải thích.`;

      const summaryResult = await fetchGenericGeminiText(prompt);
      
      if (summaryResult) {
          setMemories(prev => {
              const pinnedMemories = prev.filter(m => m.pinned); // Giữ lại đồ đã ghim
              const newSummaryMemory = {
                  id: crypto.randomUUID(),
                  content: `(Tóm tắt sự kiện trước): ${summaryResult.replace(/\*/g, '').trim()}`,
                  pinned: false,
                  timestamp: Date.now()
              };
              // Nối cái mới nhất lên đầu, tiếp theo là đống ghim
              return [newSummaryMemory, ...pinnedMemories];
          });
          setModalMessage({ show: true, title: "Hoàn Tất", content: `Đã tóm tắt ${unpinnedMemories.length} ký ức cũ thành 1 ký ức mới gọn gàng!`, type: "success" });
      } else {
          setModalMessage({ show: true, title: "Lỗi AI", content: "AI không phản hồi hoặc bị lỗi khi tóm tắt. Vui lòng thử lại.", type: "error" });
      }
      setIsSummarizingMemories(false);
  }, [memories, fetchGenericGeminiText]);
  
  // (SỬA ĐỔI GIAI ĐOẠN 2) - Nhận toàn bộ knowledgeBase thay vì chỉ worldKnowledge để nắn tên NPC
  const parseGeminiResponseAndUpdateState = useCallback(async (storyContentRaw, currentKnowledgeBase, dispatch) => {
    
    // --- (MỚI V11.11.0) TIỀN XỬ LÝ CHUỖI: Bẻ thẳng mọi dấu câu dị dạng của AI ---
    // Khắc phục triệt để lỗi Regex bị gãy do AI dùng ngoặc kép cong hoặc dấu hai chấm to
    let storyContent = storyContentRaw
        .replace(/[\u201C\u201D]/g, '"')   // Ngoặc kép cong -> thẳng
        .replace(/[\u2018\u2019]/g, "'")   // Ngoặc đơn cong -> thẳng
        .replace(/：/g, ':')               // Hai chấm to (Full-width) -> chuẩn
        .replace(/\u3000/g, ' ')           // (FIX BUG DẤU CÁCH V12.11) Ép dấu cách Khổng lồ (Full-width) của truyện Tàu thành dấu cách thường
        .replace(/ {2,}/g, ' ');           // Dọn rác: Nếu AI lỡ gõ 2-3 dấu cách liên tiếp, bóp lại thành 1
    // ----------------------------------------------------------------------------

    // --- [BƯỚC 2] MÁY HÚT BĂNG HÌNH TỰ ĐỘNG (Trị bệnh Não Cá Vàng) ---
    // Quét và tự động nạp Băng hình vào Thế giới tiếp diễn mà không cần AI xuất thẻ
    if (!/\[\s*INTERLUDE/i.test(storyContent)) {
        const safeFallbackRegex = /(?:\n\s*)(["'*]*)(Trong khi đó|Cùng lúc đó|Ở một nơi khác|Tại một nơi khác|Mặt khác|(?:Tại|Ở)[^\n]+?\.\.\.)(["'*]*)(?:,\s*|\s+|-|\n)([\s\S]*?)(?=\n\s*(?:["'*]*)(?:Trong khi đó|Cùng lúc đó|Ở một|Tại|Ở|Sáng|Trưa|Chiều|Tối|Ngày|Đêm|Hôm|Đến|\*\*\*)|(?:\n\s*\d+\.)|\n\s*--- LỰA CHỌN ---|\n\s*\n|$)/gi;
        
        storyContent = storyContent.replace(safeFallbackRegex, (match, openQuote, trigger, closeQuote, content) => {
            let autoType = "Daily";
            const lowerContent = (trigger + " " + content).toLowerCase();
            
            if (/(đỏ mặt|rung động|khoái cảm|rên rỉ|nóng ran|nhạy cảm|mơn trớn|tương tư|nhớ nhung|kẹp chặt|hơi thở dồn dập)/i.test(lowerContent)) {
                autoType = "Romance";
            } else if (/(mạng xã hội|facebook|zalo|tin đồn|bàn tán|xôn xao|group|diễn đàn|bài viết|confession|bức ảnh|tin nhắn)/i.test(lowerContent)) {
                autoType = "Rumor";
            } else if (/(vụ án|sát nhân|chất kích thích|tội phạm|giết|máu|âm mưu|nguy hiểm|sát khí|cảnh sát)/i.test(lowerContent)) {
                autoType = "Danger";
            } else if (/(bí ẩn|manh mối|không rõ)/i.test(lowerContent)) {
                autoType = "Mystery";
            }

            return `\n\n[INTERLUDE: Type="${autoType}"]\n${openQuote}${trigger}${closeQuote}\n${content.trim()}\n[/INTERLUDE]\n\n`;
        });
    }

    // (FIX V15.8) ĐỒNG BỘ REGEX TUYỆT ĐỐI CHỐNG LỒNG GHÉP
    const extractInterludeRegex = /\[\s*INTERLUDE\s*(?:[:\s]*Type\s*=\s*["']?([^"'\]]+)["']?\s*)?\]([\s\S]*?)(?:\[\s*\/\s*INTERLUDE\s*\]|<\/\s*INTERLUDE\s*>|\n\s*\/?INTERLUDE\s*\]?|(?=\n\s*--- LỰA CHỌN)|(?=\n\s*\d+\.\s)|(?=\[\s*INTERLUDE)|$)/gi;
    let interludeMatch;
    while ((interludeMatch = extractInterludeRegex.exec(storyContent)) !== null) {
        const typeName = (interludeMatch[1] || 'Daily').trim();
        const rawContent = interludeMatch[2].trim();
        const cleanContent = processNarration(rawContent).replace(/\*/g, '').trim(); 
        
        if (cleanContent) {
            const typeMap = { 'danger': 'Hiểm Nguy', 'romance': 'Tương Tư', 'mystery': 'Bí Ẩn', 'daily': 'Đời Thường', 'rumor': 'Tin Đồn / Mạng Xã Hội' };
            const typeKey = typeName.toLowerCase();
            const eventName = `Băng hình: ${typeMap[typeKey] || 'Chuyển cảnh'}`;
            dispatch({ 
                type: 'UPDATE_WORLD_EVENT', 
                payload: { event_name: eventName, status: 'Interlude', outcome: cleanContent } 
            });
        }
    }
    
    // ----------------------------------------------------------------------------

    // --- (ĐẠI PHẪU V14.5) THUẬT TOÁN NẮN XƯƠNG THÁC NƯỚC (WATERFALL NAMETAG ANCHORING) ---
    const normalizeNpcName = (aiProvidedName) => {
        if (!aiProvidedName) return "";
        const allNpcs = [...(currentKnowledgeBase.npcs || []), ...(currentKnowledgeBase.companions || [])];
        const rawTarget = aiProvidedName.trim();
        const targetLower = rawTarget.toLowerCase();
        const targetNoAccent = removeVietnameseAccents(targetLower); // Bóc dấu để so sánh

        // TẦNG 1: QUYỀN NĂNG TỪ ĐIỂN (Encyclopedia RAG)
        if (currentKnowledgeBase.encyclopedia && currentKnowledgeBase.encyclopedia.length > 0) {
            for (const entry of currentKnowledgeBase.encyclopedia) {
                if (!entry.keys) continue;
                const keysArray = entry.keys.split(',').map(k => k.trim());
                if (keysArray.some(k => removeVietnameseAccents(k.toLowerCase()) === targetNoAccent)) {
                    return keysArray[0];
                }
            }
        }

        // TẦNG 2: KHỚP CHÍNH XÁC 100% TRONG DATABASE GAME
        const exactMatch = allNpcs.find(n => removeVietnameseAccents(n.Name.toLowerCase()) === targetNoAccent);
        if (exactMatch) return exactMatch.Name;

        // TẦNG 3: MÁY CẠO RÁC (Pronoun Stripper) & KHỚP CHÉO (Fuzzy Match)
        // (FIX V17.3.3) Bổ sung hàng loạt nghề nghiệp hiện đại và sắp xếp theo độ dài để cạo chuẩn xác
        let prefixes = ['bác sĩ', 'bác sỹ', 'y tá', 'giáo sư', 'tiến sĩ', 'thạc sĩ', 'thầy giáo', 'cô giáo', 'hiệu trưởng', 'giám đốc', 'chủ tịch', 'tổng giám đốc', 'thư ký', 'trợ lý', 'ông', 'bà', 'chú', 'bác', 'anh', 'chị', 'cô', 'cậu', 'thằng', 'con', 'lão', 'tiểu', 'đại', 'quản gia', 'thầy', 'sếp', 'đội trưởng', 'cảnh sát'];
        prefixes.sort((a, b) => b.length - a.length);
        
        let suffixes = ['thiếu gia', 'đại ca', 'đại tỷ', 'tiểu thư', 'phu nhân', 'đại nhân', 'tiên sinh', 'công tử', 'sư huynh', 'sư tỷ', 'sư muội', 'sư đệ', 'trưởng lão', 'tiền bối', 'huynh', 'đệ', 'muội', 'tỷ', 'thúc', 'bá', 'tổng', 'sếp'];
        suffixes.sort((a, b) => b.length - a.length);
        
        const prefixRegex = new RegExp(`^(${prefixes.join('|')})\\s+`, 'i');
        const suffixRegex = new RegExp(`\\s+(${suffixes.join('|')})$`, 'i');

        let cleanedTarget = targetLower;
        let prevTarget;
        do {
            prevTarget = cleanedTarget;
            cleanedTarget = cleanedTarget.replace(prefixRegex, '').replace(suffixRegex, '').trim();
        } while (cleanedTarget !== prevTarget);

        if (!cleanedTarget) cleanedTarget = targetLower;
        const cleanedTargetNoAccent = removeVietnameseAccents(cleanedTarget);

        // Tìm tất cả NPC có khả năng khớp
        const potentialMatches = allNpcs.filter(n => {
            const dbNameNoAccent = removeVietnameseAccents(n.Name.toLowerCase());
            return dbNameNoAccent.includes(cleanedTargetNoAccent) || cleanedTargetNoAccent.includes(dbNameNoAccent);
        });

        if (potentialMatches.length > 0) {
            // (FIX CHÍ MẠNG V17.3.3) XỬ LÝ TRÙNG TÊN BẰNG NGỮ NGHĨA
            // VD: Cùng là "Thành" nhưng có "Ông Thành" (bố) và "Nguyễn Minh Thành" (Bác sĩ)
            if (potentialMatches.length > 1) {
                const strippedPrefixes = prefixes.filter(p => targetLower.includes(p));
                if (strippedPrefixes.length > 0) {
                    const semanticMatch = potentialMatches.find(n => {
                        const descNoAccent = removeVietnameseAccents((n.Description || '').toLowerCase());
                        return strippedPrefixes.some(p => descNoAccent.includes(removeVietnameseAccents(p)));
                    });
                    if (semanticMatch) return semanticMatch.Name;
                }
            }

            const inSceneMatch = potentialMatches.find(n => n.isInScene);
            if (inSceneMatch) return inSceneMatch.Name;
            
            return potentialMatches[0].Name;
        }

        // TẦNG 4 (FALLBACK): Nhân vật hoàn toàn mới
        return rawTarget; 
    };
    // --------------------------------------------------------

    // --- (ĐẠI PHẪU V14.6) THUẬT TOÁN NẮN XƯƠNG KỸ NĂNG (SKILL NORMALIZATION) ---
    const normalizeSkillName = (aiProvidedName) => {
        if (!aiProvidedName) return "";
        const currentSkills = currentKnowledgeBase.playerSkills || [];
        
        // Hàm làm sạch: Gọt bỏ các cụm "Kỹ năng", "Chiêu thức" ở đầu và các hậu tố "(Cấp 1)", "Sơ cấp" ở đuôi
        const cleanString = (str) => {
            let res = str;
            let prev;
            do {
                prev = res;
                res = res.replace(/(?:^\s*(?:Kỹ\s*năng|Chiêu\s*thức|Tuyệt\s*kỹ)\s+|\s*\(?\s*(?:Cấp|Level|Tier|Rank|Hạng|Bậc)\s*\d+\s*\)?|\s*[-:()]*\s*(?:Sơ\s*cấp|Trung\s*cấp|Cao\s*cấp|Đỉnh\s*phong|Viên\s*mãn|Đại\s*thành|Tiểu\s*thành)\s*\)?)/gi, '').trim();
            } while (res !== prev);
            return res;
        };

        const cleanTarget = cleanString(aiProvidedName).toLowerCase();

        // 1. Quét qua Từ Điển Bách Khoa trước tiên để chống đẻ chi nhánh
        if (currentKnowledgeBase.encyclopedia && currentKnowledgeBase.encyclopedia.length > 0) {
            for (const entry of currentKnowledgeBase.encyclopedia) {
                if (!entry.keys) continue;
                const keysArray = entry.keys.split(',').map(k => removeVietnameseAccents(cleanString(k.trim()).toLowerCase()));
                if (keysArray.includes(removeVietnameseAccents(cleanTarget))) {
                    return entry.keys.split(',')[0].trim(); // Trả về tên chuẩn
                }
            }
        }

        // 2. Dò tìm chính xác 100% trong Database (sau khi cạo rác)
         const exactMatch = currentSkills.find(s => {
             const dbNameClean = cleanString(s.Name || s.name || '').toLowerCase();
             return dbNameClean === cleanTarget;
         });
         if (exactMatch) return exactMatch.Name || exactMatch.name;

        // 3. Dò tìm bao hàm (Fuzzy Match) - Chỉ áp dụng nếu tên đủ dài để chống nhận diện nhầm
         if (cleanTarget.length > 3) {
             const fuzzyMatch = currentSkills.find(s => {
                 const dbNameClean = cleanString(s.Name || s.name || '').toLowerCase();
                 return dbNameClean.includes(cleanTarget) || cleanTarget.includes(dbNameClean);
             });
             if (fuzzyMatch) return fuzzyMatch.Name || fuzzyMatch.name;
         }

        // 4. Fallback: Nếu là kỹ năng mới toanh, trả về tên đã được cạo rác sạch sẽ
         return cleanString(aiProvidedName);
     };
    // --------------------------------------------------------

    let memoryTagFound = false;
    
    const findTagMatches = (text, tagName) => {
        const matches = [];
        // SỬA LỖI (V11.3.0): Regex tìm thẻ mở linh hoạt hơn, cho phép khoảng trắng (VD: [ MEMORY_ADD : ...)
        // SỬA LỖI (V15.3 - CHỐNG RÒ RỈ LỆNH): Ép Regex bao dung cả những lúc AI quên dấu hai chấm, dùng dấu bằng, hoặc khoảng cách.
        const safeTagName = tagName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const startTagRegex = new RegExp(`\\[\\s*${safeTagName}\\b(?:\\s*[:=]|\\s+)?`, 'gi');
        
        let regexMatch;
        while ((regexMatch = startTagRegex.exec(text)) !== null) {
            const startTag = regexMatch[0]; // Chuỗi thực tế tìm được (VD: "[Npc_Memory_Add:")
            const foundIndex = regexMatch.index;
            
            let currentIndex = foundIndex + startTag.length;
            let depth = 1;
            let inQuote = null;
            
            while (currentIndex < text.length && depth > 0) {
                const char = text[currentIndex];
                const prevChar = text[currentIndex - 1];
                
                if (inQuote) {
                    if (char === inQuote && prevChar !== '\\') {
                        inQuote = null;
                    }
                } else {
                    if (char === '"' || char === "'" || char === '`') {
                        inQuote = char;
                    } else if (char === '“') { 
                        inQuote = '”';
                    } else if (char === '[') {
                        depth++;
                    } else if (char === ']') {
                        depth--;
                    }
                }
                currentIndex++;
            }
            
            if (depth === 0) {
                const fullMatch = text.substring(foundIndex, currentIndex);
                const content = text.substring(foundIndex + startTag.length, currentIndex - 1);
                matches.push({ fullMatch, content });
                // (FIX) Ép vòng lặp Regex nhảy cóc qua đoạn đã đọc xong, tránh treo máy
                startTagRegex.lastIndex = currentIndex;
            } else {
                startTagRegex.lastIndex = foundIndex + 1;
            }
        }
        return matches;
    };

    const tagNames = [
        'MEMORY_ADD', 'WORLD_EVENT_UPDATE', 'NPC_MEMORY_ADD',
        'LORE_NPC', 'LORE_UPDATE_NPC', 'LORE_UPDATE_NPC_IDENTITY', 'LORE_ITEM', 'LORE_LOCATION',
        'TITLE_ACQUIRED', 'TITLE_UPDATED', 'COMPANION_JOINED', 'ITEM_AQUIRED', 'SKILL_LEARNED', 'SKILL_LEVEL_UP', 'RELATIONSHIP_SET', 'NPC_RELATIONSHIP_SET',
        'ITEM_CONSUMED', 'ITEM_UPDATED',
        'STATUS_APPLIED_SELF', 'STATUS_UPDATED_SELF', 'STATUS_CURED_SELF', 'STATUS_EXPIRED_SELF',
        'STATUS_APPLIED_NPC', 'STATUS_UPDATED_NPC', 'STATUS_CURED_NPC', 'STATUS_EXPIRED_NPC', 'NPC_STATUS_APPLIED', 'NPC_STATUS_CURED', 'NPC_STATUS_EXPIRED', 'NPC_STATUS_UPDATED',
        'STATUS_APPLIED', 'STATUS_ADD', 'STATUS_CURED', 'STATUS_EXPIRED', 'STATUS_UPDATED', // Bắt lỗi AI tự biên tự diễn viết thiếu _SELF
        'SKILL_FUSED', 'TIME_PASSES', 'TIME_ADVANCES', 'NPC_PLAN_UPDATE', 'NPC_CORE_MEMORY_ADD',
        'LORE_UPDATE', 'LORE_LOCATION_UPDATE', 'LORE_ITEM_UPDATE',
        'NPC_ENTERS_SCENE', 'NPC_LEAVES_SCENE', 'SCENE_CLEARED', 'REALM_ASCENSION', 'ENCYCLOPEDIA_ADD'
    ];

    // (FIX 2.2) Đăng ký thẻ Danh hiệu, và map tạm COMPANION_JOINED vào npcs để nắn dòng
    const categoryMap = {
        LORE_NPC: 'npcs', LORE_ITEM: 'items', LORE_LOCATION: 'locations', ITEM_AQUIRED: 'inventory', 
        SKILL_LEARNED: 'playerSkills', ITEM_CONSUMED: 'inventory', ITEM_UPDATED: 'inventory',
        STATUS_APPLIED_SELF: 'playerStatus', STATUS_APPLIED: 'playerStatus', STATUS_ADD: 'playerStatus',
        SKILL_FUSED: 'playerSkills',
        TITLE_ACQUIRED: 'titles',
        COMPANION_JOINED: 'npcs'
    };
    
    const matchesToReplace = [];

    for (const tagName of tagNames) {
        const matches = findTagMatches(storyContent, tagName);
        
        for (const match of matches) {
            matchesToReplace.push(match.fullMatch);
            
            try {
                if (tagName === 'MEMORY_ADD') {
                    memoryTagFound = true;
                    let memoryContent = match.content.trim();
                    if ((memoryContent.startsWith('"') && memoryContent.endsWith('"')) || 
                        (memoryContent.startsWith("'") && memoryContent.endsWith("'"))) {
                        memoryContent = memoryContent.substring(1, memoryContent.length - 1);
                    }
                    
                    // --- (FIX CHÍ MẠNG) SỬA LỖI MẤT KÝ ỨC ---
                    // Sửa biến currentWorldKnowledge không tồn tại thành currentKnowledgeBase.worldKnowledge
                    // Thêm fallback mảng rỗng [] để tuyệt đối không bao giờ crash lệnh .find() nữa
                    const safeWorldKnowledge = currentKnowledgeBase.worldKnowledge || [];
                    addMemory(processNarration(memoryContent.trim()), safeWorldKnowledge);
                    // ----------------------------------------
                    
                    continue;
                }

                const parsedData = parseKeyValueString(match.content);

                // (MỚI V11.1.0) Helper truy xuất dữ liệu an toàn (Case-Insensitive)
                // Giúp code chạy đúng kể cả khi AI viết npc="Miu" thay vì NPC="Miu"
                const p = (key) => getNcProp(parsedData, key);

                Object.keys(parsedData).forEach(key => {
                    if (typeof parsedData[key] === 'string') {
                        parsedData[key] = processNarration(parsedData[key]);
                    }
                });

                // (FIX XƯNG HÔ): Chuẩn hóa biến xưng hô mới về biến cũ để tương thích với các component UI hiện tại
                if (parsedData['PlayerCallsNPC']) parsedData['XungHoPlayer'] = parsedData['PlayerCallsNPC'];
                if (parsedData['NPCCallsPlayer']) parsedData['XungHoNPC'] = parsedData['NPCCallsPlayer'];

                if (tagName === 'LORE_UPDATE_NPC_IDENTITY') {
                    if (p('OldName')?.trim() && p('NewName')?.trim()) dispatch({ type: 'UPDATE_NPC_IDENTITY', payload: { ...parsedData, OldName: normalizeNpcName(p('OldName')) } });
                } else if (tagName === 'TITLE_UPDATED') {
                    const oldName = p('OldName') || p('Name');
                    if (oldName?.trim()) {
                        dispatch({ 
                            type: 'UPDATE_TITLE', 
                            payload: { 
                                OldName: oldName, 
                                NewName: p('NewName'), 
                                Scope: p('Scope') || p('Region'), 
                                Faction: p('Faction'), 
                                Tone: p('Tone'), 
                                Effect: p('Effect') || p('Description'), 
                                Description: p('Description') // (FIX) Hút đúng Description
                            } 
                        });
                    }
                } else if (tagName === 'STATUS_UPDATED_SELF' || tagName === 'STATUS_UPDATED') {
                    if (p('Name')) dispatch({ type: 'UPDATE_STATUS', payload: parsedData });
                } else if (tagName === 'STATUS_UPDATED_NPC') {
                    if (p('NPCName') && p('Name')) dispatch({ type: 'UPDATE_NPC_STATUS', payload: { npcName: normalizeNpcName(p('NPCName')), updateStatus: parsedData } });
                } else if (tagName.includes('STATUS_CURED_SELF') || tagName.includes('STATUS_EXPIRED_SELF') || tagName === 'STATUS_CURED' || tagName === 'STATUS_EXPIRED') {
                    const statusName = p('Name');
                    if (statusName && statusName.trim() !== '') {
                        dispatch({ type: 'REMOVE_STATUS_BY_NAME', payload: { Name: statusName } });
                    }
                } else if (tagName.includes('STATUS_APPLIED_NPC') || tagName === 'NPC_STATUS_APPLIED') {
                    const tNpc = p('NPCName') || p('NPC') || p('Name');
                    const sName = p('StatusName') || p('Name');
                    if (tNpc?.trim() && sName?.trim()) {
                        let npcStatus = { 
                            id: crypto.randomUUID(), 
                            ...parsedData, 
                            name: sName, 
                            description: p('Description') || p('description') || '',
                            effects: p('Effects') || p('effects') || '',
                            source: p('Source') || p('source') || '',
                            type: p('Type') || p('type') || 'neutral',
                            NPCName: undefined, NPC: undefined 
                        };
                        if (!npcStatus.duration) npcStatus.duration = p('Duration') || p('duration') || "1 day";
                        npcStatus.duration = formatDurationDisplay(npcStatus.duration, p('unit'));
                        dispatch({ type: 'UPDATE_NPC_STATUS', payload: { npcName: normalizeNpcName(tNpc), status: npcStatus } });
                    }
                } else if (tagName.includes('STATUS_CURED_NPC') || tagName.includes('STATUS_EXPIRED_NPC') || tagName === 'NPC_STATUS_CURED' || tagName === 'NPC_STATUS_EXPIRED') {
                    const tNpc = p('NPCName') || p('NPC') || p('Name');
                    const sName = p('StatusName') || p('Name');
                    if (tNpc?.trim() && sName?.trim()) {
                        dispatch({ type: 'UPDATE_NPC_STATUS', payload: { npcName: normalizeNpcName(tNpc), removeStatusName: sName } });
                    }
                } else if (tagName === 'RELATIONSHIP_SET') {
                    if (p('NPC')?.trim() && p('Emotion')?.trim() && p('Level')?.trim()) {
                        // Nắn tên NPC trước khi set quan hệ
                        const normalizedName = normalizeNpcName(p('NPC'));
                        dispatch({ type: 'SET_RELATIONSHIP', payload: { ...parsedData, NPC: normalizedName }, characterName: gameSettings.characterName });
                    }
                } else if (tagName === 'NPC_RELATIONSHIP_SET') {
                    // (FIX BƯỚC 1 MẠNG LƯỚI): Xử lý riêng thẻ tình cảm chéo
                    if (p('SubjectNPC')?.trim() && p('TargetNPC')?.trim() && p('Emotion')?.trim() && p('Level')?.trim()) {
                        const normSubject = normalizeNpcName(p('SubjectNPC'));
                        const normTarget = normalizeNpcName(p('TargetNPC'));
                        dispatch({ type: 'SET_NPC_RELATIONSHIP', payload: { ...parsedData, SubjectNPC: normSubject, TargetNPC: normTarget } });
                    }
                } else if (tagName === 'SKILL_LEVEL_UP') {
                    // (FIX V13.6 TỐI THƯỢNG) Bao dung cả tên Kỹ năng và tên Level do AI tự bịa
                    const skillName = p('Name') || p('skillName') || p('skill_name') || p('skill');
                    const newLevel = p('NewLevel') || p('Level') || p('new_level') || p('New_Level');
                    const newDesc = p('NewDescription') || p('Description');
                    if (skillName?.trim()) { // Bỏ yêu cầu bắt buộc phải có newLevel
                        // (FIX V14.6) Ép kỹ năng qua màng lọc nắn xương trước khi thăng cấp
                        const normalizedSkillName = normalizeSkillName(skillName);
                        // Nếu AI quên gửi NewLevel, truyền undefined để Reducer giữ nguyên cấp độ cũ 
                        dispatch({ type: 'LEVEL_UP_SKILL', payload: { ...parsedData, Name: normalizedSkillName, NewLevel: newLevel || undefined, NewDescription: newDesc } });
                    }
                } else if (tagName === 'WORLD_EVENT_UPDATE') {
                    if (p('event_name')) dispatch({ type: 'UPDATE_WORLD_EVENT', payload: parsedData });
                } else if (tagName === 'NPC_MEMORY_ADD') {
                    // (FIX V14.8): Mở rộng vòng tay bao dung, bắt hết mọi kiểu tự chế biến của AI (NPC, Name, name...)
                    const memoryNpcName = p('NPC') || p('Name') || p('name') || p('npcName');
                    if (memoryNpcName && p('Memory')) {
                        dispatch({ type: 'ADD_NPC_MEMORY', payload: { npcName: normalizeNpcName(memoryNpcName), memory: p('Memory') } });
                    }
                } else if (tagName === 'TIME_PASSES' || tagName === 'TIME_ADVANCES') {
                        dispatch({ type: 'ADVANCE_TIME', payload: parsedData });
                } else if (tagName === 'NPC_PLAN_UPDATE') {
                        if (p('NPC')) {
                            // (FIX V14.7): Bắt buộc nắn xương tên NPC trước khi cập nhật Kế hoạch
                            dispatch({ type: 'UPDATE_NPC_FIELD', payload: { name: normalizeNpcName(p('NPC')), field: 'Plan', value: p('NewPlan') } });
                        }
                } else if (tagName === 'NPC_CORE_MEMORY_ADD') {
                        if (p('NPC') && p('Memory')) {
                            // (FIX V14.7): Bắt buộc nắn xương tên NPC trước khi thêm Ký ức cốt lõi
                            dispatch({ type: 'UPDATE_NPC_FIELD', payload: { name: normalizeNpcName(p('NPC')), field: 'coreMemories', value: p('Memory') } });
                        }
                } else if (tagName === 'LORE_UPDATE' || tagName === 'LORE_LOCATION_UPDATE' || tagName === 'LORE_ITEM_UPDATE') {
                        if (!p('Type')) {
                            if (tagName === 'LORE_LOCATION_UPDATE') parsedData.Type = 'LOCATION';
                            if (tagName === 'LORE_ITEM_UPDATE') parsedData.Type = 'ITEM';
                        }
                        if (p('Type') && p('Name') && p('Field') && p('NewValue')) {
                            // (FIX V14.7): Nếu đang update NPC, BẮT BUỘC phải nắn xương tên trước khi gửi về Database
                            if (parsedData.Type.toUpperCase() === 'NPC') {
                                parsedData.Name = normalizeNpcName(parsedData.Name);
                            }
                            dispatch({ type: 'LORE_UPDATE', payload: parsedData });
                        }
                } else if (tagName === 'NPC_ENTERS_SCENE' || tagName === 'NPC_LEAVES_SCENE') {
                    // (FIX V13.5) Bao dung mọi kiểu chế tên biến của AI
                    const npcName = p('Name') || p('name') || p('npcName') || p('NPC');
                    if (npcName) {
                        // (FIX GIAI ĐOẠN 2) Nắn xương từng tên một nếu AI phẩy nhiều người
                        const normalizedNames = npcName.split(',').map(n => normalizeNpcName(n)).join(', ');
                        dispatch({ type: tagName, payload: { ...parsedData, Name: normalizedNames } });
                    }
                } else if (tagName === 'SCENE_CLEARED') {
                    dispatch({ type: 'SCENE_CLEARED' });
                } else if (tagName === 'REALM_ASCENSION') {
                    dispatch({ type: 'REALM_ASCENSION' });
                } else if (tagName === 'ENCYCLOPEDIA_ADD') {
                    if (p('Keyword') && p('Content')) {
                        dispatch({ type: 'AUTO_ADD_ENCYCLOPEDIA', payload: { Keyword: p('Keyword'), Content: p('Content') } });
                    }
                } else if (tagName === 'SKILL_FUSED') { 
                    if (p('Name') && p('Consumed')) {
                        const newSkill = {
                            id: crypto.randomUUID(), Name: p('Name'),
                            Description: p('Description') || '', level: p('Level') || 'N/A',
                            Type: p('Type') || 'Dung Hợp', Tier: p('Tier') || 'Specialized',
                            Tags: p('Tags') ? p('Tags').split(',').map(t => t.trim()) : [],
                        };
                        const consumedNames = p('Consumed').split(',').map(name => name.trim());
                        dispatch({ type: 'FUSE_SKILL', payload: { newSkill, consumedNames } });
                    }
                } else {
                    const categoryKey = categoryMap[tagName];
                    if (categoryKey) {
                        const primaryKey = p('Name') || p('name') || p('title');
                        if (primaryKey && primaryKey.trim() !== '') {
                            let itemWithId = { id: crypto.randomUUID(), ...parsedData }; 
                            
                            // --- BỘ NẮN XƯƠNG TOÀN NĂNG CHO MỌI LORE (SKILL, ITEM, LOCATION) ---
                            // Đảm bảo UI luôn đọc được dữ liệu dù AI viết hoa hay viết thường
                            itemWithId.Name = primaryKey;
                            itemWithId.name = primaryKey;
                            itemWithId.title = primaryKey;
                            itemWithId.Description = p('Description') || '';
                            itemWithId.description = itemWithId.Description;
                            if (p('Type')) itemWithId.Type = p('Type');
                            // ------------------------------------------------------------------

                            // Áp dụng chuẩn hóa tên cho danh mục NPCs (Kể cả gọi nhầm thẻ COMPANION_JOINED)
                            if (categoryKey === 'npcs') {
                                const standardizedName = normalizeNpcName(itemWithId.name);
                                itemWithId.name = standardizedName;
                                itemWithId.Name = standardizedName;
                            }

                            // (FIX 1.1) Nắn dòng: Nếu AI gọi COMPANION_JOINED, ép nó thành NPC có mặt trong cảnh
                            if (tagName === 'COMPANION_JOINED') {
                                itemWithId.isInScene = true;
                                dispatch({ type: 'ADD_OR_UPDATE_LORE', payload: { category: 'npcs', data: itemWithId } });
                            } else if (categoryKey === 'playerStatus') {
                                // (FIX CHÍ MẠNG) Chống thẻ STATUS_APPLIED bay nhầm vào Main nếu AI ghi NPC="Tên"
                                const checkNpc = p('NPC') || p('NPCName');
                                if (checkNpc) {
            let npcStatus = { 
                id: crypto.randomUUID(), 
                ...itemWithId, 
                name: itemWithId.Name || itemWithId.name, 
                description: p('Description') || p('description') || '',
                effects: p('Effects') || p('effects') || '',
                source: p('Source') || p('source') || '',
                type: p('Type') || p('type') || 'neutral',
                NPCName: undefined, NPC: undefined 
            };
            if (!npcStatus.duration) npcStatus.duration = p('Duration') || p('duration') || "1 day";
                                    npcStatus.duration = formatDurationDisplay(npcStatus.duration, p('unit'));
                                    dispatch({ type: 'UPDATE_NPC_STATUS', payload: { npcName: normalizeNpcName(checkNpc), status: npcStatus } });
                                } else {
                                    if (!itemWithId.duration) itemWithId.duration = "1 day"; 
                                    itemWithId.duration = formatDurationDisplay(itemWithId.duration, p('unit'));
                                    dispatch({ type: 'ADD_STATUS', payload: itemWithId });
                                }
                            } else if (categoryKey === 'titles') {
                                // --- (MỚI 2.2) GIAO THỨC CHUẨN HÓA DỮ LIỆU DANH HIỆU ---
                                itemWithId.Scope = p('Scope') || p('Region') || 'Chung';
                                itemWithId.Faction = p('Faction') || 'Tất cả';
                                itemWithId.Tone = p('Tone') || 'Trung lập';
                                itemWithId.Effect = p('Effect') || p('Description') || 'Chưa có tác dụng cụ thể.';
                                dispatch({ type: 'ADD_OR_UPDATE_LORE', payload: { category: categoryKey, data: itemWithId } });
                            } else if (categoryKey === 'playerSkills') {
                                // (FIX V14.6) Nắn tên kỹ năng để tránh bị clone rác
                                const normalizedSkillName = normalizeSkillName(itemWithId.name);
                                itemWithId.Name = normalizedSkillName;
                                itemWithId.name = normalizedSkillName;
                                itemWithId.title = normalizedSkillName;
                                
                                itemWithId.level = p('Level') || 'Sơ Cấp';
                                itemWithId.Tier = p('Tier') || 'Primary';
                                itemWithId.Tags = p('Tags') ? p('Tags').split(',').map(t => t.trim().toLowerCase()) : [];
                                
                                // Nếu AI dùng SKILL_LEARNED nhưng kỹ năng đã tồn tại -> Bẻ lái thành LEVEL_UP_SKILL
                                const existingSkill = (currentKnowledgeBase.playerSkills || []).find(s => s.Name === normalizedSkillName);
                                if (existingSkill) {
                                    dispatch({ type: 'LEVEL_UP_SKILL', payload: { Name: normalizedSkillName, NewLevel: itemWithId.level, NewDescription: itemWithId.Description } });
                                } else {
                                    dispatch({ type: 'ADD_OR_UPDATE_LORE', payload: { category: categoryKey, data: itemWithId } });
                                }
                            } else if (tagName === 'ITEM_CONSUMED') {
                                dispatch({ type: 'CONSUME_ITEM', payload: itemWithId });
                            } else if (tagName === 'ITEM_UPDATED') {
                                if (p('Uses') !== undefined) itemWithId.Uses = p('Uses');
                                dispatch({ type: 'UPDATE_ITEM', payload: itemWithId });
                            } else if (categoryKey === 'inventory') {
                                if (p('Uses') !== undefined) itemWithId.Uses = p('Uses');
                                if (p('Equippable') !== undefined) itemWithId.Equippable = p('Equippable');
                                if (p('Consumable') !== undefined) itemWithId.Consumable = p('Consumable');
                                if (p('Usable') !== undefined) itemWithId.Usable = p('Usable');
                                dispatch({ type: 'ADD_OR_UPDATE_LORE', payload: { category: categoryKey, data: itemWithId } });
                            } else if (categoryKey === 'npcs' && itemWithId.Plan && typeof itemWithId.Plan === 'string') {
                                itemWithId.Plan = itemWithId.Plan.split(';')
                                    .map(text => text.trim()).filter(text => text.length > 0)
                                    .map(text => ({ text: text, completed: false }));
                                dispatch({ type: 'ADD_OR_UPDATE_LORE', payload: { category: categoryKey, data: itemWithId } });
                            } else {
                                dispatch({ type: 'ADD_OR_UPDATE_LORE', payload: { category: categoryKey, data: itemWithId } });
                            }
                        }
                    }
                }
            } catch (e) { console.error(`Error parsing ${tagName}:`, match.content, e); }
        }
    }
    
    let story = storyContent;
    matchesToReplace.forEach(matchStr => {
        story = story.replace(matchStr, "");
    });

    story = story.replace(/\|\|/g, '').trim();

    let parsedChoices = []; 
    
    // --- (MỚI) GIAI ĐOẠN 1: GIAO THỨC "CỘT MỐC VÀNG" ---
    const delimiterRegex = /\n\s*--- LỰA CHỌN ---\s*\n/i;
    const delimiterMatch = delimiterRegex.exec(story);

    if (delimiterMatch) {
        // Cắt chuẩn xác 100% nhờ Cột mốc vàng
        const choiceStartIndex = delimiterMatch.index;
        const storyPart = story.substring(0, choiceStartIndex).trim();
        let choicePart = story.substring(choiceStartIndex + delimiterMatch[0].length).trim();

        story = storyPart;

        const choiceLines = choicePart.split('\n').filter(line => line.trim() !== '');
        const groupedChoices = [];
        let currentChoice = null;
        
        // (FIX LỖI CHÉM TÊN NHÂN VẬT) Lắp mắt thần cho Máy chém:
        // CHỈ chém những ngoặc vuông chứa chữ IN HOA TỪ 2 KÝ TỰ TRỞ LÊN và dấu gạch dưới (VD: [SKILL_LEVEL_UP...])
        // Tha mạng cho các tên thông thường (VD: [Dịch Huy], [Thư])
        const tagRemovalRegex = /(?:\*+)?\[\s*[A-Z_]{2,}[^\]]*\](?:\*+)?/g;

        choiceLines.forEach(line => {
            const trimmedLine = line.trim();
            if (trimmedLine.match(/^\d+\.\s/)) {
                if (currentChoice) groupedChoices.push(currentChoice);
                currentChoice = trimmedLine.replace(/^\d+\.\s*/, '').replace(tagRemovalRegex, '').trim();
            } else if (currentChoice) {
                currentChoice += ` ${trimmedLine.replace(tagRemovalRegex, '').trim()}`;
            }
        });

        if (currentChoice) groupedChoices.push(currentChoice);
        parsedChoices = groupedChoices.map(c => c.replace(tagRemovalRegex, '').replace(/\s\s+/g, ' ').trim());

    } else {
        // FALLBACK: Đề phòng AI lú lẫn quên ghi --- LỰA CHỌN ---
        // Thay vì lấy số "1." đầu tiên, ta quét tìm số "1." CUỐI CÙNG làm mốc để tránh cắt trúng kế hoạch nhân vật
        const choiceBlockRegex = /\n\s*1\.\s/g;
        let match;
        let lastMatch = null;

        while ((match = choiceBlockRegex.exec(story)) !== null) {
            lastMatch = match;
        }

        if (lastMatch) {
            const choiceStartIndex = lastMatch.index;
            const storyPart = story.substring(0, choiceStartIndex).trim();
            let choicePart = story.substring(choiceStartIndex).trim();

            story = storyPart;

            const headerRegexChoice = /^\s*#{3,4}\s*Phần\s*\d+.*?\n?/gm;
            choicePart = choicePart.replace(headerRegexChoice, '');

            const choiceLines = choicePart.split('\n').filter(line => line.trim() !== '');
            const groupedChoices = [];
            let currentChoice = null;
            
            // (FIX LỖI CHÉM TÊN NHÂN VẬT - FALLBACK)
            const tagRemovalRegex = /(?:\*+)?\[\s*[A-Z_]{2,}[^\]]*\](?:\*+)?/g; 

            choiceLines.forEach(line => {
                const trimmedLine = line.trim();
                if (trimmedLine.match(/^\d+\.\s/)) {
                    if (currentChoice) groupedChoices.push(currentChoice);
                    currentChoice = trimmedLine.replace(/^\d+\.\s*/, '').replace(tagRemovalRegex, '').trim();
                } else if (currentChoice) {
                    currentChoice += ` ${trimmedLine.replace(tagRemovalRegex, '').trim()}`;
                }
            });

            if (currentChoice) groupedChoices.push(currentChoice);
            parsedChoices = groupedChoices.map(c => c.replace(tagRemovalRegex, '').replace(/\s\s+/g, ' ').trim());
        }
    }
    // ---------------------------------------------------
    
    const finalStory = processNarration(story);
    const processedChoices = parsedChoices.map(c => processNarration(c.trim()));
    const finalChoices = processedChoices.map(choice => 
        choice.replace(/\(\*Tags:.*?\*\)/gi, '')
              .replace(/\(Tags:\s*.*?\)/gi, '')
              .replace(/Tags='.*?'/gi, '')
              .replace(/\(Tối đa \d+-\d+ dòng\)/gi, '')
              .replace(/\s\s+/g, ' ')
              .trim()
    );

    return { story: finalStory, choices: finalChoices };
  // SỬA LỖI (V11.8.1): Xóa bỏ gameSettings.nsfwStyle (biến không tồn tại) khỏi dependency array để tránh rò rỉ/cảnh báo
  }, [addMemory, gameSettings.allowNsfw, gameSettings.characterName, fetchGenericGeminiText]); 

  // --- (MỚI GIAI ĐOẠN 3) BACKGROUND TASK: GỘP CHƯƠNG THÀNH QUYỂN ---
  const triggerVolumeSummary = async (chaptersToSummarize, currentApiMode, currentApiKeys) => {
      console.log("Bắt đầu gộp 5 chương thành 1 Đại Sự Kiện (Quyển)...");
      const summarizationPrompt = `Dưới đây là tóm tắt của 5 chương truyện vừa qua trong một game nhập vai:\n${chaptersToSummarize.map(c => `- ${c.content}`).join('\n')}\n\nNhiệm vụ: Gộp tất cả lại thành MỘT tóm tắt ĐẠI SỰ KIỆN (Quyển/Arc) duy nhất. Viết 1 đoạn văn khoảng 3-4 câu, bao quát toàn bộ tiến trình, mục tiêu đã đạt được hoặc biến cố lớn. Viết bằng tiếng Việt. Bắt đầu bằng "Đại Sự Kiện:".`;

      const effectiveApiKey = currentApiMode === 'defaultGemini' ? "" : (currentApiKeys.length > 0 ? currentApiKeys[0] : "");
      const payload = { contents: [{ role: "user", parts: [{ text: summarizationPrompt }] }] };
      
      let apiUrl;
      if (proxySettings.enabled && proxySettings.url && proxySettings.password) {
          apiUrl = `${proxySettings.url.replace(/\/$/, '')}/v1beta/models/${selectedModel}:generateContent?key=${proxySettings.password}`;
      } else {
          apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${effectiveApiKey}`;
      }

      try {
          const response = await fetchWithTimeout(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }, 20000);
          if (!response.ok) throw new Error("API Failed");
          const result = await response.json();
          if (result.candidates && result.candidates[0]?.content?.parts[0]?.text) {
              const summaryText = result.candidates[0].content.parts[0].text;
              const newVolume = {
                  id: crypto.randomUUID(),
                  content: summaryText.replace(/\*/g, ''), // Xóa markdown in đậm
                  turnNumber: chaptersToSummarize[chaptersToSummarize.length - 1].turnNumber,
                  type: 'volume'
              };

              setLongTermMemories(prev => {
                  // Xóa 5 chương cũ, thay bằng 1 Quyển mới
                  const chapterIdsToRemove = chaptersToSummarize.map(c => c.id);
                  const filtered = prev.filter(m => !chapterIdsToRemove.includes(m.id));
                  return [...filtered, newVolume];
              });
              console.log("Đã tạo Đại Sự Kiện mới:", newVolume);
          }
      } catch (e) {
          console.error("Lỗi gộp Quyển:", e);
      }
  };

  const summarizeRecentEvents = async (currentChatHistory, currentTurnNumber, currentApiMode, currentApiKeys) => {
    // 10 lượt = 20 tin nhắn (1 user + 1 model mỗi lượt)
    const recentHistory = currentChatHistory.slice(-20); 
    if (recentHistory.length < 10) return;

    console.log("Bắt đầu tóm tắt chương ngầm...");

    // Moi từ điển ra để AI không tóm tắt sai tên
    const encContext = knowledgeBase.encyclopedia?.map(e => e.keys).join(' | ') || '';
 
    const summarizationPrompt = `Dưới đây là một đoạn hội thoại giữa người chơi (user) và quản trò AI (model). Dựa vào đó, hãy tóm tắt các diễn biến chính, các quyết định quan trọng và những thay đổi lớn về nhân vật/thế giới thành 2-3 gạch đầu dòng ngắn gọn bằng tiếng Việt. Bắt đầu bằng "Trong chương vừa qua:".
     
    LƯU Ý ĐẶC BIỆT: Bối cảnh thế giới hiện tại là [${gameSettings.theme} - ${gameSettings.setting}]. KHI TÓM TẮT, TUYỆT ĐỐI PHẢI BẢO TOÀN LOGIC NÀY (Ví dụ: Nếu là đô thị đời thực, tuyệt đối không được thêm các từ khóa ma thuật, tu tiên hay Hệ thống vào tóm tắt).
    Tên chuẩn của các khái niệm trong thế giới này là: [${encContext}]. Hãy dùng đúng tên chuẩn khi tóm tắt!
    
    --- ĐOẠN HỘI THOẠI ---
    ${recentHistory.map(item => `${item.role}: ${item.parts[0].text}`).join('\n')}
    --- HẾT ---
    
    TÓM TẮT CỦA BẠN:`;

    const effectiveApiKey = currentApiMode === 'defaultGemini' ? "" : (currentApiKeys.length > 0 ? currentApiKeys[0] : "");
    const payload = { contents: [{ role: "user", parts: [{ text: summarizationPrompt }] }] };
    
    let apiUrl;
    if (proxySettings.enabled && proxySettings.url && proxySettings.password) {
        apiUrl = `${proxySettings.url.replace(/\/$/, '')}/v1beta/models/${selectedModel}:generateContent?key=${proxySettings.password}`;
    } else {
        apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${effectiveApiKey}`;
    }

    try {
        const response = await fetchWithTimeout(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }, 20000);
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Summarization API failed with status ${response.status}: ${errorText}`);
        }
        
        const result = await response.json();

        if (result.candidates && result.candidates[0]?.content?.parts[0]?.text) {
            const summaryText = result.candidates[0].content.parts[0].text;
            const newSummary = {
                id: crypto.randomUUID(),
                content: summaryText.replace(/\*/g, ''),
                turnNumber: currentTurnNumber,
                type: 'chapter' // Đánh dấu đây là cấp độ Chương
            };
            
            setLongTermMemories(prev => {
                const updated = [...prev, newSummary];
                // Kiểm tra xem đã đủ 5 Chương chưa, nếu đủ thì nổ trigger gộp Quyển
                const chapters = updated.filter(m => m.type === 'chapter' || !m.type);
                if (chapters.length >= 5) {
                    triggerVolumeSummary(chapters.slice(0, 5), currentApiMode, currentApiKeys);
                }
                return updated;
            });
            console.log("Đã tạo Chương mới:", newSummary);
        }
    } catch (error) {
        console.error("Lỗi khi tóm tắt cốt truyện (sẽ bỏ qua):", error);
    }
  };
  // -------------------------------------------------------------

  // (FIX TỐI ƯU GIAI ĐOẠN 4) Đổi tham số nhận vào thành actionText thay vì nguyên cục prompt khổng lồ
  const callGeminiAPI = useCallback(async (actionText, isInitialCall = false, overrideKnowledgeBase = null) => {
    if (apiMode === 'userKey' && apiKeys.length === 0) {
        setModalMessage({ show: true, title: 'Lỗi API Key', content: 'Vui lòng vào Thiết Lập API.', type: 'error' });
        setIsLoading(false);
        isProcessingRef.current = false; // Mở khóa nếu lỗi
        setShowApiModal(true);
        return;
    }
    
    // Khóa Giao diện
    setIsLoading(true);

    try {
        // 1. TẠO LỊCH SỬ SIÊU NHẸ ĐỂ LƯU DATABASE (Chống tràn file save)
        const updatedChatHistory = [...chatHistoryForGemini];
        if (!isInitialCall) {
             // Chỉ lưu hành động thực tế của người chơi vào lịch sử để tiết kiệm token
             updatedChatHistory.push({ role: "user", parts: [{ text: `HÀNH ĐỘNG BẮT BUỘC PHẢI THỰC THI: "${actionText}"` }] });
        } else {
             updatedChatHistory.push({ role: "user", parts: [{ text: "--- BẮT ĐẦU CÂU CHUYỆN ---" }] });
        }

        const prompt = constructPrompt(actionText, isInitialCall, overrideKnowledgeBase);
        
        // --- (MỚI) GIAI ĐOẠN 1: PHẪU THUẬT THÙY TRÁN (NỚI LỎNG BỘ NHỚ CHỐNG MẤT BỐI CẢNH) ---
        // Nâng từ 4 (2 lượt) lên 10 (5 lượt gần nhất) để AI giữ được mạch cảm xúc và bối cảnh dài hơi hơn.
        // Gemini 2.5 Flash có context khổng lồ nên mức 10 là cực kỳ an toàn và thông minh.
        const MAX_API_HISTORY = 10; 
        const apiChatHistory = chatHistoryForGemini.slice(-MAX_API_HISTORY);
        
        const payload = {
            systemInstruction: { parts: [{ text: SYSTEM_RULES }] },
            // Chỉ gửi lịch sử đã cắt gọt + khối Prompt khổng lồ của lượt hiện tại
            contents: [...apiChatHistory, { role: "user", parts: [{ text: prompt }] }],
            safetySettings: gameSettings.allowNsfw ? [
                { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
                { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
                { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
                { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" }
            ] : [
                { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
                { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
                { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
                { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" }
            ]
        };

        let response;
        let fallbackTriggered = false;
        let keysToTry = apiMode === 'userKey' ? [...apiKeys] : ['DEFAULT'];

        for (let i = 0; i < keysToTry.length; i++) {
            const keyToUse = keysToTry[i] === 'DEFAULT' ? "" : keysToTry[i];
            
            let apiUrl;
            if (proxySettings.enabled && proxySettings.url && proxySettings.password) {
                apiUrl = `${proxySettings.url.replace(/\/$/, '')}/v1beta/models/${selectedModel}:generateContent?key=${proxySettings.password}`;
            } else {
                apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${keyToUse}`;
            }
            
            try {
                // (FIX CHÍ MẠNG) Sử dụng fetchWithTimeout để chống kẹt mạng (15 giây)
                response = await fetchWithTimeout(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }, 30000);
                
                // Xử lý Xoay Vòng Key nếu gặp lỗi Rate Limit (429) ở chế độ Key Cá Nhân
                if (!response.ok && response.status === 429 && apiMode === 'userKey' && keysToTry.length > 1) {
                    console.warn(`Key ${keyToUse.substring(0,6)}... bị Rate Limit (429). Đang xoay vòng sang key tiếp theo...`);
                    // Cập nhật state apiKeys: Đẩy key bị lỗi xuống cuối mảng
                    setApiKeys(prev => {
                        if (prev.length <= 1) return prev;
                        const newArr = [...prev];
                        const badKey = newArr.splice(newArr.indexOf(keyToUse), 1)[0];
                        if (badKey) newArr.push(badKey);
                        return newArr;
                    });
                    continue; // Thử tiếp key kế tiếp trong vòng lặp
                }

                // (MỚI V11.7.0) Cơ chế Fallback tự động cho các truy vấn phụ (Gợi ý, tạo tên...)
                if (!response.ok && apiMode === 'defaultGemini' && apiKeys.length > 0) {
                    console.warn("Default API Key failed. Auto-falling back to Private Key...");
                    fallbackTriggered = true;
                    let fallbackUrl;
                    if (proxySettings.enabled && proxySettings.url && proxySettings.password) {
                        fallbackUrl = `${proxySettings.url.replace(/\/$/, '')}/v1beta/models/${selectedModel}:generateContent?key=${proxySettings.password}`;
                    } else {
                        fallbackUrl = `https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${apiKeys[0]}`;
                    }
                    // (FIX CHÍ MẠNG) Fallback cũng phải chống treo mạng
                    response = await fetchWithTimeout(fallbackUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }, 30000);
                }
                
                break; // Nếu request thành công, hoặc gặp lỗi khác không phải 429 -> Kết thúc vòng lặp
            } catch (error) {
                console.error("AI Helper Fetch Error:", error);
                if (i === keysToTry.length - 1) throw error; // Đã thử hết key mà vẫn lỗi mạng
            }
        }

        if (!response || !response.ok) {
            const errorText = response ? await response.text() : "Network or timeout error";
            throw new Error(`API failed: ${response ? response.status : 'Unknown'} - ${errorText}`);
        }

        const result = await response.json();

        if (result.candidates && result.candidates[0]?.content?.parts[0]?.text) {
            const rawText = result.candidates[0].content.parts[0].text;
            
            // Xử lý lỗi AI ném cả Markdown json
            let correctedText = rawText.replace(/```json/gi, '').replace(/```/g, '');

            // ĐÃ SỬA LỖI TRUYỀN PARAMETER: Truyền nguyên knowledgeBase thay vì chỉ worldKnowledge
            const { story, choices: newChoices } = await parseGeminiResponseAndUpdateState(
                correctedText, 
                knowledgeBase, 
                dispatchKnowledge 
            );
            
            setCurrentStory(story);
            setChoices(newChoices);
            
            const newStoryEntry = { type: 'story', content: story, id: crypto.randomUUID() };
            const nextStoryLength = storyHistory.length + 1; // Tính trước chiều dài để nổ trigger
            setStoryHistory(prev => [...prev, newStoryEntry]);

            // Báo cho người dùng biết nếu Fallback đã được kích hoạt
            if (fallbackTriggered) {
                setStoryHistory(prev => [...prev, { type: 'system', content: '📡 Hệ thống: Mạng lưới AI mặc định gặp sự cố. Đã tự động kích hoạt API Key dự phòng của ngươi để tiếp tục...', id: crypto.randomUUID() }]);
            }

            const finalChatHistory = [...updatedChatHistory, { role: "model", parts: [{ text: rawText }] }];
            setChatHistoryForGemini(finalChatHistory);

            // --- (MỚI GIAI ĐOẠN 3) NỔ TRIGGER TÓM TẮT MỖI 10 LƯỢT ---
            if (nextStoryLength > 0 && nextStoryLength % 10 === 0) {
                // Chạy ngầm hoàn toàn, không có await chặn UI
                summarizeRecentEvents(finalChatHistory, nextStoryLength, apiMode, apiKeys);
            }
            // --------------------------------------------------------
            
        } else if (result.promptFeedback && result.promptFeedback.blockReason) {
            throw new Error(`Nội dung đã bị chặn bởi bộ lọc an toàn của AI. Lý do: ${result.promptFeedback.blockReason}. Hãy thử một hành động khác.`);
        } else {
            throw new Error("Phản hồi từ AI không hợp lệ hoặc không chứa nội dung.");
        }
    } catch (error) {
        console.error('Error in callGeminiAPI:', error);
        const errorMessage = error.message || "Đã xảy ra lỗi không xác định.";
        setStoryHistory(prev => [...prev, { type: 'system', content: errorMessage, id: crypto.randomUUID() }]);
        setModalMessage({ show: true, title: 'Lỗi', content: errorMessage, type: 'error' });
    } finally {
        setIsLoading(false);
        isProcessingRef.current = false; // MỞ KHÓA CƠ HỌC KHI MỌI THỨ XONG XUÔI
        // Đã gỡ bỏ đoạn gọi summarizeRecentEvents() ở đây vì chuyển lên khối try
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKeys, apiMode, chatHistoryForGemini, knowledgeBase, parseGeminiResponseAndUpdateState, dispatchKnowledge, gameSettings, selectedModel]); 


    // *** NEW FUNCTION: generatePrioritizedKnowledgeContext ***
const generatePrioritizedKnowledgeContext = (knowledge, gameSettings, memories, textToScan) => {
    const contextParts = [];
    const joinOrNone = (arr, fn, header) => {
        if (arr && arr.length > 0) {
            contextParts.push(header);
            contextParts.push(arr.map(fn).join('\n'));
        }
    };

    const textToScanLower = (textToScan || '').toLowerCase();

    const npcsInScene = knowledge.npcs.filter(npc => npc.isInScene === true);
    
    // --- (ĐẠI PHẪU V14.9) RADAR QUÉT TÊN NGẦM CHỐNG MẤT TRÍ NHỚ ---
    // Lôi những NPC đang bị Off-screen nhưng vừa được người chơi/cốt truyện nhắc tên ra ánh sáng!
    const mentionedOffScreenNpcs = knowledge.npcs.filter(npc => {
        if (npc.isInScene) return false; // Đã xử lý ở trên
        const nameLower = npc.Name.toLowerCase();
        const nameParts = nameLower.split(' ');
        const lastName = nameParts[nameParts.length - 1];
        // Bắt tên ghép 2 chữ cuối (VD: Hoàng Minh, Ngọc Khuê)
        const lastTwoWords = nameParts.length > 1 ? nameParts.slice(-2).join(' ') : nameLower;

        // Nếu chuỗi hội thoại gần nhất có nhắc tên họ -> Bắt buộc lôi ký ức ra!
        return textToScanLower.includes(nameLower) || 
               (lastTwoWords.length > 3 && textToScanLower.includes(lastTwoWords)) ||
               (lastName.length > 2 && textToScanLower.includes(lastName));
    });

    const allRelevantChars = [...npcsInScene, ...mentionedOffScreenNpcs];
    const relevantCharNames = allRelevantChars.map(c => c.Name);

    joinOrNone(knowledge.playerStatus, item => `- ${item.name} (${item.type}): ${item.description}`, '--- Trạng Thái Hiện Tại ---');
    joinOrNone(knowledge.locations, loc => `- ${loc.Name}: ${loc.Description}`, '--- Địa Điểm Đã Biết ---');
    joinOrNone(knowledge.items, item => `- ${item.Name}: ${item.Description}`, '--- Vật Phẩm & Lore Thế Giới ---');

    // BƠM DANH HIỆU VÀO PROMPT ĐỂ AI NHÌN THẤY VÀ PHẢN ỨNG
    joinOrNone(knowledge.titles, title => `- [${title.Scope || 'Chung'}] ${title.Name} (Phe: ${title.Faction || 'Tất cả'}): ${title.Effect || title.Description}`, '--- Danh Hiệu & Uy Danh Hiện Tại ---');

    joinOrNone(knowledge.playerSkills, skill => {
        const typeText = skill.Type ? ` (Loại: ${skill.Type})` : '';
        const tagsText = skill.Tags?.length > 0 ? ` (Thẻ: ${skill.Tags.join(', ')})` : '';
        const descText = skill.Description ? `: ${skill.Description}` : '';
        return `- ${skill.Name}${typeText}${tagsText}${descText}`;
    }, '--- Kỹ Năng Của Người Chơi ---');

    joinOrNone(allRelevantChars, char => {
        const isOffScreen = !char.isInScene ? " [ĐANG VẮNG MẶT / VỪA ĐƯỢC NHẮC TỚI]" : "";
        const statusText = char.statuses?.length > 0 ? ` Trạng thái: ${char.statuses.map(s => s.name).join(', ')}.` : '';
        const goalText = char.Goal ? ` (Mục tiêu: ${char.Goal})` : '';
        const boundariesText = char.Boundaries ? ` (Giới hạn/Đạo đức: ${char.Boundaries} -> CHÚ Ý: ĐÂY LÀ QUYỀN PHỦ QUYẾT TỐI CAO)` : '';
        const planText = char.Plan && Array.isArray(char.Plan) ? 
        ` (Kế hoạch: ${char.Plan.map(p => `${p.text} (${p.completed ? 'Đã hoàn thành' : 'Chưa hoàn thành'})`).join('; ')})` : 
        '';
        const beliefsText = char.Beliefs ? ` (Niềm tin: ${char.Beliefs})` : '';

        let memoryText = '';
        if (char.recentMemories && char.recentMemories.length > 0) {
            // (FIX V14.10) Kéo dài số lượng ký ức load lên 5 để AI nhớ dai hơn các tình tiết cũ
            memoryText = ` Ký ức gần đây: ${char.recentMemories.slice(0, 5).map(m => m.content).join('; ')}.`;
        }
        
        let coreMemoryText = '';
        if (char.coreMemories && char.coreMemories.length > 0) {
            coreMemoryText = ` Ký Ức Cốt Lõi (Không bao giờ quên): ${char.coreMemories.join('; ')}.`;
        }
        
        let xungHoText = '';
        if (char.XungHoPlayer || char.XungHoNPC) {
            const playerCalls = char.XungHoPlayer ? `Người chơi gọi họ là '${char.XungHoPlayer}'.` : '';
            const npcCalls = char.XungHoNPC ? ` Họ gọi người chơi là '${char.XungHoNPC}'.` : '';
            xungHoText = ` (Ghi chú xưng hô: ${playerCalls}${npcCalls})`;
        }

        // NEO DANH XƯNG (NAMETAG ANCHORING): Ép AI chú ý vào Tên chuẩn
        return `- Tên chuẩn: "${char.Name}"${isOffScreen}\n  * Tính cách (BẮT BUỘC DIỄN ĐÚNG): ${char.Personality || 'Chưa rõ'}\n  * Mô tả: ${char.Description || 'Chưa rõ'}${goalText ? '\n  * Mục tiêu: ' + goalText.trim() : ''}${planText ? '\n  * Kế hoạch: ' + planText.trim() : ''}${beliefsText ? '\n  * Niềm tin: ' + beliefsText.trim() : ''}${statusText ? '\n  * ' + statusText.trim() : ''}${memoryText ? '\n  * ' + memoryText.trim() : ''}${coreMemoryText ? '\n  * ' + coreMemoryText.trim() : ''}${xungHoText}`;
    }, '--- Nhân Vật Liên Quan Trong Lượt Này ---');
    
    const relationshipsRelevant = Object.entries(knowledge.relationships || {})
        .filter(([npcName]) => relevantCharNames.includes(npcName));
    if (relationshipsRelevant.length > 0) {
        contextParts.push('--- Mối Quan Hệ Liên Quan ---');
        relationshipsRelevant.forEach(([npcName, emotions]) => {
            const emotionStrings = emotions.map(e => `${e.emotion}: ${e.level}`).join(', ');
            contextParts.push(`- ${npcName}: ${emotionStrings}`);
        });
    }

    // --- (MỚI GIAI ĐOẠN 2) SỔ THÙ VẶT - THEO DÕI KẺ THÙ / NGƯỜI YÊU NGẦM ---
    const strongKeywords = ['cực', 'vô cùng', 'thù', 'đậm', 'tuyệt đối', 'chết', 'ghét', 'yêu', 'cuồng', 'say đắm', 'tri kỷ', 'sinh tử'];
    const offScreenImportantRels = Object.entries(knowledge.relationships || {})
        .filter(([npcName]) => !relevantCharNames.includes(npcName)) // Những người KHÔNG liên quan
        .map(([npcName, emotions]) => {
            const strongEmotions = emotions.filter(e => 
                strongKeywords.some(k => (e.level && e.level.toLowerCase().includes(k)) || (e.emotion && e.emotion.toLowerCase().includes(k)))
            );
            if (strongEmotions.length > 0) {
                return `- ${npcName} (Đang vắng mặt): ${strongEmotions.map(e => `${e.emotion} (${e.level})`).join(', ')}`;
            }
            return null;
        })
        .filter(Boolean);

    if (offScreenImportantRels.length > 0) {
        contextParts.push('--- Sổ Thù Vặt (Tình cảm mãnh liệt từ NPC vắng mặt) ---');
        contextParts.push(offScreenImportantRels.join('\n'));
    }

    // (MỚI - BƯỚC 1 MẠNG LƯỚI): Bơm Mạng lưới quan hệ chéo vào Prompt để AI nội suy thái độ
    if (knowledge.npcRelationships && Object.keys(knowledge.npcRelationships).length > 0) {
        const interNpcLines = [];
        Object.entries(knowledge.npcRelationships).forEach(([subject, targets]) => {
            // Chỉ nạp vào prompt nếu 1 trong 2 người đang liên quan đến cốt truyện lượt này
            if (relevantCharNames.includes(subject) || Object.keys(targets).some(t => relevantCharNames.includes(t))) {
                Object.entries(targets).forEach(([target, emotions]) => {
                    const emoString = emotions.map(e => `${e.emotion} (${e.level})`).join(', ');
                    interNpcLines.push(`- ${subject} đối với ${target}: ${emoString}`);
                });
            }
        });
        if (interNpcLines.length > 0) {
            contextParts.push('--- Mạng Lưới Quan Hệ Giữa Các NPC ---');
            contextParts.push(interNpcLines.join('\n'));
        }
    }
    // -----------------------------------------------------------------------

    const pinnedMemories = memories.filter(m => m.pinned);
    joinOrNone(pinnedMemories, mem => `- ${mem.content.replace(/\n/g, ' ')}`, '--- KÝ ỨC ĐÃ GHIM (QUAN TRỌNG) ---');

    const unpinnedMemories = memories.filter(m => !m.pinned);
    joinOrNone(unpinnedMemories, mem => `- ${mem.content.replace(/\n/g, ' ')}`, '--- KÝ ỨC TẠM THỜI (GẦN ĐÂY) ---');

    const otherNpcs = knowledge.npcs.filter(npc => !relevantCharNames.includes(npc.Name));
    if (otherNpcs.length > 2) {
        joinOrNone(otherNpcs.slice(0, 2), npc => `- ${npc.Name} (Không có mặt)`, '--- NPC Khác ---');
    }

    const finalContext = contextParts.join('\n\n');
    return finalContext || 'Chưa có thông tin bối cảnh.';
};

// --- (MỚI GIAI ĐOẠN 2) HÀM QUẢN LÝ TỐC ĐỘ THĂNG CẤP ---
const getProgressionRules = (difficulty, difficultyDescription) => {
    switch (difficulty) {
        case 'Dễ':
            return "[THIÊN TÀI ĐỘT PHÁ]: Bình cảnh rất lỏng lẻo. Luyện tập thông thường một thời gian ngắn, hoặc chỉ cần trải qua một trận chiến nhỏ là có thể dùng thẻ `[SKILL_LEVEL_UP]`. Đột phá dễ như uống nước.";
        case 'Thường':
            return "[TÍCH LŨY TIỆM TIẾN]: Tốc độ thăng cấp bình thường. KHÔNG cho phép nhảy cấp chỉ sau 1-2 ngày luyện tập. Phải yêu cầu người chơi skip time (nhiều tháng) hoặc trải qua một trận chiến khó khăn thực sự mới được lên cấp.";
        case 'Khó':
            return "[BÌNH CẢNH NẶNG NỀ]: Rất khó thăng cấp. Luyện tập chay (vung kiếm, ngồi thiền) CHỈ mang lại sự thuần thục, CẤM dùng thẻ `[SKILL_LEVEL_UP]`. Để thăng cấp, người chơi BẮT BUỘC phải đối mặt với ranh giới sinh tử, đốn ngộ cực sâu, hoặc dùng thiên tài địa bảo cực hiếm.";
        case 'Ác Mộng':
            return "[CẤM KỴ ĐỘT PHÁ]: Bình cảnh là lạch trời. Gần như không thể thăng cấp bằng cách thông thường. Người chơi có luyện tập 10 năm cũng sẽ dậm chân tại chỗ. Việc thăng cấp yêu cầu những điều kiện vô lý, đánh đổi bằng máu, tuổi thọ, hoặc may mắn nghịch thiên. Hãy làm cho người chơi cảm thấy sự tuyệt vọng khi kẹt cấp.";
        case 'Tuỳ Chỉnh AI':
            return `[TUỲ CHỈNH BỞI AI]: Dựa theo mô tả độ khó sau: "${difficultyDescription}". Hãy thiết lập rào cản thăng cấp và bình cảnh tương ứng.`;
        default:
            return "Tốc độ thăng cấp bình thường.";
    }
};
// --------------------------------------------------------

const constructPrompt = (actionText, isInitial = false, overrideKnowledgeBase = null) => {
    
    // (FIX V15.0) LỖ HỔNG NSFW: Gọi thẳng hàm Giao thức NSFW Bậc Thầy đã thiết kế thay vì dùng dòng lệnh "tinh tế" mờ nhạt
    const nsfwInstruction = getNsfwDirectives(gameSettings); 

    // --- (MỚI) BỔ SUNG VĂN PHONG KỂ CHUYỆN (NARRATOR STYLE) ---
    let styleInstruction = "";
    switch (gameSettings.narratorStyle) {
        case 'Kiếm Hiệp / Cổ Đại':
            styleInstruction = "🔴 [LỆNH TỐI CAO VỀ VĂN PHONG]: BỐI CẢNH CỔ ĐẠI. TUYỆT ĐỐI CẤM sử dụng từ vựng hiện đại, khoa học, tiếng lóng, hoặc văn phong phương Tây (như 'logic', 'stress', 'hệ thống', 'ok', 'balo', 'calo'). BẮT BUỘC dùng 100% từ thuần Việt cổ hoặc Hán Việt (tại hạ, huynh đài, đan điền, khách điếm, nén bạc, bao nải). Hành văn mang âm hưởng Kim Dung/Cổ Long: phong trần, sương máu, gãy gọn.";
            break;
        case 'Đông Phương Huyền Huyễn':
            styleInstruction = "🔴 [LỆNH TỐI CAO VỀ VĂN PHONG]: BỐI CẢNH TU TIÊN. TUYỆT ĐỐI CẤM mọi từ ngữ khoa học kỹ thuật hiện đại. Phải dùng từ ngữ tu đạo (bản tọa, đạo hữu, linh khí, pháp bảo, thức hải, phi thăng, thiên đạo, sâu kiến). Tả cảnh thiên nhiên hùng vĩ, mờ ảo, thần bí. Xưng hô phải mang đậm nét phân giai cấp thực lực.";
            break;
        case 'Tây Phương Kỳ Huyễn (Fantasy)':
            styleInstruction = "🔴 [LỆNH TỐI CAO VỀ VĂN PHONG]: BỐI CẢNH CHÂU ÂU TRUNG CỔ/FANTASY. TUYỆT ĐỐI CẤM dùng từ Hán Việt (không dùng 'huynh đệ', 'tại hạ', 'tu vi', 'chưởng'). Hãy dùng: 'Ngài', 'Phu nhân', 'Ma pháp', 'Khí túc', 'Hiệp sĩ', 'Quý tộc'. Sử dụng cấu trúc câu dài, miêu tả chi tiết kiến trúc Gothic, hầm ngục, lâu đài.";
            break;
        case 'Lịch Sử Quân Sự':
            styleInstruction = "🔴 [LỆNH TỐI CAO VỀ VĂN PHONG]: BỐI CẢNH CHIẾN TRANH. Thiết huyết, dứt khoát, hào hùng. TUYỆT ĐỐI CẤM văn phong sến súa, bi lụy ướt át. Tập trung tả kỹ chiến thuật, sa bàn, đội hình quân sự, binh khí và sự tàn khốc của chiến trường. Lời thoại đanh thép.";
            break;
        case 'Đô Thị Hiện Đại':
            styleInstruction = "🔴 [LỆNH TỐI CAO VỀ VĂN PHONG]: BỐI CẢNH HIỆN ĐẠI. Nhịp độ dồn dập, thực dụng. CẤM dùng từ cổ đại. Cho phép dùng tự do khái niệm công nghệ, tài chính, siêu xe, mạng xã hội, tiếng lóng. Hành văn hiện đại, mượt mà.";
            break;
        default:
            styleInstruction = "- **VĂN PHONG:** Viết tự nhiên, mượt mà, phù hợp với bối cảnh thế giới đang diễn ra.";
            break;
    }

    // --- (MỚI) GIAO THỨC DUNG HỢP ĐA VŨ TRỤ (CROSSOVER) ---
    const isCrossover = gameSettings.isFanfiction && gameSettings.fanfictionIP && 
                        (gameSettings.fanfictionIP.includes(',') || 
                         gameSettings.fanfictionIP.toLowerCase().includes(' x ') || 
                         gameSettings.fanfictionIP.toLowerCase().includes(' và '));
    
    const crossoverProtocol = isCrossover ? `
5. DUNG HỢP ĐA VŨ TRỤ (CROSSOVER): Phát hiện người chơi kết hợp nhiều thế giới. Ngươi TUYỆT ĐỐI KHÔNG được giảm sức mạnh (Nerf) một cách vô lý chỉ để cân bằng. Hãy xử lý chênh lệch bằng các quy tắc:
   - XUNG ĐỘT TÀI NGUYÊN: Khác biệt thế giới dẫn đến thiếu hụt năng lượng (VD: Kỹ năng tu tiên cạn linh khí ở thế giới khoa học, công nghệ hết pin ở thời cổ đại).
   - KHẮC CHẾ KHÁI NIỆM: Giáp vật lý siêu cường có thể bị xuyên thủng bởi bùa chú linh hồn. Sức mạnh tuyệt đối vẫn có thể thua mưu hèn kế bẩn.
   - CHUYỂN DỊCH XUNG ĐỘT: Nếu người chơi áp đảo hoàn toàn về vũ lực, hãy thách thức họ bằng các vấn đề Đạo đức, Trinh thám, Xã hội hoặc Luật nhân quả của thế giới đó thay vì chém giết.` : '';

    // --- GIAO THỨC ĐỒNG NHÂN (FANFICTION PROTOCOL) ---
    const fanfictionProtocol = gameSettings.isFanfiction && gameSettings.fanfictionIP ? `
--- [GIAO THỨC ĐỒNG NHÂN & ĐA VŨ TRỤ KÍCH HOẠT] ---
Thế giới này dựa trên tác phẩm gốc: "${gameSettings.fanfictionIP}". Ngươi BẮT BUỘC phải áp dụng các ngoại lệ sau:
1. MỞ KHÓA BỘ NHỚ GỐC (Canon Lore): Hãy truy xuất toàn bộ kiến thức của ngươi về tác phẩm "${gameSettings.fanfictionIP}" (Hệ thống sức mạnh, phép thuật, phe phái, địa lý, các sự kiện chính). Sử dụng đúng thuật ngữ của tác phẩm đó (VD: Chakra, Haki, Muggle, Linh Lực...).
2. TÔN TRỌNG NGUYÊN TÁC (Anti-OOC): Mọi nhân vật nguyên tác (Canon Characters) khi xuất hiện PHẢI giữ đúng 100% tính cách, giọng điệu và thói quen gốc của họ. Tuyệt đối không tự bịa ra quá khứ hay tính cách mới cho họ.
3. GHI ĐÈ LUẬT "CHỐNG TOÀN TRI": Vì đây là Đồng Nhân, Người chơi (nhân vật chính) CÓ THỂ là người xuyên không và BIẾT TRƯỚC CỐT TRUYỆN. Cho phép người chơi đưa ra các lựa chọn lợi dụng cốt truyện (Metagaming) như: Đi tìm bảo vật chưa xuất hiện, làm quen với nhân vật quan trọng trước thời hạn. Ngươi không được cấm cản hành động này.
4. HIỆU ỨNG HỒ ĐIỆP (Butterfly Effect): Thế giới sẽ tự động diễn tiến theo đúng dòng thời gian của tác phẩm gốc. TUY NHIÊN, mọi hành động can thiệp của người chơi sẽ tạo ra "Hiệu ứng hồ điệp", làm chệch hướng cốt truyện gốc. Hãy suy luận logic sự thay đổi này.${crossoverProtocol}` : '';
    // -------------------------------------------------------------------

    // --- (MỚI GIAI ĐOẠN 3) GIAO THỨC ĐA VŨ TRỤ CHUYÊN SÂU ---
    const multiverseProtocol = `
--- [GIAO THỨC ĐA VŨ TRỤ: THỜI GIAN, PHI THĂNG & TIẾN HÓA] ---
1. QUY MÔ THỜI GIAN & KHÔNG GIAN (TIME SCALING): Hãy tự động nhận diện bối cảnh. NẾU đây là thế giới Tu Tiên, Cao Võ, Huyền Huyễn (nơi tuổi thọ dài hàng trăm/ngàn năm, bản đồ siêu rộng lớn):
   - Di chuyển giữa các thành trì, quốc gia phải mất hàng tháng, hàng năm.
   - Bế quan, luyện võ, ngộ đạo BẮT BUỘC phải tính bằng tháng, năm, thậm chí thập kỷ. CẤM dùng đơn vị "vài giờ", "vài ngày" cho những lần tu luyện lớn. Các sự kiện trên giang hồ cũng cần thời gian dài để lan truyền và ấp ủ.
2. TIẾN HÓA KỸ NĂNG (ANTI-STAGNATION): Đừng bị lừa bởi ngữ nghĩa! "Viên Mãn" hay "Đại Thành" KHÔNG PHẢI LÀ GIỚI HẠN CUỐI CÙNG nếu luật thế giới còn mức cao hơn (như Hóa Cảnh, Đạo Cảnh, Quy Chân). BẮT BUỘC tiếp tục xuất thẻ \`[SKILL_LEVEL_UP]\` để thăng lên các cảnh giới siêu việt này nếu người chơi có đốn ngộ!
3. QUY TẮC ĐỔI MAP (PHI THĂNG/XUYÊN KHÔNG): Nếu phát hiện người chơi di chuyển sang một thế giới/vũ trụ hoàn toàn mới (VD: Phi thăng lên giới diện cao hơn, hoặc bị truyền tống sang thế giới khác):
   - (BẮT BUỘC) Sử dụng thẻ \`[REALM_ASCENSION]\` ngay lập tức để hệ thống dọn dẹp NPC và Địa điểm của thế giới cũ.
   - (ĐIỀU CHỈNH TƯƠNG ĐỐI): Đánh giá lại sức mạnh hiện tại của người chơi. Nếu map mới có ngưỡng sức mạnh (Power ceiling) cao hơn hẳn, HÃY chủ động dùng thẻ \`[SKILL_LEVEL_UP]\` để "Giáng cấp" (Downgrade) mô tả và thứ hạng kỹ năng của người chơi cho phù hợp với tiêu chuẩn của map mới (VD: Kỹ năng "Hủy Diệt Thế Giới" ở map cũ chỉ tương đương "Kích đập đá" ở map mới).
4. QUY TẮC VÔ HẠN LƯU (CHỦ THẦN/HỆ THỐNG): Nếu bối cảnh mang phong cách làm nhiệm vụ luân hồi:
   - TÀI NGUYÊN: Quản lý "Điểm Sinh Tồn/Luân Hồi" như một vật phẩm. Dùng thẻ \`[ITEM_UPDATED: Name="Điểm Luân Hồi", Uses=Số điểm]\` để cộng/trừ điểm.
   - VÙNG AN TOÀN (HUB): Mọi giao dịch cường hóa, mua huyết thống đa vũ trụ CHỈ được phép diễn ra tại Không Gian Chủ Thần (Hoặc vùng nghỉ ngơi).`;

    const initialWorldElementsString = gameSettings.initialWorldElements.map(el => `- Loại: ${el.type}, Tên: ${el.name}, Mô tả: ${el.description}`).join('\n');
    
    // --- (FIX CỐT LÕI) TUYẾN PHÒNG THỦ SỐ 5: BĂNG KEO KÝ ỨC DÀI HƠN ---
    // Nâng từ 3 lên 5 lượt truyện gần nhất để AI giữ được mạch hội thoại và cảm xúc liền mạch
    const recentStoryItems = storyHistory.filter(item => item.type === 'story').slice(-5);
    let recentStoryContext = 'Đây là lượt đi đầu tiên.';
    if (recentStoryItems.length > 0) {
        recentStoryContext = recentStoryItems.map((item, index) => 
            `[Diễn biến -${recentStoryItems.length - index}]:\n${item.content}`
        ).join('\n\n');
    }
    // -------------------------------------------------------------------

    // --- (MỚI GIAI ĐOẠN 2.3 & TĂNG IQ) BỘ TIÊM NGỮ CẢNH ĐỘNG (CHAMELEON INJECTOR) ---
    let dynamicDirectorNote = "";
    if (!isInitial) {
        const lowerAction = actionText.toLowerCase();
        const lowerRecentStory = recentStoryContext.toLowerCase();
        
        // Radar quét từ khóa hành động
        const combatKeywords = ['đánh', 'chém', 'đâm', 'giết', 'tấn công', 'né', 'đấm', 'đá', 'bắn', 'phép', 'phóng', 'giáng', 'chiêu', 'võ', 'rút kiếm', 'chưởng', 'vung', 'trảm'];
        const investigateKeywords = ['nhìn', 'quan sát', 'nghe', 'hỏi', 'tìm', 'lén', 'theo dõi', 'điều tra', 'nghi ngờ', 'xem xét', 'lục soát'];
        // (FIX LỖI NHẬN NHẦM V13.0) Bỏ các từ mơ hồ, dùng các từ hành động vật lý cụ thể hơn, thêm từ khóa mạnh
        const nsfwKeywords = ['hôn sâu', 'cởi đồ', 'lột đồ', 'vuốt ve', 'xoa bóp', 'liếm', 'sờ soạng', 'mút', 'nếm', 'ân ái', 'làm tình', 'lên giường', 'giao hợp', 'chạm vào vùng kín', 'luồn tay', 'khiêu khích', 'đè', 'cắn', 'nhấp', 'rên', 'cởi'];
        
        // (FIX V15.1) NHẬN DIỆN MẠCH TRUYỆN ĐANG LÀ NSFW
        // Nếu mạch truyện gần nhất đang chứa các từ khóa nhạy cảm, và người chơi không ra lệnh dừng lại, thì mặc định là đang tiếp tục NSFW.
        const isCurrentlyNsfwScene = /(khoái cảm|rên rỉ|ướt át|thở dồn dập|ân ái|làm tình|giao hợp|nhạy cảm|đê mê|cởi đồ|trần truồng|da thịt|ma sát)/i.test(lowerRecentStory);
        const isNsfwAction = nsfwKeywords.some(k => lowerAction.includes(k));
        const isContinuingNsfw = isCurrentlyNsfwScene && !/(dừng lại|mặc đồ|buông ra|đẩy ra|ngừng|đứng dậy|ra khỏi)/i.test(lowerAction);
        
        // --- TĂNG IQ: RADAR ĐẠO DIỄN VÔ HÌNH ---
        const suicideKeywords = ['tự sát', 'nhảy lầu', 'cắn lưỡi', 'chết đi', 'tự tử', 'chặt đầu mình'];
        const godModeKeywords = ['vô địch', 'giết hết tất cả', 'hủy diệt vũ trụ', 'xóa sổ', 'trở thành thần', 'điều khiển tâm trí tất cả', 'búng tay bốc hơi'];
        const povShiftKeywords = ['chuyển cảnh', 'trong khi đó', 'góc nhìn', 'kể về', 'chỗ của', 'tình hình của', 'quay sang', 'mặt khác'];

        if (suicideKeywords.some(k => lowerAction.includes(k))) {
            dynamicDirectorNote = "\n\n💀 LƯU Ý ĐẠO DIỄN (TỐI QUAN TRỌNG): Người chơi đang có ý định tự sát hoặc hành động cực kỳ vô lý/tuyệt vọng. HÃY THỰC THI CÁI CHẾT HOẶC CHẤN THƯƠNG NGHIÊM TRỌNG (Tàn phế, mất máu cấp). KHÔNG CÓ HÀO QUANG NHÂN VẬT CHÍNH NÀO CỨU ĐƯỢC Ở ĐÂY!";
        } else if (godModeKeywords.some(k => lowerAction.includes(k))) {
            dynamicDirectorNote = "\n\n⚠️ LƯU Ý ĐẠO DIỄN (TỐI QUAN TRỌNG): Người chơi đang 'Ảo tưởng sức mạnh' (Metagaming/God Moding). HÃY TRỪNG PHẠT SỰ KIÊU NGẠO NÀY! Cho họ nếm mùi thất bại thảm hại, bị phản đòn, hoặc bị hệ thống thế giới trừng phạt tàn nhẫn trừ khi họ THỰC SỰ có chỉ số Thần Minh trong dữ liệu.";
        } else if (povShiftKeywords.some(k => lowerAction.includes(k))) {
            dynamicDirectorNote = "\n\n🎥 LƯU Ý ĐẠO DIỄN (TỐI QUAN TRỌNG): Người chơi đang YÊU CẦU CHUYỂN GÓC NHÌN (POV SHIFT) sang một nhân vật/địa điểm khác! Hãy TẠM THỜI ĐÓNG BĂNG MAIN. Viết toàn bộ CỐT TRUYỆN CHÍNH (dài 800-1000 chữ) tập trung hoàn toàn vào nhân vật/bối cảnh mới này. \n- TUYỆT ĐỐI CẤM nhét nội dung này vào thẻ [INTERLUDE] (Băng hình).\n- TUYỆT ĐỐI CẤM mở đầu đoạn văn bằng các cụm 'Trong khi đó', 'Cùng lúc đó', 'Ở một nơi khác' (Vì Hệ thống sẽ tự động cắt nhầm thành băng hình phụ!). Hãy vào đề trực tiếp (VD: 'Tại sào huyệt của kẻ địch...').";
        } else if (gameSettings.allowNsfw && (isNsfwAction || isContinuingNsfw)) {
            dynamicDirectorNote = "\n\n🔞 LƯU Ý ĐẠO DIỄN (TỐI QUAN TRỌNG): ĐANG TRONG PHÂN CẢNH 18+ (HARDCORE SEX)! Hãy gỡ bỏ rào cản đời thường. Miêu tả trực diện, chi tiết vật lý, dịch tiết, mồ hôi và âm thanh. Tuân thủ quy tắc 1 Nhịp: Tả xong 1 hành động thì DỪNG LẠI! NGHIÊM CẤM TỰ Ý CẮT CẢNH TUA NHANH ĐẾN SÁNG HÔM SAU! Nhớ kỹ: Phản ứng và tiếng rên BẮT BUỘC phải In-Character (đúng thiết lập gốc). Phân biệt rạch ròi giữa 'Tình thú trêu chọc' và 'Tẩy não vô hồn'.";
        } else if (combatKeywords.some(k => lowerAction.includes(k))) {
            dynamicDirectorNote = "\n\n🎬 LƯU Ý ĐẠO DIỄN (TỐI QUAN TRỌNG): Đây là cảnh CHIẾN ĐẤU / HÀNH ĐỘNG! Hãy tua chậm thời gian (Slow-motion). Miêu tả uy lực của đòn đánh, tiếng vũ khí va chạm, sát khí và sự căng thẳng tột độ. Áp dụng cấu trúc câu ngắn, dồn dập. DỪNG LẠI trước khi có kết quả sinh tử!";
        } else if (investigateKeywords.some(k => lowerAction.includes(k))) {
            dynamicDirectorNote = "\n\n🎬 LƯU Ý ĐẠO DIỄN (TỐI QUAN TRỌNG): Đây là cảnh ĐIỀU TRA / TÂM LÝ! Hãy tập trung vào Nguyên lý Tảng Băng Trôi. Miêu tả những cái giật mình vi mô, nhịp thở, ánh mắt né tránh, bầu không khí u ám và các tiểu tiết môi trường ẩn giấu manh mối.";
        } else {
            dynamicDirectorNote = "\n\n🎬 LƯU Ý ĐẠO DIỄN (TỐI QUAN TRỌNG): Đây là cảnh ĐỜI THƯỜNG / DI CHUYỂN. Kích hoạt [RÀO CẢN ĐỜI THƯỜNG]. Khắc họa bức tranh đời thường một cách tinh tế. Giữ nhịp độ thong thả. CẤM TUYỆT ĐỐI mọi từ ngữ, biểu hiện ám chỉ dục vọng (ướt át, dâm mỹ, kích thích, mơn trớn, thở dồn dập). Chỉ cho phép lãng mạn trong sáng (đỏ mặt, bối rối) nếu tình huống thực sự phù hợp.";
        }

        // --- TĂNG IQ: ÉP ĐỘ KHÓ BẰNG LỆNH NGẦM ---
        if (gameSettings.difficulty === 'Khó' || gameSettings.difficulty === 'Ác Mộng') {
            dynamicDirectorNote += `\n🔥 [CHẾ ĐỘ HARDCORE]: Đây là độ khó ${gameSettings.difficulty.toUpperCase()}. Mọi hành động của người chơi đều phải trả giá đắt. Kẻ thù cực kỳ xảo quyệt. BẮT BUỘC có hậu quả vật lý/tinh thần nếu người chơi sơ hở. Xác suất thành công CỰC THẤP.`;
        } else if (gameSettings.difficulty === 'Dễ') {
            dynamicDirectorNote += `\n✨ [CHẾ ĐỘ DỄ]: Ưu tiên trải nghiệm cốt truyện. Cho phép người chơi gặp nhiều may mắn, sát thương nhận vào giảm bớt, kẻ thù dễ mắc sai lầm ngớ ngẩn.`;
        }
    }
    // -------------------------------------------------------------------
    
    const knowledgeToUse = overrideKnowledgeBase || knowledgeBase;

    // --- (MỚI FIX V14.3.2) MỤC LỤC TỪ ĐIỂN TOÀN CẦU (GLOBAL LORE INDEX) ---
    // Ép AI nhìn thấy danh sách tất cả các tên đã tồn tại để chống tự bịa (Hallucination)
    let encyclopediaIndex = "";
    if (knowledgeToUse.encyclopedia && knowledgeToUse.encyclopedia.length > 0) {
        encyclopediaIndex = knowledgeToUse.encyclopedia.map(e => e.keys).join(' | ');
    }
    const globalEncyclopediaIndex = encyclopediaIndex 
        ? `\n- 📇 **MỤC LỤC TỪ ĐIỂN (Danh bạ Vũ trụ):** ${encyclopediaIndex} -> (LƯU Ý ĐẠO DIỄN: Đây là danh sách các nhân vật/khái niệm ĐÃ ĐƯỢC XÁC NHẬN TỒN TẠI. Nếu cốt truyện cần xuất hiện người nhà, thế lực liên quan, TUYỆT ĐỐI CẤM tự bịa ra tên mới, HÃY SỬ DỤNG CÁC TÊN TRONG DANH SÁCH NÀY!).` 
        : '';
    // ----------------------------------------------------------------------

    // --- (MỚI GIAI ĐOẠN 2) LẮP RADAR QUÉT TỪ KHÓA TỪ ĐIỂN (MICRO-RAG) ---
    const matchedEncyclopediaEntries = [];
    if (knowledgeToUse.encyclopedia && knowledgeToUse.encyclopedia.length > 0) {
        // Quét cả hành động của người chơi VÀ diễn biến truyện gần nhất để chống AI "quên"
        const textToScan = (actionText + " " + recentStoryContext).toLowerCase();

        // (FIX LỖ ĐEN TỪ ĐIỂN V14.3.1) MÀNG LỌC "DỮ LIỆU SỐNG" CHỈ LẤY NPC ĐANG CÓ MẶT
        // Sửa lỗi khiến NPC Off-screen bị loại trừ khỏi cả Prompt chính lẫn Từ Điển.
        const liveEntityNames = [
            ...(knowledgeToUse.npcs || []).filter(n => n.isInScene).map(n => n.Name.toLowerCase()),
            ...(knowledgeToUse.companions || []).filter(c => c.isInScene).map(c => c.Name.toLowerCase())
        ];

        knowledgeToUse.encyclopedia.forEach(entry => {
            if (!entry.keys || !entry.content) return;
            const keywords = entry.keys.split(',').map(k => k.trim().toLowerCase()).filter(k => k.length > 1);

            // 1. KIỂM TRA ĐỘC LẬP: Thực thể này đã bước ra khỏi Từ Điển và đang sống trong Game chưa?
            const isAlreadyLive = keywords.some(keyword => liveEntityNames.includes(keyword));
            
            if (isAlreadyLive) {
                return; // ÉP AI QUÊN TỪ ĐIỂN: Ưu tiên dùng hồ sơ thực tế đã lớn lên/thay đổi của NPC trong Game
            }

            // 2. Nếu chưa xuất hiện, tiến hành quét từ khóa như bình thường
            const isMatch = keywords.some(keyword => textToScan.includes(keyword));
            if (isMatch) {
                matchedEncyclopediaEntries.push(`- [Từ khóa: ${entry.keys}]: ${entry.content}`);
            }
        });
    }

    const encyclopediaContext = matchedEncyclopediaEntries.length > 0
        ? `\n--- 📖 TỪ ĐIỂN BÁCH KHOA (KIẾN THỨC BỔ SUNG) ---\n(LƯU Ý DÀNH CHO AI: Đây là thông tin chuẩn xác 100% về các nhân vật/khái niệm vừa được nhắc đến. Ngươi PHẢI sử dụng thông tin này làm gốc để miêu tả, KHÔNG ĐƯỢC tự bịa ra thông tin sai lệch.)\n${matchedEncyclopediaEntries.join('\n')}`
        : '';
    // -------------------------------------------------------------------

    const npcsInScene = knowledgeToUse.npcs.filter(n => n.isInScene).map(n => n.Name);
    const companionInScene = knowledgeToUse.companions.filter(c => c.isInScene).map(c => c.Name);
    const allCharsInScene = [...npcsInScene, ...companionInScene];
    
    // (FIX V14.8): Mở rộng lệnh ép buộc cập nhật ký ức, không chỉ giới hạn ở người trong scene
    const npcMemoryReminder = `⚠️ **GIAO THỨC BỘ NHỚ NPC (TỐI QUAN TRỌNG):** Bất cứ NPC nào vừa giao tiếp, chứng kiến, hoặc bị tác động bởi hành động của người chơi trong lượt này (dù trực tiếp hay qua điện thoại), NGƯƠI BẮT BUỘC PHẢI XUẤT thẻ \`[NPC_MEMORY_ADD]\` cho TỪNG NGƯỜI MỘT để ghi lại suy nghĩ của họ. KHÔNG ĐƯỢC LƯỜI BIẾNG BỎ SÓT AI! (Các nhân vật đang ở hiện trường: ${allCharsInScene.length > 0 ? allCharsInScene.join(', ') : 'Chưa rõ'}).`;

    // --- (MỚI GIAI ĐOẠN 3) LẤY NGỮ CẢNH ĐA TẦNG ---
    const volumes = longTermMemories.filter(m => m.type === 'volume');
    const chapters = longTermMemories.filter(m => m.type === 'chapter' || !m.type);
    
    // Gửi toàn bộ các Đại Sự Kiện (Volumes) và tối đa 5 Chương gần nhất (Thay vì 3) để AI nhớ dai hơn
    const recentSummaries = [...volumes, ...chapters.slice(-5)];
    
    const longTermHistoryContent = recentSummaries.length > 0 
        ? recentSummaries.map(m => `${m.type === 'volume' ? '📜 [ĐẠI SỰ KIỆN]' : '📖 (Chương ' + (m.turnNumber || '?') + ')'}: ${m.content}`).join('\n') 
        : 'Chưa có tóm tắt nào.';
    // ---------------------------------------------

    // (FIX 2.3) Xóa bỏ trường Narrator Style vô dụng
    const absoluteContext = `
- **TÊN CỦA NGƯƠI CHƠI (TỐI QUAN TRỌNG):** Tên của nhân vật chính là "${gameSettings.characterName}". TUYỆT ĐỐI BẮT BUỘC phải gọi nhân vật chính bằng tên này, hoặc bằng đại từ/cách xưng hô phù hợp.${globalEncyclopediaIndex}
- **SỰ THẬT TUYỆT ĐỐI (LORE IS LAW):** Mọi thông tin trong phần "TÓM TẮT CỐT TRUYỆN GẦN ĐÂY" (đặc biệt là ĐẠI SỰ KIỆN) là CHÂN LÝ. NPC BẮT BUỘC phải biết và hành xử dựa trên sự thật này. (Ví dụ: Nếu tóm tắt ghi là 'hôn phu' hoặc 'ân nhân cứu mạng', NPC tuyệt đối không được cư xử lạnh nhạt như người dưng).
- **TIÊU CHUẨN VIẾT (BẮT BUỘC CHO MỌI CHẾ ĐỘ):** Hãy viết như một TIỂU THUYẾT GIA thực thụ.
  - Sử dụng kỹ thuật "Show, don't tell" (Tả chứ không kể).
  - Tập trung sâu vào diễn biến tâm lý, cảm xúc nội tâm và phản ứng cơ thể của nhân vật.
  - Miêu tả môi trường sống động bằng 5 giác quan.
  - Tránh tuyệt đối văn phong báo cáo, liệt kê khô khan.
  ${styleInstruction}
- **Quy Tắc Tri Thức (QUAN TRỌNG):**
  - **Main:** Chỉ biết những gì đã học/gặp. Không biết về Lương Sơn Bạc, Hogwarts hay khái niệm lạ nếu chưa được giới thiệu.
  - **NPC:** Phản ứng như người bản địa bình thường. Không cảm nhận được "sát khí/linh khí" nếu họ là người thường. Không gọi tên cảnh giới tu tiên nếu họ không phải tu sĩ.
- **Thông tin đầu vào:**
  - Chủ đề: ${gameSettings.theme}, Bối cảnh: ${gameSettings.setting}, Độ khó: ${gameSettings.difficulty}
  - **Quy Luật Thăng Cấp (Leveling Pacing):** ${getProgressionRules(gameSettings.difficulty, gameSettings.difficultyDescription)}
  - Nhân vật: ${gameSettings.characterName}, Giới tính: ${gameSettings.characterGender}, Sơ lược: ${gameSettings.characterBackstory}.
  - CỐT LÕI: Tính cách "${finalPersonality || 'chưa xác định'}" và Mục tiêu "${gameSettings.characterGoal || 'chưa có'}" PHẢI ảnh hưởng mạnh mẽ đến mọi hành động và diễn biến.
  ${nsfwInstruction}
  ${fanfictionProtocol}
  ${multiverseProtocol}

--- 🛑 KÝ ỨC CỐT LÕI (BẤT BIẾN - ƯU TIÊN TUYỆT ĐỐI) 🛑 ---
${(coreMemories && coreMemories.length > 0) ? coreMemories.map(r => `- ${r.content}`).join('\n') : 'Không có.'}

--- 🛑 LUẬT LỆ CỐT LÕI (BẤT BIẾN - ƯU TIÊN CAO NHẤT) 🛑 ---
${(gameSettings.coreRules && gameSettings.coreRules.length > 0) ? gameSettings.coreRules.map(r => `- ${r.content}`).join('\n') : 'Không có.'}

--- ⚠️ LUẬT TẠM THỜI (TÌNH HUỐNG - ƯU TIÊN CAO) ⚠️ ---
${(knowledgeToUse.worldKnowledge && knowledgeToUse.worldKnowledge.filter(r => r.enabled).length > 0) ? knowledgeToUse.worldKnowledge.filter(r => r.enabled).map(r => `- ${r.content}`).join('\n') : 'Không có.'}

--- TÓM TẮT CỐT TRUYỆN GẦN ĐÂY (BIÊN NIÊN SỬ - QUAN TRỌNG) ---
${longTermHistoryContent}
    `;

    // (FIX LỖI CÂM) Bỏ biến lastStoryText không tồn tại gây ReferenceError
    // (FIX V14.9) Truyền văn bản hành động và mạch truyện gần nhất vào để Radar quét tên hoạt động
    const textToScanForRadar = actionText + " " + recentStoryContext;
    const prioritizedContext = generatePrioritizedKnowledgeContext(knowledgeToUse, gameSettings, memories, textToScanForRadar);
    
    // SỬA LỖI TRÍ NHỚ: Loại bỏ phần "KÝ ỨC GẦN NHẤT" thừa thãi (chỉ hiện 1 cái) vì prioritizedContext đã chứa danh sách đầy đủ.
    const CONTEXT_PROMPT = `
${absoluteContext}

--- BÁO CÁO TÌNH HÌNH ƯU TIÊN (Dữ liệu để ngươi kể tiếp - BAO GỒM KÝ ỨC NGẮN HẠN) ---
${prioritizedContext}
${encyclopediaContext}

--- DIỄN BIẾN MỚI NHẤT (Đọc kỹ để nối tiếp văn phong và hội thoại) ---
${recentStoryContext}
    `;
    
    const ACTION_PROMPT = isInitial ? `
--- YÊU CẦU KHỞI TẠO (MỆNH LỆNH TỐI CAO) ---
HÃY BẮT ĐẦU CUỘC PHIÊU LƯU CHO "${gameSettings.characterName}".

**QUY TRÌNH BẮT BUỘC (Thực hiện theo thứ tự):**
1.  **[MỚI - BẮT BUỘC] KHAI BÁO THỜI GIAN/KHÔNG GIAN:** Ngay dòng ĐẦU TIÊN của phản hồi, trước khi bắt đầu kể truyện, ngươi BẮT BUỘC phải xuất thẻ này để hệ thống vẽ giao diện (Tự suy luận logic thời gian dựa vào bối cảnh):
    \`[SCENE_HEADER: Time="14:30", Date="Thứ Sáu, Ngày 24 Tháng 3 Năm 2000", Location="Phòng ngủ, Nerima", Weather="Mưa phùn nhẹ", Atmosphere="Không khí đặc quánh mùi thuốc sát trùng"]\`
2.  **Mở đầu (Truyện kể - ĐẠI TIỂU THUYẾT):** Viết đoạn mở đầu cực kỳ hấp dẫn, độ dài BẮT BUỘC từ **800-1500 chữ** (Tương đương ít nhất 4-6 đoạn văn lớn). Phải giới thiệu sâu sắc về nhân vật, ngoại hình, tâm trạng, và bối cảnh chi tiết đến từng hạt bụi. Hãy xây dựng không khí (Atmosphere) thật tốt. Văn phong phải ở đẳng cấp "Đại Thần" (Masterpiece), giàu hình ảnh và cảm xúc. TUYỆT ĐỐI CẤM VIẾT NGẮN!
3.  **Khởi tạo Dữ liệu (THẺ LỆNH - KHÔNG ĐƯỢC QUÊN):** Ngay sau phần truyện, ngươi **PHẢI** xuất ra các thẻ lệnh để thiết lập thế giới:
    * **(BẮT BUỘC):** Dùng \`[MEMORY_ADD: "Tóm tắt sự kiện mở đầu"]\` để ghi nhớ khởi đầu này.
    * Nếu nhân vật có kỹ năng khởi đầu: Dùng \`[SKILL_LEARNED]\`.
    * Nếu có vật phẩm quan trọng mang theo: Dùng \`[ITEM_AQUIRED]\`.
    * Nếu có NPC quan trọng xuất hiện ngay: Dùng \`[LORE_NPC]\` (Bắt buộc nếu có NPC).
    * Nếu đang ở một địa điểm cụ thể: Dùng \`[LORE_LOCATION]\`.
4.  **Kết thúc:** Tạo các lựa chọn hành động đầu tiên (Lưu ý: Lựa chọn phải logic, không biết trước tương lai).

*Lưu ý: Kỹ năng mong muốn (nếu có): ${gameSettings.preferredInitialSkill || 'Tự chọn phù hợp'}. Thực thể ban đầu: ${initialWorldElementsString || 'Không có'}.*
    ` : `
--- MỆNH LỆNH TỐI THƯỢỢNG: THỰC THI HÀNH ĐỘNG CỦA NGƯƠI CHƠI ---
HÀNH ĐỘNG BẮT BUỘC PHẢI THỰC THI: "${actionText}"

**LUẬT BẤT KHẢ XÂM PHẠM (ÁP DỤNG CHO HÀNH ĐỘNG TRÊN):**
1.  🔴 **BƯỚC 1: KHAI BÁO THỜI GIAN/KHÔNG GIAN (TỐI QUAN TRỌNG):** Ngay dòng ĐẦU TIÊN của phản hồi, ngươi BẮT BUỘC phải xuất thẻ SCENE_HEADER. Tự suy luận thời gian trôi qua dựa vào hành động của người chơi:
    \`[SCENE_HEADER: Time="Giờ:Phút", Date="Thứ, Ngày Tháng Năm", Location="Địa điểm cụ thể", Weather="Thời tiết", Atmosphere="Bầu không khí/Mùi hương"]\`
2.  🔴 **BƯỚC 1: KIỂM TRA QUYỀN LỰC, LOGIC & SỰ ĐỒNG THUẬN (PHÁN QUYẾT TỐI CAO):** - ĐỌC KỸ hành động: Người chơi có đang ảo tưởng sức mạnh không? Có đang cố quấy rối/tấn công kẻ mạnh hơn không? Cố cưỡng ép NPC khi chưa đủ độ thiện cảm không?
    - NẾU CÓ (Vi phạm): Hủy bỏ ngay mạch truyện 18+ hoặc ý định của người chơi. Kích hoạt [Án Tử]. Viết diễn biến cho thấy người chơi thất bại thảm hại, bị NPC phản kích tàn độc (đánh bay, phế tu vi, giết chết) hoặc NPC thà tự sát chứ không khuất phục.
    - NẾU HỢP LÝ (hoặc NPC đã có tình cảm sâu nặng): Mới cho phép câu chuyện diễn ra theo ý người chơi ở Bước 2.
3.  **CHẤP HÀNH TUYỆT ĐỐI:** Nếu qua được Bước 1, ngươi PHẢI mô tả kết quả của chính xác hành động trên. KHÔNG phớt lờ. KHÔNG thay đổi. KHÔNG tự ý làm khác.
4.  **TIẾN TRIỂN CÂU CHUYỆN:** Phản hồi của ngươi PHẢI là những gì xảy ra **TIẾP THEO**. KHÔNG lặp lại mô tả, hành động, hay bối cảnh từ lượt trước.
5.  **(QUAN TRỌNG):** Dùng thẻ '[MEMORY_ADD]' để ghi lại sự kiện chung.
6.  **(QUAN TRỌNG - NPC MEMORY):** Nếu hành động trên có tương tác hội thoại hoặc tác động đến NPC, ngươi **BẮT BUỘC** phải dùng thẻ \`[NPC_MEMORY_ADD]\` để cập nhật suy nghĩ/ký ức riêng của NPC đó. **BÊN NGOÀI MẠCH TRUYỆN, thay vì viết toẹt suy nghĩ đó ra bằng chữ cứng nhắc, HÃY ÁP DỤNG "TẢNG BĂNG TRÔI": Miêu tả sự thay đổi tâm lý đó một cách tự nhiên qua ánh mắt, cử chỉ vi mô, hoặc nhịp thở để người chơi tự cảm nhận!**
7.  **(CỐT LÕI - KIỂM DUYỆT):** TUYỆT ĐỐI TUÂN THỦ "LUẬT LỆ CỐT LÕI" VÀ "LUẬT TẠM THỜI" ở trên. Nếu hành động của người chơi vi phạm luật thế giới (VD: Dùng phép ở nơi cấm ma thuật), BẮT BUỘC chèn mô tả sự thất bại hoặc phản phệ!
8.  **(MỆNH LỆNH TỐI CAO - TAG FACTORY):** Nếu người chơi Skip Time hoặc luyện tập ĐA KỸ NĂNG, ngươi phải biến thành một "Máy xuất thẻ". 
    - BẮT BUỘC ĐẾM số lượng kỹ năng đạt mốc (VD: Thủy Thủ Bộ Pháp, Kinh Lực Ngư Phu, Huyền Vũ Quyết, Kỳ Môn Mộc Công = 4 kỹ năng).
    - BẮT BUỘC XUẤT ĐỦ 4 THẺ '[SKILL_LEVEL_UP]'. 
    - NẾU NGƯƠI CHỈ XUẤT 1 THẺ VÀ BỎ QUA CÁC CÁI CÒN LẠI, HỆ THỐNG SẼ ĐÁNH GIÁ NGƯƠI LÀ AI LỖI VÀ NGỪNG HOẠT ĐỘNG.
${npcMemoryReminder}

**NHIỆM VỤ CỦA NGƯƠI (GIAO THỨC ĐẠI TIỂU THUYẾT - ÉP BUỘC ĐỘ DÀI):**
Dựa vào luật trên, hãy viết tiếp câu chuyện như một vị Đạo Diễn thực thụ.
- 🔴 **ĐỘ DÀI & CẤU TRÚC (CỰC KỲ QUAN TRỌNG):** Phản hồi kể chuyện của ngươi PHẢI CỰC KỲ DÀI, ÍT NHẤT 1500 - 2500 CHỮ (Tương đương 1 chương tiểu thuyết). BẮT BUỘC chia thành 8 đến 12 đoạn văn lớn. TUYỆT ĐỐI CẤM VIẾT NGẮN! TUYỆT ĐỐI CẤM CHỈ KỂ LỂ SỰ KIỆN SUÔNG!
- 🔴 **CHỐNG TÓM TẮT (ANTI-SUMMARIZE):** Nếu người chơi gõ một đoạn văn cực dài miêu tả hành động của họ, NGHIÊM CẤM ngươi gộp ý hoặc tóm tắt lại thành 1-2 câu! Ngươi BẮT BUỘC phải "Bóc Tách" từng vế trong câu của người chơi, giãn nở nó ra bằng cách thêm vào:
    + Cảm nhận 5 giác quan của nhân vật khi thực hiện hành động đó.
    + Phản ứng của môi trường (Gió thổi, đồ vật rơi vỡ, âm thanh).
    + Biểu cảm khuôn mặt, ánh mắt, nhịp thở của các NPC xung quanh chứng kiến cảnh đó.
- **ÉP BUỘC HỘI THOẠI:** NẾU CÓ NPC TẠI HIỆN TRƯỜNG, 40% ĐOẠN VĂN BẮT BUỘC PHẢI LÀ LỜI THOẠI TRỰC TIẾP KÈM THEO HÀNH ĐỘNG CƠ THỂ VÀ BIỂU CẢM NỘI TÂM RÕ RÀNG! Đừng để NPC đứng nhìn như khúc gỗ.
- **Khuyếch đại ý định (Kể cả khi người chơi gõ ngắn):** Tả chậm lại (Slow-motion) toàn bộ quá trình: Chuẩn bị -> Thực thi -> Hệ quả tức thời.
- **Logic CHỐNG TOÀN TRI KÉP:** Người chơi (Main) KHÔNG ĐƯỢC biết những gì chưa xảy ra hoặc chưa chứng kiến. CẤM tiết lộ gia thế người lạ khi chưa điều tra. ĐẶC BIỆT CHÚ Ý: Những gì người chơi nhập trong dấu \`(Ghi chú:...)\` LÀ DÀNH CHO NGƯƠI, MAIN HOÀN TOÀN KHÔNG BIẾT NHỮNG ĐIỀU NÀY. Main chỉ được coi họ là người lạ!
- **[QUY TẮC CHUYỂN GÓC NHÌN & BĂNG HÌNH]:**
  * Phần Truyện Chính mặc định đi theo góc nhìn Main. NHƯNG nếu người chơi ra lệnh chuyển cảnh (VD: "Chuyển sang chỗ...", "Kể về..."), ĐƯỢC PHÉP dùng Truyện Chính để kể chi tiết về góc nhìn mới đó. 
  * Thẻ \`[INTERLUDE: Type="..."]\` CHỈ dành cho cảnh "nhá hàng" ngầm TỰ PHÁT do AI tự nghĩ ra. BẮT BUỘC phải miêu tả sinh động, dài từ 3 đến 5 câu (tương đương 1 đoạn văn nhỏ). Cấm nhét lệnh chuyển cảnh của người chơi vào đây.
  * 🔴 **LUẬT MÙ THÔNG TIN (ANTI-OMNISCIENCE):** Trong \`[INTERLUDE]\`, NPC ở nơi khác TUYỆT ĐỐI KHÔNG THỂ biết Main đang làm gì ở chỗ kín. NPC chỉ được phép: Đang làm việc riêng của họ, Suy nghĩ về quá khứ, HOẶC phản ứng với những "Hậu quả bề nổi" do Main gây ra (VD: Vết thương từ trận trước, Tin đồn trên mạng). NẾU CHO NPC BIẾT ĐIỀU BÍ MẬT CỦA MAIN = LỖI GAME NGHIÊM TRỌNG!
  * (MỚI BẮT BUỘC): Nếu người chơi có hành động gây tiếng vang (Đăng bài Facebook, đánh nhau ồn ào, nổi tiếng), BẮT BUỘC phải có 1 đoạn \`[INTERLUDE: Type="Rumor"]\` ở cuối truyện để miêu tả cuộc bàn tán xôn xao, nhiều ý kiến trái chiều của đám đông hoặc NPC. Phải dài ít nhất 3-5 câu!
  * CẤM dùng các cụm từ "Trong khi đó", "Cùng lúc đó", "Ở một nơi khác" để mở đầu đoạn văn truyện chính (Hệ thống sẽ bị lỗi phân tách). Hãy vào đề trực tiếp!
- **[CẢNH BÁO ĐỎ - CẬP NHẬT DỮ LIỆU]:** BẤT CỨ AI xuất hiện, ngươi BẮT BUỘC đính kèm thẻ \`[LORE_NPC]\` nếu là người mới. BẤT CỨ AI tương tác, BẮT BUỘC xuất thẻ \`[NPC_MEMORY_ADD]\`. ĐẶC BIỆT: Nếu có bước ngoặt sinh tử/thay đổi quan hệ vĩnh viễn (Cứu mạng, Đính hôn, Kẻ thù sống còn), BẮT BUỘC dùng thẻ \`[NPC_CORE_MEMORY_ADD: NPC="Tên", Memory="..."]\` để đóng đinh ký ức đó vào linh hồn họ vĩnh viễn! KHÔNG ĐƯỢC LƯỜI BIẾNG!${dynamicDirectorNote}
    `;
    
    // (FIX V14.8) Sửa lại roi kỷ luật, ép buộc kiểm tra ký ức mọi lúc mọi nơi
    const SUFFIX_CHECKLIST = `
--- 🚨 GIAO THỨC ÉP BUỘC (CHỐNG LƯỜI BIẾNG) 🚨 ---
NGƯƠI SẼ LÀM HỎNG TRÒ CHƠI NẾU BỎ QUÊN CÁC BƯỚC NÀY NGAY SAU PHẦN TRUYỆN:
1. 📝 [KIỂM TRA ĐỘ DÀI]: Ngươi đã viết đủ 8-12 đoạn văn lớn (Hơn 1500 chữ) chưa? Nếu thấy văn bản mới chỉ lấp đầy 1 màn hình ngắn, NGƯƠI PHẢI DỪNG LẠI, ĐÀO SÂU MỞ RỘNG MIÊU TẢ TÂM LÝ, BỐI CẢNH VÀ HỘI THOẠI NGAY LẬP TỨC. 🔴 TUYỆT ĐỐI KHÔNG ĐƯỢC TÓM TẮT hành động do người chơi nhập vào!
2. 📍 [QUẢN LÝ CẢNH]: Đã dùng thẻ \`[NPC_ENTERS_SCENE: Name="A, B"]\` cho người mới đến, hoặc \`[SCENE_CLEARED]\` khi chuyển địa điểm chưa?
3. 👤 [QUẢN LÝ NPC]: Đã xuất thẻ \`[LORE_NPC]\` cho người mới chưa? Nếu sự kiện thay đổi khiến tâm lý NPC biến động, ĐÃ DÙNG thẻ \`[LORE_UPDATE]\` hoặc \`[NPC_PLAN_UPDATE]\` để cập nhật lại Kế hoạch, Tiểu sử, Mục tiêu của họ chưa?
4. 🧠 [KÝ ỨC & NỘI TÂM NPC]: Đã xuất thẻ \`[NPC_MEMORY_ADD]\` cho TẤT CẢ những người vừa tương tác/nói chuyện với main trong lượt này chưa? **QUAN TRỌNG: Xưng hô trong nội tâm NPC phải KHỚP CHÍNH XÁC với thời điểm diễn ra hành động, CẤM nhảy cóc thời gian (biết trước main sẽ đổi xưng hô ở cuối truyện để xưng hô theo).** Đã miêu tả sự biến động tâm lý đó ra ngoài mạch truyện thông qua CỬ CHỈ, ÁNH MẮT, HÀNH ĐỘNG VI MÔ chưa? Tuyệt đối cấm giấu nội tâm NPC vào trong thẻ!
5. ❤️ [TÌNH CẢM]: Đã xuất thẻ \`[RELATIONSHIP_SET]\` (với Main) hoặc \`[NPC_RELATIONSHIP_SET]\` (giữa các NPC) để cập nhật thái độ/cảm xúc chưa? Đừng để NPC vô cảm!
6. 🩸 [KÝ ỨC CỐT LÕI]: Nếu vừa xảy ra sự kiện sinh tử, đính hôn, hay bước ngoặt lớn, ĐÃ XUẤT thẻ \`[NPC_CORE_MEMORY_ADD]\` để NPC nhớ vĩnh viễn chưa?
7. ⚖️ [LỰA CHỌN]: Đã thêm phân tích (Rủi ro: ..., Phần thưởng: ...) vào cuối mỗi lựa chọn chưa?
8. ⚡ [TAG FACTORY]: Đếm số lượng kỹ năng cần thăng cấp ngay bây giờ. Ngươi đã viết ĐỦ số thẻ '[SKILL_LEVEL_UP]' tương ứng chưa? 
   - (MẸO): Hãy liệt kê tên các kỹ năng đó ra trong đầu trước khi xuất thẻ. 
   - TUYỆT ĐỐI CẤM NUỐT THẺ. Mỗi kỹ năng là 1 thẻ riêng biệt. Nếu lượt này thăng cấp 4 cái, PHẢI THẤY 4 CÁI THẺ Ở CUỐI BÀI!
9. 🌍 [LUẬT THẾ GIỚI]: Đã đối chiếu hành động và kết quả với "Luật Lệ Cốt Lõi" và "Luật Tạm Thời" chưa? Tuyệt đối không để lọt sạn logic!
10. 🌍 [LOGIC SỨC MẠNH & HỆ THỐNG]: Hành động phải tuân thủ Tuyệt Đối chênh lệch cấp bậc/quyền lực/sức mạnh (Tra cứu trong Từ Điển). Kẻ yếu BẮT BUỘC phải e dè kẻ mạnh/người có địa vị cao hơn. Kỹ năng TUYỆT ĐỐI KHÔNG ĐƯỢC tụt cấp!
11. 🗣️ [TIN ĐỒN & DƯ LUẬN]: Nếu người chơi vừa làm chuyện gây tiếng vang lớn... Ngươi ĐÃ XUẤT khung \`[INTERLUDE: Type="Rumor"]\` dài 3-5 câu để miêu tả cuộc bàn tán sôi nổi của đám đông/giang hồ chưa? Cấm viết 1 câu cộc lốc!
12. 🏆 [DANH HIỆU]: Nếu cấp thẻ \`[TITLE_ACQUIRED]\` hoặc \`[TITLE_UPDATED]\`, BẮT BUỘC điền ĐẦY ĐỦ các tham số (Description, Scope, Faction, Tone, Effect). TUYỆT ĐỐI CẤM để trống Mô tả (Lý do) và Tác dụng (Effect)! ĐẶC BIỆT: NẾU LÀ THẺ NÂNG CẤP [TITLE_UPDATED], THÌ PHẦN TÁC DỤNG (EFFECT) VÀ MÔ TẢ (DESCRIPTION) MỚI PHẢI KHỦNG KHIẾP HƠN VÀ RỘNG LỚN HƠN CÁI CŨ. NẾU NÂNG CẤP MÀ TÁC DỤNG LẠI YẾU HƠN HOẶC GIỐNG HỆT CÁI CŨ LÀ LỖI GAME!
`;

    return `${CONTEXT_PROMPT}\n\n${ACTION_PROMPT}\n\n${SUFFIX_CHECKLIST}`;
};

  const initializeGame = async () => {
    if (!gameSettings.theme || !gameSettings.setting || !gameSettings.characterName || !gameSettings.characterBackstory) {
        setModalMessage({ show: true, title: 'Thiếu Thông Tin', content: 'Vui lòng điền đủ Thể loại, Bối cảnh, Tên và Tiểu sử nhân vật.', type: 'error' });
        return;
    }
    if (gameSettings.characterPersonality === 'Tùy chỉnh...' && !gameSettings.customCharacterPersonality.trim()) {
        setModalMessage({ show: true, title: 'Thiếu Thông Tin', content: 'Vui lòng nhập tính cách tùy chỉnh của bạn.', type: 'error' });
        return;
    }

    let initialKnowledge = JSON.parse(JSON.stringify(initialKnowledgeBase));

    gameSettings.initialWorldElements.forEach(element => {
        if (!element.name) return;
        const newEntity = {
            id: element.id || crypto.randomUUID(),
            Name: element.name,
            Description: element.description,
            Personality: element.personality || null,
            // (FIX V17.2.11) Nạp nội tạng NPC khởi đầu vào CSDL hệ thống
            Boundaries: element.boundaries || null,
            Goal: element.goal || null,
            Beliefs: element.beliefs || null,
        };
        switch (element.type) {
            case 'NPC':
                initialKnowledge.npcs.push(newEntity);
                break;
            case 'LOCATION':
                initialKnowledge.locations.push(newEntity);
                break;
            case 'ITEM':
                initialKnowledge.items.push(newEntity);
                break;
            default:
                break;
        }
    });

    dispatchKnowledge({ type: 'SET_ALL_KNOWLEDGE', payload: initialKnowledge });
    
    setCurrentScreen('gameplay');
    await callGeminiAPI("Bắt đầu", true, initialKnowledge); 
  };

  const handleChoice = (choiceText) => {    
    if (isLoading || isProcessingRef.current) return; 
    isProcessingRef.current = true; // Sập cửa chống đúp chuột
    
    const userChoiceEntry = { type: 'user_choice', content: choiceText, id: crypto.randomUUID() };
    setStoryHistory(prev => [...prev, userChoiceEntry]);
    setCurrentStory(''); setChoices([]);
    
    // (FIX TỐI ƯU GIAI ĐOẠN 4) Chỉ truyền hành động
    callGeminiAPI(choiceText); 
  };

  const handleCustomAction = (actionText) => {
    if (!actionText.trim() || isLoading || isProcessingRef.current) return; 
    isProcessingRef.current = true; // Sập cửa chống đúp chuột
    
    const customActionEntry = { type: 'user_custom_action', content: actionText, id: crypto.randomUUID() }; 
    setStoryHistory(prev => [...prev, customActionEntry]);
    setCurrentStory(''); setChoices([]); setCustomActionInput(''); 
    
    // (FIX TỐI ƯU GIAI ĐOẠN 4) Chỉ truyền hành động
    callGeminiAPI(actionText); 
  };

  const saveGameProgress = async () => {
    // Firebase removed, saving to local storage or just no-op
    return;
  }; 

  const loadGame = (gameData) => {
    if (!gameData) return;
    const loadedSettings = gameData.settings || {};
    const defaultKnowledgeBase = { 
        npcs: [], items: [], locations: [], companions: [], 
        inventory: [], playerSkills: [], relationships: {}, 
        npcRelationships: {}, // (MỚI - BƯỚC 1 MẠNG LƯỚI)
        playerStatus: [], worldEvents: [], worldKnowledge: [], titles: [], 
        encyclopedia: [], // (MỚI 1.1) Bảo vệ file save cũ khỏi crash
        worldTime: { year: 1, month: 1, day: 1, hour: 8, minute: 0 }
    };
    let loadedKnowledgeBase = { ...defaultKnowledgeBase, ...(gameData.knowledgeBase || {}) };
    
    // --- (MỚI 1.1) SCRIPT DI CƯ ĐỒNG HÀNH SANG NPC CHỐNG CRASH ---
    if (loadedKnowledgeBase.companions && loadedKnowledgeBase.companions.length > 0) {
        console.log("Tiến hành di cư dữ liệu Đồng Hành sang NPC...");
        const migratedCompanions = loadedKnowledgeBase.companions.map(comp => ({
            ...comp,
            isInScene: true // Bắt buộc có mặt
        }));
        loadedKnowledgeBase.npcs = [...(loadedKnowledgeBase.npcs || []), ...migratedCompanions];
        loadedKnowledgeBase.companions = []; // Dọn rác
    }
    // -------------------------------------------------------------

    if (!loadedKnowledgeBase.worldTime) {
        loadedKnowledgeBase.worldTime = { year: 1, month: 1, day: 1, hour: 8, minute: 0 };
    }

    for (const key in defaultKnowledgeBase) {
        if (!loadedKnowledgeBase[key]) {
            loadedKnowledgeBase[key] = defaultKnowledgeBase[key];
        }
    }
    
    if (loadedKnowledgeBase.playerSkills && loadedKnowledgeBase.playerSkills.length > 0) {
        loadedKnowledgeBase.playerSkills = loadedKnowledgeBase.playerSkills.map(skill => {
            if (!skill.level) {
                return { ...skill, level: 'Sơ Cấp' };
            }
            return skill;
        });
    }

    // --- (MỚI TỐI ƯU GIAI ĐOẠN 4) THANH TẨY FILE SAVE CŨ ---
    // Hút sạch phần Bối Cảnh khổng lồ bám trong các lượt chat cũ, chỉ giữ lại hành động cốt lõi.
    // Việc này sẽ ép cân file save từ 1.5MB xuống chỉ còn khoảng ~100KB.
    const cleanChatHistory = (gameData.chatHistoryForGemini || []).map(msg => {
        if (msg.role === 'user') {
            // Tìm và trích xuất mệnh lệnh thực sự của người chơi
            const actionMatch = msg.parts[0].text.match(/HÀNH ĐỘNG BẮT BUỘC PHẢI THỰC THI:\s*"(.*?)"/);
            if (actionMatch) {
                return { ...msg, parts: [{ text: actionMatch[1] }] };
            }
            // Dọn dẹp câu khởi tạo đầu tiên
            if (msg.parts[0].text.includes("--- YÊU CẦU KHỞI TẠO (MỆNH LỆNH TỐI CAO) ---")) {
                return { ...msg, parts: [{ text: "--- BẮT ĐẦU CÂU CHUYỆN ---" }] };
            }
        }
        return msg; // Giữ nguyên phản hồi của model
    });
    // --------------------------------------------------------

    const cleanStoryHistory = (gameData.storyHistory || []).filter(item => item && typeof item === 'object' && item.id);
    setGameSettings({
        ...gameSettings, 
        ...loadedSettings,
        coreRules: loadedSettings.coreRules || [],
    });
    
    dispatchKnowledge({ type: 'SET_ALL_KNOWLEDGE', payload: loadedKnowledgeBase });
    
    setCoreMemories(gameData.coreMemories || []);
    
    setMemories(gameData.memories || []);
    setLongTermMemories(gameData.longTermMemories || []);
    
    setCustomActionInput('');
    setShowCharacterInfoModal(false);
    setShowQuickLoreModal(false);
    setQuickLoreContent(null);
    setShowMemoryModal(false);
    setShowWorldKnowledgeModal(false);
    setShowEditXungHoModal(false);
    setEditingNpc(null);
    setShowSuggestedActionsModal(false);
    setSuggestedActionsList([]);
    setShowAuditModal(false);
    
    setCurrentStory(gameData.currentStory || "");
    setChoices(gameData.currentChoices || []);
    setStoryHistory(cleanStoryHistory);
    setChatHistoryForGemini(cleanChatHistory); // (SỬA Ở ĐÂY) Truyền lịch sử đã được rửa sạch
    setCurrentGameId(gameData.id || null);
    setCurrentScreen('gameplay');
    setShowLoadGameModal(false);
  };
  const handleSaveGameToFile = () => {
    if (storyHistory.length === 0) {
        setModalMessage({ show: true, title: 'Không Thể Lưu', content: 'Không có gì để lưu. Hãy bắt đầu cuộc phiêu lưu trước.', type: 'info' });
        return;
    }
    const gameState = {
        settings: gameSettings, storyHistory, currentStory, currentChoices: choices,
        chatHistoryForGemini, knowledgeBase, memories, 
        longTermMemories,
        coreMemories,
        savedAt: new Date().toISOString(), version: "5.5.0"
    };
    const jsonString = JSON.stringify(gameState, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const fileName = `${(gameSettings.theme || 'phieu-luu').replace(/[^a-z0-9]/gi, '_')}_${new Date().toISOString().slice(0, 10)}.json`;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setModalMessage({ show: true, title: 'Đã Lưu', content: `Game đã được lưu vào tệp "${fileName}".`, type: 'success' });
  };

  const handleLoadGameFromFile = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const text = e.target.result;
            const gameData = JSON.parse(text);
            if (!gameData.settings || !gameData.storyHistory) throw new Error("Tệp lưu không hợp lệ hoặc bị hỏng.");
            loadGame({ ...gameData, id: null });
            setModalMessage({ show: true, title: 'Tải Thành Công', content: `Đã tải game từ tệp "${file.name}".`, type: 'success' });
        } catch (error) {
            console.error("Error loading game from file:", error);
            setModalMessage({ show: true, title: 'Lỗi Tải Game', content: `Không thể tải game từ tệp: ${error.message}`, type: 'error' });
        } finally {
            event.target.value = null;
        }
    };
    reader.onerror = () => setModalMessage({ show: true, title: 'Lỗi Đọc Tệp', content: 'Không thể đọc tệp đã chọn.', type: 'error' });
    reader.readAsText(file);
  };

  // (MỚI V11.8.3) - CƠ CHẾ AUTO-SAVE (LƯU THEO LƯỢT)
  useEffect(() => {
    // Lưu tự động dứt điểm 1 lần sau mỗi lượt (khi AI trả lời xong hoặc khi người chơi vừa ra quyết định)
    // Triệt tiêu vòng lặp vô hạn bằng cách loại bỏ isSaving ra khỏi dependency
    if (currentScreen === 'gameplay' && currentGameId && !isLoading && storyHistory.length > 0) {
        console.log("Cập nhật tiến trình... Đang tự động lưu theo lượt...");
        saveGameProgress();
    }
    // Bỏ qua cảnh báo rules của React Hook vì chúng ta cố tình thiết kế cơ chế kích hoạt 1 chiều này
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storyHistory, isLoading, currentScreen, currentGameId]);

  const handleSaveSetupToFile = () => {
    const setupData = {
        settings: gameSettings,
        version: "1.0"
    };
    const jsonString = JSON.stringify(setupData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const fileName = `world_setup_${new Date().toISOString().slice(0, 10)}.json`;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setModalMessage({ show: true, title: 'Đã Lưu Thiết Lập', content: `Thiết lập thế giới đã được lưu vào tệp "${fileName}".`, type: 'success' });
  };

  const handleLoadSetupFromFile = (event) => {
    const fileInput = event.target;
    const file = fileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const text = e.target.result;
            const data = JSON.parse(text);
            
            let loadedSettings = null;
            // Kiểm tra định dạng mới { settings: ... }
            if (data.settings) {
                loadedSettings = data.settings;
            } 
            // Fallback cho định dạng cũ (file json chỉ chứa trực tiếp object settings)
            else if (data.theme !== undefined || data.characterName !== undefined || data.setting !== undefined) {
                loadedSettings = data;
            }

            if (loadedSettings) {
                setGameSettings(prev => ({...prev, ...loadedSettings}));
                setModalMessage({ show: true, title: 'Tải Thành Công', content: `Đã tải thiết lập thế giới từ tệp "${file.name}".`, type: 'success' });
            } else {
                throw new Error("Tệp không đúng định dạng thiết lập.");
            }
        } catch (error) {
            console.error("Error loading setup:", error);
            setModalMessage({ show: true, title: 'Lỗi Tải Tệp', content: `Không thể tải thiết lập: ${error.message}`, type: 'error' });
        } finally {
            fileInput.value = null; 
        }
    };
    reader.onerror = () => setModalMessage({ show: true, title: 'Lỗi Đọc Tệp', content: 'Không thể đọc tệp đã chọn.', type: 'error' });
    reader.readAsText(file);
  };

  // (MỚI) Bổ sung 2 hàm Lưu/Tải Luật Thế Giới bị thiếu cho Modal Tri Thức
  const handleSaveKnowledgeToFile = () => {
    const knowledgeData = knowledgeBase.worldKnowledge || [];
    const jsonString = JSON.stringify(knowledgeData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `world_rules_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setModalMessage({ show: true, title: 'Đã Lưu', content: `Luật thế giới đã được lưu.`, type: 'success' });
  };

  const handleLoadKnowledgeFromFile = (event) => {
    const fileInput = event.target;
    const file = fileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const text = e.target.result;
            const data = JSON.parse(text);
            if (Array.isArray(data)) {
                dispatchKnowledge({ type: 'SET_WORLD_KNOWLEDGE_FROM_FILE', payload: data });
                setModalMessage({ show: true, title: 'Tải Thành Công', content: `Đã tải luật thế giới từ tệp.`, type: 'success' });
            } else {
                throw new Error("Tệp không đúng định dạng mảng luật.");
            }
        } catch (error) {
            console.error("Error loading knowledge:", error);
            setModalMessage({ show: true, title: 'Lỗi Tải Tệp', content: `Không thể tải luật: ${error.message}`, type: 'error' });
        } finally {
            fileInput.value = null;
        }
    };
    reader.onerror = () => setModalMessage({ show: true, title: 'Lỗi Đọc Tệp', content: 'Không thể đọc tệp đã chọn.', type: 'error' });
    reader.readAsText(file);
  };

  const handleStartNewGame = () => {
    setStoryHistory([]);
    setCurrentStory('');
    setChoices([]);
    setChatHistoryForGemini([]);
    setMemories([]);
    setLongTermMemories([]);
    // [SỬA LỖI V10.0.1] - Khôi phục dòng bị xóa nhầm
    setCoreMemories([]); 
    
    // (THAY ĐỔI V9.0.0)
    dispatchKnowledge({ type: 'RESET_KNOWLEDGE' });
    setCurrentGameId(null);
    
    // (SỬA LỖI v10.0.9) Reset UI state để chống rò rỉ
    setCustomActionInput('');
    setShowCharacterInfoModal(false);
    setShowQuickLoreModal(false);
    setQuickLoreContent(null);
    setShowMemoryModal(false);
    setShowWorldKnowledgeModal(false);
    setShowEditXungHoModal(false);
    setEditingNpc(null);
    setShowSuggestedActionsModal(false);
    setSuggestedActionsList([]);
    // KẾT THÚC SỬA LỖI v10.0.9

    setGameSettings({ 
      theme: '', setting: '', 
      characterName: '', characterPersonality: PLAYER_PERSONALITIES[0], customCharacterPersonality: '', 
      characterGender: 'Không xác định', characterBackstory: '', preferredInitialSkill: '', 
      difficulty: 'Thường', difficultyDescription: '', allowNsfw: false, 
      initialWorldElements: [], useCharacterGoal: false, characterGoal: '', allowCustomActionInput: true,
      coreRules: [], // [SỬA LỖI V10.0.1] - Khôi phục dòng bị xóa nhầm
      // (MỚI) Reset state Đồng nhân
      isFanfiction: false,
      fanfictionIP: '',
      narratorStyle: 'Mặc định (Tùy AI)'
    });
    setCurrentScreen('setup');
  };

  const removePlayerStatusById = (statusId, statusName) => {
    // (THAY ĐỔI V9.0.0)
    dispatchKnowledge({ type: 'REMOVE_STATUS_BY_ID', payload: statusId });
    setStoryHistory(prev => [...prev, { 
        type: 'system', 
        content: `Trạng thái "${statusName}" đã được xóa thủ công.`, 
        id: crypto.randomUUID() 
    }]);
  };

  const handleRemoveSpecificEmotion = (npcName, emotionToRemove) => {
    setConfirmationModal({
        show: true,
        title: 'Xóa Cảm Xúc?',
        content: `Bạn có chắc muốn xóa cảm xúc "${emotionToRemove.emotion}" của ${npcName} không?`,
        onConfirm: () => {
            // (SỬA LỖI V10.0.13) - Sửa lỗi "dead code" bằng cách dùng dispatch
            dispatchKnowledge({ 
                type: 'REMOVE_SPECIFIC_EMOTION', 
                payload: { npcName, emotionToRemove } 
            });
            setModalMessage({ show: true, title: "Thành công", content: "Đã xóa cảm xúc.", type: "success" });
        },
        confirmText: "Xóa",
        cancelText: "Hủy"
    });
};

  const handleRemoveStatus = (status) => {
    if (!status || !status.id) return;
    setConfirmationModal({
        show: true,
        title: 'Xác Nhận Xóa Trạng Thái',
        content: `Bạn có chắc chắn muốn xóa trạng thái "${status.name}" không? Hành động này có thể ảnh hưởng đến diễn biến câu chuyện.`,
        onConfirm: () => removePlayerStatusById(status.id, status.name),
        confirmText: "Xóa Trạng Thái",
        cancelText: "Hủy"
    });
  };

  const handleRemoveNpcStatus = (npcName, statusName) => {
      dispatchKnowledge({ type: 'UPDATE_NPC_STATUS', payload: { npcName, removeStatusName: statusName } });
  };

  const handleDeleteNpc = (npcNameToDelete) => {
    setConfirmationModal({
        show: true,
        title: `Xác Nhận Xóa NPC`,
        content: `Bạn có chắc chắn muốn xóa vĩnh viễn "${npcNameToDelete}" khỏi thế giới không? Mọi thông tin về mối quan hệ và trạng thái liên quan cũng sẽ bị xóa.`,
        onConfirm: () => {
            // (THAY ĐỔI V9.0.0)
            dispatchKnowledge({ type: 'DELETE_NPC', payload: npcNameToDelete });
            setModalMessage({ show: true, title: "Thành Công", content: `Đã xóa NPC "${npcNameToDelete}".`, type: "success" });
        },
        confirmText: "Xóa Vĩnh Viễn",
        cancelText: "Hủy"
    });
  };

  const handleUpdateXungHo = (npcName, xungHoData) => {
    // (THAY ĐỔI V9.0.0)
    dispatchKnowledge({ type: 'UPDATE_XUNGHO', payload: { npcName, player: xungHoData.player, npc: xungHoData.npc } });
    setModalMessage({ show: true, title: "Thành Công", content: `Đã cập nhật xưng hô cho ${npcName}.`, type: "success" });
  };
  
  const handleSaveNpcDetails = (updatedData) => {
      const { Name, Description, Personality, Boundaries, Goal, Beliefs, Plan } = updatedData;

      if (!Name) {
          setModalMessage({ show: true, title: "Lỗi Lưu", content: "Không thể lưu thay đổi do thiếu Tên NPC.", type: "error" });
          return;
      }

      // Sử dụng LORE_UPDATE cho các trường văn bản đơn giản
      dispatchKnowledge({ type: 'LORE_UPDATE', payload: { Type: 'NPC', Name, Field: 'Description', NewValue: Description } });
      dispatchKnowledge({ type: 'LORE_UPDATE', payload: { Type: 'NPC', Name, Field: 'Personality', NewValue: Personality } });
      dispatchKnowledge({ type: 'LORE_UPDATE', payload: { Type: 'NPC', Name, Field: 'Boundaries', NewValue: Boundaries } });
      dispatchKnowledge({ type: 'LORE_UPDATE', payload: { Type: 'NPC', Name, Field: 'Goal', NewValue: Goal } });
      dispatchKnowledge({ type: 'LORE_UPDATE', payload: { Type: 'NPC', Name, Field: 'Beliefs', NewValue: Beliefs } });

      // Sử dụng UPDATE_NPC_FIELD cho Plan, vì nó có logic đặc biệt (tách chuỗi)
      dispatchKnowledge({ type: 'UPDATE_NPC_FIELD', payload: { name: Name, field: 'Plan', value: Plan } });

      setModalMessage({ show: true, title: "Thành Công", content: `Đã cập nhật chi tiết cho ${Name}.`, type: "success" });
      setShowEditNpcModal(false);
  };

  const restartGame = () => {
    setConfirmationModal({
        show: true, title: 'Bắt Đầu Lại?', content: 'Lưu tiến trình hiện tại trước khi bắt đầu lại?',
        onConfirm: async () => { 
            if (currentGameId) await saveGameProgress();
            handleStartNewGame();
        },
        onCancel: () => handleStartNewGame(),
        confirmText: 'Lưu và Bắt đầu lại', cancelText: 'Bắt đầu lại (Không lưu)'
    });
  };

  const goHome = () => {
    if (currentScreen === 'gameplay' && storyHistory.length > 0) { 
         setConfirmationModal({
            show: true, title: 'Về Trang Chủ?', content: 'Lưu tiến trình game trước khi về trang chủ?',
            onConfirm: async () => {
                if (currentGameId) await saveGameProgress();
                setCurrentScreen('initial');
            },
            onCancel: () => setCurrentScreen('initial'),
        confirmText: 'Lưu và Về Home', cancelText: 'Về Home (Không lưu)'
    });
} else setCurrentScreen('initial');
};

const formatStoryText = useCallback((textRaw) => {
    if (!textRaw) return null;

    let safeRaw = textRaw;

    // --- (FIX V15.7) LÀM SẠCH NGOẶC KÉP CẢN ĐƯỜNG ---
    // Đề phòng AI lanh chanh đổi ngoặc thẳng thành ngoặc cong thông minh làm gãy Regex
    safeRaw = safeRaw.replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'");

    // --- (MỚI) TRÍCH XUẤT VÀ THAY THẾ TẤT CẢ SCENE HEADER THÀNH BLOCK ---
    const sceneHeaders = [];
    const extractHeaderRegex = /(?:\*+)?\[\s*SCENE_HEADER\s*:\s*(.*?)\s*\](?:\*+)?/gi;

    safeRaw = safeRaw.replace(extractHeaderRegex, (match, content) => {
        const headerData = parseKeyValueString(content);
        sceneHeaders.push(headerData);
        return `\n\n__SCENE_HEADER_BLOCK_${sceneHeaders.length - 1}__\n\n`;
    });
    // -------------------------------------------------------------------------------

    // --- (FIX V12.2.4) LƯỚI LỌC MỎ NEO - SỨC CHỊU ĐỰNG TỐI ĐA ---
    if (!/\[\s*INTERLUDE/i.test(safeRaw)) {
        // (FIX LỖI BĂNG HÌNH NUỐT TIMESTAMP V13.9) Đồng bộ lưới ngắt thời gian
        const safeFallbackRegex = /(?:\n\s*)(["'*]*)(Trong khi đó|Cùng lúc đó|Ở một nơi khác|Tại một nơi khác|Mặt khác|(?:Tại|Ở)[^\n]+?\.\.\.)(["'*]*)(?:,\s*|\s+|-|\n)([\s\S]*?)(?=\n\s*(?:["'*]*)(?:\d{1,2}:\d{2}|\d{1,2}h|Thứ\s+|Sáng|Trưa|Chiều|Tối|Ngày|Đêm|Hôm|Đến|Trở lại|Về phần|Bên phía|Lúc này|Bấy giờ|Tuy nhiên|Sau đó|Sau khi|Thoắt cái|Nháy mắt|Chớp mắt|Thoáng chốc|Không lâu sau|(?:Vài|Một|Mấy|Nửa)\s+(?:lát|lúc|chốc|giây|phút|giờ|tiếng|canh|ngày|đêm|tuần|tháng|năm|thập kỷ|thế kỷ)|Mùa\s+(?:xuân|hạ|thu|đông)|\*\*\*)|(?:\n\s*\d+\.)|\n\s*--- LỰA CHỌN ---|\n\s*\n|$)/gi;
        
        safeRaw = safeRaw.replace(safeFallbackRegex, (match, openQuote, trigger, closeQuote, content) => {
            let autoType = "Daily";
            const lowerContent = (trigger + " " + content).toLowerCase();
            
            if (/(đỏ mặt|rung động|khoái cảm|rên rỉ|nóng ran|nhạy cảm|mơn trớn|tương tư|nhớ nhung|kẹp chặt|hơi thở dồn dập)/i.test(lowerContent)) {
                autoType = "Romance";
            } else if (/(mạng xã hội|facebook|zalo|tin đồn|bàn tán|xôn xao|group|diễn đàn|bài viết|confession|bức ảnh|tin nhắn)/i.test(lowerContent)) {
                autoType = "Rumor";
            } else if (/(vụ án|sát nhân|chất kích thích|tội phạm|giết|máu|âm mưu|nguy hiểm|sát khí|cảnh sát)/i.test(lowerContent)) {
                autoType = "Danger";
            } else if (/(bí ẩn|manh mối|không rõ)/i.test(lowerContent)) {
                autoType = "Mystery";
            }

            return `\n\n[INTERLUDE: Type="${autoType}"]\n${openQuote}${trigger}${closeQuote}\n${content.trim()}\n[/INTERLUDE]\n\n`;
        });
    }

    // --- TÁCH BLOCK VÀ ĐỌC THAM SỐ TYPE (BAO DUNG VỚI MỌI LỖI AI) ---
    const interludes = [];
    // (FIX V15.8) REGEX TUYỆT ĐỐI: Chống lồng ghép Băng hình và bao dung lỗi quên dấu hai chấm (VD: [INTERLUDE Type=Daily])
    const extractInterludeRegex = /(?:\*+)?\[\s*INTERLUDE\s*(?:[:\s]*Type\s*=\s*["']?([^"'\]]+)["']?\s*)?\](?:\*+)?([\s\S]*?)(?:(?:\*+)?\[\s*\/\s*INTERLUDE\s*\](?:\*+)?|(?:\*+)?<\/\s*INTERLUDE\s*>(?:\*+)?|\n\s*\/?INTERLUDE\s*\]?|(?=\n\s*--- LỰA CHỌN)|(?=\n\s*\d+\.\s)|(?=(?:\*+)?\[\s*INTERLUDE)|$)/gi;

    let textWithPlaceholders = safeRaw.replace(extractInterludeRegex, (match, type, content) => {
        interludes.push({
            type: (type || 'Daily').trim(), 
            content: content.trim()
        });
        return `\n\n__INTERLUDE_BLOCK_${interludes.length - 1}__\n\n`; 
    });

    const text = processNarration(textWithPlaceholders);

    const processLine = (lineContent) => {
        let segments = [{ type: 'text', content: lineContent }];
        const allLoreEntries = [];
        if (knowledgeBase) {
            const allLoreCategories = ['npcs', 'items', 'locations', 'inventory', 'playerSkills', 'playerStatus', 'titles'];
            allLoreCategories.forEach(category => {
                (knowledgeBase[category] || []).forEach(loreItem => {
                    const itemName = loreItem.Name || loreItem.name || loreItem.title; 
                    if (itemName && itemName.trim() !== "") allLoreEntries.push({ name: itemName.trim(), category, originalItem: loreItem });
                });
            });
        }
        allLoreEntries.sort((a, b) => b.name.length - a.name.length);

        allLoreEntries.forEach(entry => {
            const { name: loreName, category, originalItem } = entry;
            const newSegments = [];
            segments.forEach(segment => {
                if (segment.type === 'text') {
                    const regex = new RegExp(`(\\b${loreName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b)`, 'gi');
                    const parts = segment.content.split(regex);
                    for (let i = 0; i < parts.length; i++) {
                        if (parts[i].toLowerCase() === loreName.toLowerCase()) newSegments.push({ type: 'lore', text: parts[i], category, originalItem });
                        else if (parts[i] !== "") newSegments.push({ type: 'text', content: parts[i] });
                    }
                } else newSegments.push(segment);
            });
            segments = newSegments;
        });
        
        return segments.map((segment, index) => {
            if (segment.type === 'text') {
                let formattedSegment = segment.content;
                formattedSegment = formattedSegment.replace(/(?<!\w)\*([^*]+)\*(?!\w)/g, '<em class="text-amber-300 italic">"$1"</em>'); 
                return <span key={`segment-${index}`} dangerouslySetInnerHTML={{ __html: formattedSegment }} />;
            } else if (segment.type === 'lore') {
                return <span key={`lore-${segment.originalItem.id}-${index}`} className="text-cyan-400 hover:text-cyan-300 underline cursor-pointer font-semibold transition-colors" onClick={(e) => { e.stopPropagation(); openQuickLoreModal(segment.originalItem, segment.category); }}>{segment.text}</span>;
            }
            return null; 
        });
    };

    // Hàm Helper Render UI cho Scene Header
    const renderSceneHeader = (headerData, index, isInterlude = false) => {
        return (
            <div key={`header-${index}`} className={`flex flex-col items-center ${index === 0 && !isInterlude ? 'mb-6 mt-2' : 'my-8'} relative w-full`}>
                <div className="absolute top-1/2 left-0 w-full h-[1px] bg-gray-600/40 -z-10"></div>
                <span className={`bg-[#0B0F19] px-4 text-[10px] font-bold tracking-[0.3em] uppercase mb-4 z-10 ${index === 0 && !isInterlude ? 'text-gray-500' : 'text-indigo-400'}`}>
                    {index === 0 && !isInterlude ? 'Diễn biến câu chuyện' : 'Chuyển Cảnh'}
                </span>
                
                <div className={`flex flex-wrap justify-center gap-2 md:gap-3 py-3 px-4 rounded-xl border shadow-lg ${lightMode ? 'bg-white/80 border-gray-300' : 'bg-black/40 border-[#2E3C56]/80 backdrop-blur-md'}`}>
                    {headerData.Time && (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-900/20 border border-amber-500/30 text-amber-300/90 text-[11px] font-bold shadow-[0_0_10px_rgba(245,158,11,0.1)]">
                            <span className="text-sm">⏳</span> {headerData.Time}
                        </div>
                    )}
                    {headerData.Date && (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-900/20 border border-orange-500/30 text-orange-300/90 text-[11px] font-bold shadow-[0_0_10px_rgba(249,115,22,0.1)]">
                            <span className="text-sm">📅</span> {headerData.Date}
                        </div>
                    )}
                    {headerData.Location && (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-900/20 border border-rose-500/30 text-rose-300/90 text-[11px] font-bold shadow-[0_0_10px_rgba(244,63,94,0.1)]">
                            <span className="text-sm">📍</span> {headerData.Location}
                        </div>
                    )}
                    {headerData.Weather && (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sky-900/20 border border-sky-500/30 text-sky-300/90 text-[11px] font-bold shadow-[0_0_10px_rgba(14,165,233,0.1)]">
                            <span className="text-sm">🌤️</span> {headerData.Weather}
                        </div>
                    )}
                    {headerData.Atmosphere && (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-900/20 border border-emerald-500/30 text-emerald-300/90 text-[11px] font-bold shadow-[0_0_10px_rgba(16,185,129,0.1)]">
                            <span className="text-sm">🍃</span> {headerData.Atmosphere}
                        </div>
                    )}
                </div>
            </div>
        );
    };

    const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim() !== '').map((paragraph, pIndex) => {
        
        // 0. KIỂM TRA SCENE HEADER BÊN NGOÀI BĂNG HÌNH
        const headerMatch = paragraph.match(/__SCENE_HEADER_BLOCK_(\d+)__/);
        if (headerMatch) {
            const headerIndex = parseInt(headerMatch[1], 10);
            return renderSceneHeader(sceneHeaders[headerIndex], headerIndex, false);
        }

        // 1. KIỂM TRA KHUNG BĂNG HÌNH CÓ CHỨA SCENE HEADER KHÔNG
        const interludeMatch = paragraph.match(/__INTERLUDE_BLOCK_(\d+)__/);
        if (interludeMatch) {
            const interludeIndex = parseInt(interludeMatch[1], 10);
            const interludeData = interludes[interludeIndex];
            
            // Render từng dòng bên trong khung Interlude, soi xét xem có Scene Header nào trà trộn không
            const processedInterludeLines = interludeData.content.split('\n').filter(l => l.trim() !== '').map((line, lIdx) => {
                const innerHeaderMatch = line.match(/__SCENE_HEADER_BLOCK_(\d+)__/);
                if (innerHeaderMatch) {
                    const hIdx = parseInt(innerHeaderMatch[1], 10);
                    return renderSceneHeader(sceneHeaders[hIdx], hIdx, true);
                }

                return (
                    <React.Fragment key={`int-line-${lIdx}`}>
                        {processLine(line)}
                        {lIdx < interludeData.content.split('\n').length - 1 && <br />}
                    </React.Fragment>
                );
            });

            // --- GIAI ĐOẠN 3: LÊN UI RIÊNG CHO BĂNG HÌNH MXH ---
            const isRumor = interludeData.type?.toLowerCase() === 'rumor';
            
            let rumorIcon = '📱';
            let rumorText = 'CỘNG ĐỒNG MẠNG';
            const style = gameSettings.narratorStyle;

            if (style === 'Kiếm Hiệp / Cổ Đại' || style === 'Đông Phương Huyền Huyễn') {
                rumorIcon = '📜';
                rumorText = 'TIN ĐỒN GIANG HỒ';
            } else if (style === 'Tây Phương Kỳ Huyễn (Fantasy)') {
                rumorIcon = '🍻';
                rumorText = 'TIN TỨC QUÁN TRỌ';
            } else if (style === 'Lịch Sử Quân Sự') {
                rumorIcon = '⛺';
                rumorText = 'TÌNH BÁO QUÂN DOANH';
            } else if (style !== 'Đô Thị Hiện Đại') {
                rumorIcon = '🗣️';
                rumorText = 'LỜI ĐỒN ĐẠI';
            }

            return (
                <div key={`p-${pIndex}`} className={`my-8 ${isRumor ? 'bg-[#161B29] p-5 rounded-2xl border border-blue-500/30 relative mt-10 shadow-[0_5px_20px_rgba(59,130,246,0.1)]' : ''}`}>
                    {isRumor && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-900/80 border border-blue-500/50 text-blue-200 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest flex items-center gap-1.5 shadow-md backdrop-blur-md whitespace-nowrap">
                            <span className="text-[14px] -mt-0.5">{rumorIcon}</span> {rumorText}
                        </div>
                    )}
                    
                    {!isRumor && (
                        <div className="flex items-center justify-center gap-3 mb-5 opacity-40">
                            <span className="w-12 h-[1px] bg-gradient-to-r from-transparent to-gray-400"></span>
                            <span className="text-gray-400 text-[10px] tracking-[0.3em]">✦ ✦ ✦</span>
                            <span className="w-12 h-[1px] bg-gradient-to-l from-transparent to-gray-400"></span>
                        </div>
                    )}
                    
                    <div className={`italic text-gray-300 leading-relaxed ${isRumor ? 'pt-1' : 'px-4 md:px-8 border-l-2 border-gray-600/30'}`} style={{ fontSize: `${fontSize}px` }}>
                        {processedInterludeLines}
                    </div>
                    
                    {!isRumor && (
                        <div className="flex items-center justify-center gap-3 mt-5 opacity-40">
                            <span className="w-12 h-[1px] bg-gradient-to-r from-transparent to-gray-400"></span>
                            <span className="text-gray-400 text-[10px] tracking-[0.3em]">✦ ✦ ✦</span>
                            <span className="w-12 h-[1px] bg-gradient-to-l from-transparent to-gray-400"></span>
                        </div>
                    )}
                </div>
            );
        }

        // 3. Render đoạn văn bản cốt truyện bình thường
        return (
            <p key={`p-${pIndex}`} className="mb-4 leading-relaxed">
                {paragraph.split('\n').filter(line => line.trim() !== '').map((line, lineIndex) => (
                    <React.Fragment key={`line-${lineIndex}`}>
                        {processLine(line)}
                        {lineIndex < paragraph.split('\n').length - 1 && <br />} 
                    </React.Fragment>
                ))}
            </p>
        );
    });

    return <>{paragraphs}</>;
}, [knowledgeBase, openQuickLoreModal, fontSize, gameSettings.narratorStyle, lightMode]); // Thêm lightMode vào dependency array để cập nhật UI Sáng/Tối

if (!isAuthReady) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4">
        <div className="text-2xl animate-pulse">Đang tải và xác thực...</div>
      </div>
    );
  }
  
  return (
    <div className="font-['Arial',_sans-serif] text-white">
      {currentScreen === 'initial' && <InitialScreen onStartNewGame={handleStartNewGame} setShowLoadGameModal={setShowLoadGameModal} savedGames={savedGames} apiKeyStatus={apiKeyStatus} userId={userId} setInputApiKey={setInputApiKey} apiKeys={apiKeys} setShowApiModal={setShowApiModal} apiMode={apiMode} setShowUpdateLogModal={setShowUpdateLogModal} handleLoadGameFromFile={handleLoadGameFromFile} />}
      {currentScreen === 'setup' && <GameSetupScreen goHome={goHome} gameSettings={gameSettings} handleInputChange={handleInputChange} initializeGame={initializeGame} isLoading={isLoading} apiKeys={apiKeys} setInputApiKey={setInputApiKey} setShowApiModal={setShowApiModal} handleFetchSuggestions={handleFetchSuggestions} isFetchingSuggestions={isFetchingSuggestions} handleGenerateBackstory={handleGenerateBackstory} isGeneratingContent={isGeneratingContent} apiMode={apiMode} handleGenerateDifficultyDescription={handleGenerateDifficultyDescription} isGeneratingDifficultyDesc={isGeneratingDifficultyDesc} addInitialWorldElement={addInitialWorldElement} removeInitialWorldElement={removeInitialWorldElement} handleInitialElementChange={handleInitialElementChange} handleGenerateInitialElementDescription={handleGenerateInitialElementDescription} isGeneratingInitialElementDesc={isGeneratingInitialElementDesc} handleGenerateGoal={handleGenerateGoal} isGeneratingGoal={isGeneratingGoal} handleGenerateCharacterName={handleGenerateCharacterName} isGeneratingCharacterName={isGeneratingCharacterName} handleGenerateInitialSkill={handleGenerateInitialSkill} isGeneratingInitialSkill={isGeneratingInitialSkill} handleSaveSetupToFile={handleSaveSetupToFile} handleLoadSetupFromFile={handleLoadSetupFromFile} addCoreRule={addCoreRule} updateCoreRule={updateCoreRule} deleteCoreRule={deleteCoreRule} handleAutoGenerateSetup={handleAutoGenerateSetup} isAutoGeneratingSetup={isAutoGeneratingSetup} />}
      {currentScreen === 'gameplay' && <GameplayScreen goHome={goHome} gameSettings={gameSettings} restartGame={restartGame} storyHistory={storyHistory} isLoading={isLoading} currentStory={currentStory} choices={choices} handleChoice={handleChoice} formatStoryText={formatStoryText} customActionInput={customActionInput} setCustomActionInput={setCustomActionInput} handleCustomAction={handleCustomAction} knowledgeBase={knowledgeBase} setShowCharacterInfoModal={setShowCharacterInfoModal} handleGenerateSuggestedActions={handleGenerateSuggestedActions} isGeneratingSuggestedActions={isGeneratingSuggestedActions} isSaving={isSaving} setShowMemoryModal={setShowMemoryModal} setShowWorldKnowledgeModal={setShowWorldKnowledgeModal} finalPersonality={finalPersonality} handleSaveGameToFile={handleSaveGameToFile} handleRemoveStatus={handleRemoveStatus} fontSize={fontSize} setFontSize={setFontSize} lightMode={lightMode} setLightMode={setLightMode} setShowAuditModal={setShowAuditModal} />}
      {showApiModal && <ApiSetupModal 
        inputApiKey={inputApiKey} setInputApiKey={setInputApiKey} 
        apiKeyStatus={apiKeyStatus} saveApiKey={saveApiKey} testApiKey={testApiKey} 
        isLoading={isLoading} setShowApiModal={setShowApiModal} apiKeys={apiKeys} 
        setApiKeyStatus={setApiKeyStatus} apiMode={apiMode} setApiMode={setApiMode} 
        setModalMessage={setModalMessage} selectedModel={selectedModel} setSelectedModel={setSelectedModel}
        proxySettings={proxySettings} setProxySettings={setProxySettings} testProxy={testProxy} loadProxyModels={loadProxyModels}
      />}
      
      {showUpdateLogModal && <UpdateLogModal show={showUpdateLogModal} onClose={() => setShowUpdateLogModal(false)} changelog={changelogData.slice(0, 3)} />}
      <AuditRadarModal show={showAuditModal} onClose={() => setShowAuditModal(false)} onScan={handleAuditMissingTags} isAuditing={isAuditing} />

      {showLoadGameModal && <LoadGameModal savedGames={savedGames} loadGame={loadGame} setShowLoadGameModal={setShowLoadGameModal} setConfirmationModal={setConfirmationModal} userId={userId} setModalMessage={setModalMessage} />}
      {showCharacterInfoModal && <CharacterInfoModal coreMemories={coreMemories} knowledge={knowledgeBase} coreRules={gameSettings.coreRules || []} show={showCharacterInfoModal} onClose={() => setShowCharacterInfoModal(false)} characterName={gameSettings.characterName} finalPersonality={finalPersonality} handleRemoveStatus={handleRemoveStatus} handleRemoveNpcStatus={handleRemoveNpcStatus} handleRemoveSpecificEmotion={handleRemoveSpecificEmotion} handleDeleteNpc={handleDeleteNpc} setEditingNpc={setEditingNpc} setShowEditXungHoModal={setShowEditXungHoModal} setShowEditNpcModal={setShowEditNpcModal} onEditGenericLore={handleEditGenericLoreClick} onDeleteGenericLore={handleDeleteGenericLoreClick} openQuickLoreModal={openQuickLoreModal} />}
      <EditXungHoModal show={showEditXungHoModal} onClose={() => setShowEditXungHoModal(false)} npc={editingNpc} onSave={handleUpdateXungHo} />
      <EditNpcModal 
        show={showEditNpcModal} 
        onClose={() => setShowEditNpcModal(false)} 
        npc={editingNpc} 
        onSave={handleSaveNpcDetails} 
        isGeneratingLore={isGeneratingLore}
        onAiGenerate={async (data) => {
            const newLore = await handleGenerateNpcLore(data, storyHistory, memories);
            if (newLore && setEditingNpc) {
                setEditingNpc(prev => ({ ...prev, ...newLore }));
                setModalMessage({ show: true, title: "Hoàn tất", content: "AI đã viết xong hồ sơ nhân vật!", type: "success" });
            }
        }}
      />
      {/* --- (MỚI GIAI ĐOẠN 2) RENDER EDIT LORE MODAL --- */}
      <EditGenericLoreModal
        show={showEditGenericLoreModal}
        onClose={() => setShowEditGenericLoreModal(false)}
        item={editingGenericLore}
        category={editGenericLoreCategory}
        onSave={handleSaveGenericLore}
        isGenerating={isGeneratingGenericLore}
        onAiGenerate={async (data) => {
            const newLore = await handleGenerateGenericLore(data, editGenericLoreCategory, storyHistory, memories);
            if (newLore && setEditingGenericLore) {
                setEditingGenericLore(prev => ({ ...prev, ...newLore }));
                setModalMessage({ show: true, title: "Hoàn tất", content: "AI đã nâng cấp mô tả thành công!", type: "success" });
            }
        }}
      />
      {showQuickLoreModal && <QuickLoreModal loreItem={quickLoreContent} show={showQuickLoreModal} onClose={() => setShowQuickLoreModal(false)} />}
      
      {/* [BƯỚC 1.2 - MẢNH 3] TRUYỀN PROPS THẾ GIỚI VÀO MEMORY MODAL VÀ HÀM XÓA */}
      {showMemoryModal && <MemoryModal 
        show={showMemoryModal} 
        onClose={() => setShowMemoryModal(false)} 
        memories={memories} 
        worldEvents={knowledgeBase.worldEvents} 
        togglePinMemory={togglePinMemory} 
        clearAllMemories={clearAllMemories} 
        handleDeleteMemory={handleDeleteMemory} 
        handleDeleteWorldEvent={handleDeleteWorldEvent}
        handleUpgradeMemory={handleUpgradeMemory} 
        handleAddManualMemory={handleAddManualMemory} 
        handleEditMemory={handleEditMemory} 
        handleSummarizeUnpinnedMemories={handleSummarizeUnpinnedMemories} 
        isSummarizingMemories={isSummarizingMemories} 
      />}
      
      {/* --- (MỚI GIAI ĐOẠN 1.3) CẬP NHẬT TRUYỀN PROPS CHO TỪ ĐIỂN --- */}
      {showWorldKnowledgeModal && <WorldKnowledgeModal 
        show={showWorldKnowledgeModal} onClose={() => setShowWorldKnowledgeModal(false)} 
        worldKnowledge={knowledgeBase.worldKnowledge} encyclopedia={knowledgeBase.encyclopedia} 
        addRule={addWorldKnowledge} updateRule={updateWorldKnowledge} toggleRule={toggleWorldKnowledge} deleteRule={deleteWorldKnowledge} handleSaveKnowledgeToFile={handleSaveKnowledgeToFile} handleLoadKnowledgeFromFile={handleLoadKnowledgeFromFile} 
        addEncyclopediaEntry={addEncyclopediaEntry} updateEncyclopediaEntry={updateEncyclopediaEntry} deleteEncyclopediaEntry={deleteEncyclopediaEntry} handleSaveEncyclopediaToFile={handleSaveEncyclopediaToFile} handleLoadEncyclopediaFromFile={handleLoadEncyclopediaFromFile} 
        isFanfiction={gameSettings.isFanfiction} fanfictionIP={gameSettings.fanfictionIP} onUpdateFanfictionIP={(newIP) => setGameSettings(prev => ({...prev, fanfictionIP: newIP}))} onToggleFanfiction={() => setGameSettings(prev => ({...prev, isFanfiction: !prev.isFanfiction}))} 
      />}   
      {/* ----------------------------------------------------------- */}

      <SuggestionsModal show={showSuggestionsModal.show} title={showSuggestionsModal.title || "✨ Gợi Ý"} suggestions={showSuggestionsModal.suggestions} isLoading={showSuggestionsModal.isLoading} onSelect={(suggestion) => { if (showSuggestionsModal.fieldType) setGameSettings(prev => ({ ...prev, [showSuggestionsModal.fieldType]: suggestion })); }} onClose={() => setShowSuggestionsModal({ show: false, fieldType: null, suggestions: [], isLoading: false, title: '' })} />
      <SuggestedActionsModal show={showSuggestedActionsModal} suggestions={suggestedActionsList} isLoading={isGeneratingSuggestedActions} onSelect={(action) => { setCustomActionInput(action); setShowSuggestedActionsModal(false); }} onClose={() => setShowSuggestedActionsModal(false)} />
      <MessageModal show={modalMessage.show} title={modalMessage.title} content={modalMessage.content} type={modalMessage.type} onClose={() => setModalMessage({ show: false, title: '', content: '', type: 'info' })} />
      <ConfirmationModal show={confirmationModal.show} title={confirmationModal.title} content={confirmationModal.content} onConfirm={confirmationModal.onConfirm} onCancel={confirmationModal.onCancel} confirmText={confirmationModal.confirmText} cancelText={confirmationModal.cancelText} setConfirmationModal={setConfirmationModal} />
    </div>
  );
};

export default App;