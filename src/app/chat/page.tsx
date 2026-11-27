"use client";

import * as React from "react";
import {
  Sparkles,
  Send,
  ShieldCheck,
  BookOpen,
  AlertTriangle,
  Loader2,
  Stethoscope,
  CheckCircle2,
  Zap,
  MapPin,
  ClipboardList,
  RotateCcw,
  Printer,
  ArrowRight,
  Building2,
  ExternalLink,
  Copy,
  Check,
  ZoomIn,
  X,
  HeartHandshake,
  Hand,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

/* ============================================================================
   CẤU HÌNH LIÊN KẾT SỔ TAY Y VĂN NOTEBOOKLM (Bạn có thể dán link NotebookLM riêng của bạn vào đây)
============================================================================ */
const NOTEBOOK_LM_URL =
  process.env.NEXT_PUBLIC_NOTEBOOKLM_URL || "https://notebooklm.google.com/";

/* ============================================================================
   1. TỪ ĐIỂN GIẢI PHẪU HUYỆT VỊ CHUẨN WHO & TỰ ĐỘNG NỘI SUY MỐC ĐỐT SỐNG
============================================================================ */
type PartImageKey =
  | "face"
  | "sideface"
  | "back1"
  | "upper"
  | "hand"
  | "lower"
  | "front1";

const BODY_PART_IMAGES: Record<PartImageKey, { src: string; title: string }> = {
  face: { src: "/body/face.jpg", title: "Vùng Đầu & Mặt Chính Diện" },
  sideface: { src: "/body/sideface.jpg", title: "Vùng Đầu Mặt Nghiêng & Quanh Tai" },
  back1: { src: "/body/back1jpg.jpg", title: "Vùng Cổ Gáy, Lưng & Cột Sống" },
  upper: { src: "/body/upper.jpg", title: "Vùng Vai, Khuỷu & Cẳng Tay" },
  hand: { src: "/body/bantay.jpg", title: "Vùng Cổ Tay & Bàn Tay" },
  lower: { src: "/body/lower.jpg", title: "Vùng Hông, Đùi, Cẳng Chân & Bàn Chân" },
  front1: { src: "/body/Front1.jpg", title: "Vùng Ngực & Bụng (Thượng - Hạ Vị)" },
};

interface PartAcupoint {
  code: string;
  name: string;
  meridian: string;
  partKey: PartImageKey;
  x: number;
  y: number;
  bilateral?: boolean;
  landmarkLabel?: string;
  roleInTreatment: string;
  guide: string;
  fingerMeasure: string;
  electroProtocol: string;
  acupressureGuide: string;
}

const PART_ACUPOINTS: PartAcupoint[] = [
  // ĐẦU MẶT & QUANH TAI
  { code: "GV20", name: "Bách Hội", meridian: "Mạch Đốc (WHO GV20)", partKey: "face", x: 50, y: 12, landmarkLabel: "Giao điểm đỉnh đầu & trục nối 2 đỉnh tai", roleInTreatment: "Thăng dương cử hãm, định thần chí, trị đau đầu & mất ngủ", guide: "Chính giữa đỉnh đầu, giao điểm đường dọc giữa đầu và đường nối hai đỉnh vành tai.", fingerMeasure: "Gấp hai vành tai ra trước, từ hai đỉnh tai kéo thẳng lên gặp nhau ở chính giữa đỉnh đầu.", electroProtocol: "Không mắc điện châm qua đỉnh đầu; chỉ day ấn nhẹ.", acupressureGuide: "Dùng đầu ngón tay giữa day tròn êm dịu tại chỗ 1 - 2 phút." },
  { code: "EX-HN3", name: "Ấn Đường", meridian: "Kỳ Huyệt (WHO EX-HN3)", partKey: "face", x: 50, y: 38, landmarkLabel: "Chính giữa hai đầu chân mày", roleInTreatment: "An thần định chí, giảm đau đầu vùng trán, thông mũi xoang", guide: "Điểm chính giữa đường nối hai đầu trong lông mày.", fingerMeasure: "Đặt ngón trỏ ngay điểm lõm chính giữa hai đầu chân mày.", electroProtocol: "Châm véo da hướng xuống 0.3 thốn.", acupressureGuide: "Miết nhẹ từ giữa hai mày lên trán 30 lần." },
  { code: "GB14", name: "Dương Bạch", meridian: "Kinh Đởm (WHO GB14)", partKey: "face", x: 36, y: 30, bilateral: true, landmarkLabel: "Trên lông mày 1 thốn thẳng con ngươi", roleInTreatment: "Phục hồi cơ trán & nhắm kín mắt trong Liệt dây VII", guide: "Nhìn thẳng, thẳng trên đồng tử mắt, cách bờ trên lông mày 1 thốn.", fingerMeasure: "Đặt ngang 1 đốt ngón cái sát phía trên chính giữa lông mày.", electroProtocol: "Điện châm xung thưa 2 - 4 Hz nhẹ nhàng.", acupressureGuide: "Ấn giữ êm bằng đầu ngón trỏ 45 giây." },
  { code: "BL2", name: "Toán Trúc", meridian: "Kinh Bàng Quang (WHO BL2)", partKey: "face", x: 43, y: 38, bilateral: true, landmarkLabel: "Chỗ lõm đầu trong chân mày", roleInTreatment: "Khu phong minh mục, giảm nhức mỏi mắt & liệt mặt", guide: "Chỗ lõm ngay đầu trong chân mày, thẳng trên góc mắt trong.", fingerMeasure: "Sờ ngay hõm xương nhỏ ở đầu trong lông mày.", electroProtocol: "Châm ngang dưới da 0.3 thốn (Tuyệt đối cấm cứu nóng).", acupressureGuide: "Hai ngón cái ấn nhẹ vào hai đầu chân mày day tròn 1 phút." },
  { code: "ST2", name: "Tứ Bạch", meridian: "Kinh Vị (WHO ST2)", partKey: "face", x: 37, y: 48, bilateral: true, landmarkLabel: "Hõm xương gò má dưới đồng tử 1 thốn", roleInTreatment: "Phục hồi cơ vòng mi dưới, giảm giật mí mắt", guide: "Nhìn thẳng, thẳng dưới đồng tử 1 thốn tại hõm lỗ dưới ổ mắt.", fingerMeasure: "Từ bờ dưới hốc mắt đo xuống bề ngang 1 ngón cái, sờ thấy hõm nhỏ trên xương gò má.", electroProtocol: "Châm nông 0.2 thốn, không đâm sâu vào lỗ dưới ổ mắt.", acupressureGuide: "Dùng ngón áp út day tròn nhẹ nhàng 1 phút." },
  { code: "LI20", name: "Nghinh Hương", meridian: "Kinh Đại Trường (WHO LI20)", partKey: "face", x: 43, y: 58, bilateral: true, landmarkLabel: "Rãnh mũi - má ngang chân cánh mũi", roleInTreatment: "Thông khiếu mũi xoang, chỉnh lệch rãnh mũi má", guide: "Tại rãnh mũi - má, ngang mức điểm giữa bờ ngoài cánh mũi.", fingerMeasure: "Đặt hai ngón trỏ sát hai bên chân cánh mũi nơi có rãnh cười.", electroProtocol: "Châm xiên dọc rãnh mũi má 0.3 thốn.", acupressureGuide: "Chà dọc hai bên sống mũi xuống cánh mũi cho ấm nóng 30 lần." },
  { code: "GV26", name: "Nhân Trung", meridian: "Mạch Đốc (WHO GV26)", partKey: "face", x: 50, y: 65, landmarkLabel: "1/3 trên rãnh Nhân trung dưới mũi", roleInTreatment: "Tỉnh thần khai khiếu, chỉnh lệch nhân trung", guide: "Điểm nối 1/3 trên và 2/3 dưới của rãnh Nhân trung.", fingerMeasure: "Chia rãnh dưới mũi làm 3 phần, bấm vào điểm 1/3 phía trên gần gốc mũi.", electroProtocol: "Bấm hoặc châm chếch lên 0.2 thốn.", acupressureGuide: "Dùng đầu ngón cái bấm hướng lên gốc mũi 20 giây." },
  { code: "ST4", name: "Địa Thương", meridian: "Kinh Vị (WHO ST4)", partKey: "face", x: 39, y: 72, landmarkLabel: "Cách khóe miệng 0.4 thốn ra ngoài", roleInTreatment: "Chủ huyệt chỉnh méo miệng trong Liệt dây thần kinh VII", guide: "Cách khóe miệng 0.4 thốn ra phía ngoài.", fingerMeasure: "Từ khóe mép đo ngang ra ngoài khoảng 1cm.", electroProtocol: "Châm ngang hướng Giáp Xa; điện châm tần số thấp 2 - 4 Hz.", acupressureGuide: "Ấn day nhẹ và vuốt nâng khóe miệng hướng chéo lên tai 20 lần." },
  { code: "EX-HN5", name: "Thái Dương", meridian: "Kỳ Huyệt (WHO EX-HN5)", partKey: "sideface", x: 39, y: 43, landmarkLabel: "Hõm sau đuôi mày & đuôi mắt 1 thốn", roleInTreatment: "Sơ phong thanh nhiệt, giảm đau nửa đầu & căng thẳng", guide: "Chỗ lõm phía sau điểm giữa đoạn nối đuôi lông mày và đuôi mắt khoảng 1 thốn.", fingerMeasure: "Từ điểm giữa đuôi mày - đuôi mắt lùi ra sau 1 bề ngang ngón cái, sờ thấy hõm mềm.", electroProtocol: "Day bấm hoặc châm nông 0.3 thốn.", acupressureGuide: "Hai ngón cái đặt vào hai hõm thái dương day êm 2 phút." },
  { code: "ST6", name: "Giáp Xa", meridian: "Kinh Vị (WHO ST6)", partKey: "sideface", x: 46, y: 69, landmarkLabel: "Khối cơ cắn nổi cao trước góc hàm", roleInTreatment: "Thông lạc vùng hàm mặt, trị cứng hàm & liệt mặt", guide: "Trước và trên góc xương hàm dưới 1 khoát ngón tay, nơi cơ cắn nổi cao khi cắn răng.", fingerMeasure: "Cắn chặt hai hàm răng, sờ góc hàm dưới thấy khối cơ gồ cao nhất chính là huyệt.", electroProtocol: "Điện châm cặp Địa Thương — Giáp Xa 15 phút.", acupressureGuide: "Thả lỏng hàm, ấn day tròn khối cơ góc hàm 1 - 2 phút." },
  { code: "TE17", name: "Ế Phong", meridian: "Kinh Tam Tiêu (WHO TE17)", partKey: "sideface", x: 61, y: 59, landmarkLabel: "Hõm sâu ngay sát sau dái tai", roleInTreatment: "Thông nhĩ khiếu, khu phong, trị ù tai & liệt mặt giai đoạn đầu", guide: "Sau dái tai, chỗ lõm giữa góc xương hàm dưới và mỏm chũm.", fingerMeasure: "Áp sát dái tai vào da đầu, điểm lõm sâu ngay sát bờ sau dái tai.", electroProtocol: "Cứu ấm nếu trúng gió lạnh; cấm cứu nóng nếu tai đang viêm chảy mủ.", acupressureGuide: "Dùng ngón trỏ ấn nhẹ hướng vào gốc tai giữ 1 phút." },

  // CỔ GÁY & TOÀN BỘ CHUỖI DU HUYỆT CỘT SỐNG LƯNG (BAO GỒM CÁCH DU BL17)
  { code: "GB20", name: "Phong Trì", meridian: "Kinh Đởm (WHO GB20)", partKey: "back1", x: 46, y: 15, bilateral: true, landmarkLabel: "Mốc nền sọ: Hai hõm sâu dưới xương chẩm sau gáy", roleInTreatment: "Khu phong giải biểu, giãn cơ cổ gáy, tăng tuần hoàn máu não", guide: "Vùng gáy, dưới xương chẩm, trong hõm giữa cơ ức đòn chũm và cơ thang.", fingerMeasure: "Đặt hai ngón cái sau gáy trượt dọc lên tới sát bờ dưới hộp sọ, rơi vào hai hõm sâu tự nhiên.", electroProtocol: "Độ sâu châm an toàn 0.5 - 0.8 thốn hướng về chóp mũi.", acupressureGuide: "Đan tay ôm sau đầu, hai ngón cái bấm đằm vào hai hõm sau gáy 2 phút." },
  { code: "GV14", name: "Đại Chùy", meridian: "Mạch Đốc (WHO GV14)", partKey: "back1", x: 50, y: 20, landmarkLabel: "Mốc đốt sống cổ C7 (U xương nhô cao nhất sau gáy)", roleInTreatment: "Chấn phấn dương khí, giải cảm hàn, trị cứng đau cổ vai", guide: "Đường chính giữa sau gáy, trong chỗ lõm dưới mỏm gai đốt sống cổ 7 (C7).", fingerMeasure: "Hơi cúi đầu ra trước, sờ sau cổ thấy cục xương nhô cao nhất (C7), huyệt nằm ngay hõm dưới cục xương đó.", electroProtocol: "Ưu tiên cứu ngải ấm; không mắc cầu điện ngang qua cột sống.", acupressureGuide: "Xoa chà lòng bàn tay cho thật ấm vùng đốt sống cổ C7." },
  { code: "GB21", name: "Kiên Tỉnh", meridian: "Kinh Đởm (WHO GB21)", partKey: "back1", x: 41, y: 21, bilateral: true, landmarkLabel: "Chính giữa bờ trên cơ thang bả vai", roleInTreatment: "Thư cân hoạt lạc vùng vai, giải tỏa co cứng cơ thang", guide: "Điểm chính giữa đường nối huyệt Đại Chùy (C7) và mỏm cùng vai.", fingerMeasure: "Lấy điểm chính giữa bờ trên bả vai (nơi ấn vào thấy tức nặng rõ nhất khi mỏi vai).", electroProtocol: "Châm nông 0.3 - 0.5 thốn (Tránh đỉnh phổi; kỵ phụ nữ mang thai).", acupressureGuide: "Dùng tay đối diện bóp nhấc khối cơ vai và ấn giữ 1 - 2 phút." },
  { code: "BL13", name: "Phế Du", meridian: "Kinh Bàng Quang (WHO BL13)", partKey: "back1", x: 46.5, y: 26, bilateral: true, landmarkLabel: "Mốc đốt sống ngực T3 đo ngang ra 1.5 thốn (2 bên)", roleInTreatment: "Điều Phế khí, chỉ khái định suyễn, trị ho hen & viêm mũi dị ứng", guide: "Vùng lưng trên, dưới mỏm gai đốt sống ngực 3 (T3) đo ngang ra 1.5 thốn.", fingerMeasure: "Từ u xương cổ C7 đếm xuống 3 đốt sống lưng, đo ngang sang mỗi bên bằng bề ngang 2 ngón tay (trỏ + giữa).", electroProtocol: "Châm xiên nông 0.3 - 0.5 thốn hướng cột sống (Cấm châm thẳng sâu chạm màng phổi).", acupressureGuide: "Nhờ người nhà chà ấm dọc hai bên bả vai trên 2 phút." },
  { code: "BL15", name: "Tâm Du", meridian: "Kinh Bàng Quang (WHO BL15)", partKey: "back1", x: 46.5, y: 29, bilateral: true, landmarkLabel: "Mốc đốt sống ngực T5 đo ngang ra 1.5 thốn (2 bên)", roleInTreatment: "Dưỡng Tâm an thần, định kinh quý, trị mất ngủ & hồi hộp", guide: "Vùng lưng giữa, dưới mỏm gai đốt sống ngực 5 (T5) đo ngang ra 1.5 thốn.", fingerMeasure: "Ngang khoảng giữa hai bờ trong xương bả vai, cách đường giữa sống lưng 2 khoát ngón tay (trỏ + giữa).", electroProtocol: "Châm xiên nông 0.3 - 0.5 thốn; không châm sâu.", acupressureGuide: "Day ấn êm dịu hai bên sống lưng giữa bả vai 2 phút." },
  { code: "BL17", name: "Cách Du", meridian: "Kinh Bàng Quang (WHO BL17)", partKey: "back1", x: 46.5, y: 32, bilateral: true, landmarkLabel: "Mốc T7: Ngang góc dưới 2 xương bả vai, cách cột sống 1.5 thốn", roleInTreatment: "Huyệt Hội của Huyết — bổ huyết, hoạt huyết hóa ứ, giáng nghịch cầm nấc & trào ngược", guide: "Vùng lưng giữa, dưới mỏm gai đốt sống ngực 7 (T7) đo ngang ra 1.5 thốn.", fingerMeasure: "Người bệnh xuôi hai tay tự nhiên: sờ hai góc nhọn dưới cùng của hai xương bả vai gióng ngang vào giữa cột sống chính là mỏm gai T7, từ đó đo ngang sang mỗi bên bằng bề ngang 2 ngón tay (trỏ + giữa).", electroProtocol: "Châm xiên nông 0.3 - 0.5 thốn (Tuyệt đối không châm thẳng sâu vào khoang lồng ngực).", acupressureGuide: "Dùng hai ngón cái ấn day tròn hai bên cột sống ngang mức góc dưới xương bả vai trong 1 - 2 phút." },
  { code: "BL18", name: "Can Du", meridian: "Kinh Bàng Quang (WHO BL18)", partKey: "back1", x: 46.5, y: 34.5, bilateral: true, landmarkLabel: "Mốc đốt sống ngực T9 đo ngang ra 1.5 thốn (2 bên)", roleInTreatment: "Sơ Can lợi Đởm, dưỡng huyết sáng mắt, giảm đau tức mạn sườn", guide: "Dưới mỏm gai đốt sống ngực 9 (T9) đo ngang ra 1.5 thốn.", fingerMeasure: "Từ mức ngang góc dưới xương bả vai (T7) đếm xuống thêm 2 đốt sống lưng, đo ngang ra mỗi bên 2 ngón tay.", electroProtocol: "Châm xiên nông 0.3 - 0.5 thốn.", acupressureGuide: "Day ấn dọc cơ thăn lưng dưới xương bả vai 2 phút." },
  { code: "BL20", name: "Tỳ Du", meridian: "Kinh Bàng Quang (WHO BL20)", partKey: "back1", x: 46.5, y: 37.5, bilateral: true, landmarkLabel: "Mốc đốt sống ngực T11 đo ngang ra 1.5 thốn (2 bên)", roleInTreatment: "Kiện Tỳ hóa thấp, ích khí nhiếp huyết, trị ăn kém đầy bụng", guide: "Dưới mỏm gai đốt sống ngực 11 (T11) đo ngang ra 1.5 thốn.", fingerMeasure: "Từ điểm đối diện rốn ở lưng (L2) đếm ngược lên 3 đốt sống, đo ngang sang hai bên 2 ngón tay.", electroProtocol: "Cứu ấm ngải 10 phút rất tốt cho người Tỳ Vị hư hàn.", acupressureGuide: "Chà ấm vùng lưng tiếp giáp thắt lưng sau bữa ăn 1 giờ." },
  { code: "BL21", name: "Vị Du", meridian: "Kinh Bàng Quang (WHO BL21)", partKey: "back1", x: 46.5, y: 38.8, bilateral: true, landmarkLabel: "Mốc đốt sống ngực T12 đo ngang ra 1.5 thốn (2 bên)", roleInTreatment: "Hòa Vị giáng nghịch, tiêu thực, đặc trị đau dạ dày & trào ngược", guide: "Dưới mỏm gai đốt sống ngực 12 (T12) đo ngang ra 1.5 thốn.", fingerMeasure: "Từ điểm đối diện rốn ở lưng (L2) đếm ngược lên 2 đốt sống, đo ngang ra mỗi bên 2 ngón tay.", electroProtocol: "Cứu ấm hoặc day bấm giảm co thắt dạ dày.", acupressureGuide: "Ấn giữ đằm hai bên cột sống T12 trong 1 - 2 phút khi đầy trướng thượng vị." },
  { code: "BL23", name: "Thận Du", meridian: "Kinh Bàng Quang (WHO BL23)", partKey: "back1", x: 46.5, y: 41, bilateral: true, landmarkLabel: "Mốc L2: Ngang mức rốn gióng ra sau lưng, cách cột sống 1.5 thốn", roleInTreatment: "Bổ Thận ích tinh, mạnh gân cốt, đặc trị đau thắt lưng & ù tai", guide: "Vùng thắt lưng, dưới mỏm gai đốt sống thắt lưng 2 (L2) đo ngang ra 1.5 thốn.", fingerMeasure: "Từ rốn gióng thẳng vòng ra chính giữa sống lưng, rồi đo ngang sang mỗi bên bằng bề ngang 2 ngón tay (trỏ + giữa).", electroProtocol: "Cứu ấm điếu ngải 10 - 15 phút hoặc điện châm dọc cạnh sống lưng.", acupressureGuide: "Chà nóng hai lòng bàn tay áp sát hai bên thắt lưng 2 phút." },
  { code: "GV4", name: "Mệnh Môn", meridian: "Mạch Đốc (WHO GV4)", partKey: "back1", x: 50, y: 41, landmarkLabel: "Chính giữa cột sống L2 (Đối diện thẳng từ rốn ra sau)", roleInTreatment: "Ôn bổ Thận Dương, trừ hàn lạnh thắt lưng & bụng dưới", guide: "Đường giữa thắt lưng, trong chỗ lõm dưới mỏm gai đốt sống L2.", fingerMeasure: "Điểm nằm ngay trên đường giữa cột sống thắt lưng đối diện thẳng từ rốn ra sau.", electroProtocol: "Cứu ấm điếu ngải 10 - 15 phút cho thể Thận dương hư.", acupressureGuide: "Chườm túi muối thảo dược ấm dọc giữa thắt lưng." },
  { code: "BL25", name: "Đại Trường Du", meridian: "Kinh Bàng Quang (WHO BL25)", partKey: "back1", x: 46.5, y: 44, bilateral: true, landmarkLabel: "Mốc L4: Ngang hai đỉnh xương cánh chậu, cách cột sống 1.5 thốn", roleInTreatment: "Lý khí Đại trường, giảm đau thắt lưng L4-L5 & thần kinh tọa", guide: "Dưới mỏm gai đốt sống thắt lưng 4 (L4) đo ngang ra 1.5 thốn.", fingerMeasure: "Hai tay chống lên đỉnh cao nhất của xương hông (mào chậu), gióng ngang vào cách giữa sống lưng 2 ngón tay.", electroProtocol: "Điện châm cặp Thận Du — Đại Trường Du cùng bên 20 phút.", acupressureGuide: "Hai tay chống hông, dùng hai ngón cái ấn đằm vào thớ cơ cạnh sống lưng." },

  // NGỰC & BỤNG THƯỢNG - HẠ VỊ
  { code: "CV17", name: "Đản Trung", meridian: "Mạch Nhâm (WHO CV17)", partKey: "front1", x: 50, y: 28.5, landmarkLabel: "Chính giữa xương ức ngang khoang liên sườn 4", roleInTreatment: "Huyệt Hội của Khí — khoan khoang ngực, lý khí giáng nghịch, giảm tức ngực khó thở", guide: "Đường chính giữa xương ức, ngang mức khoang gian sườn 4 (điểm giữa hai đầu núm vú ở nam giới).", fingerMeasure: "Dò dọc chính giữa xương ức ngang mức khe sườn thứ 4.", electroProtocol: "Chỉ châm ngang dưới da 0.3 thốn; tuyệt đối không châm thẳng.", acupressureGuide: "Dùng gốc bàn tay hoặc ngón cái xoa vuốt dọc xương ức từ trên xuống 30 lần." },
  { code: "CV12", name: "Trung Quản", meridian: "Mạch Nhâm (WHO CV12)", partKey: "front1", x: 50, y: 35.5, landmarkLabel: "Điểm giữa đoạn nối Rốn và Mũi ức (Trên rốn 4 thốn)", roleInTreatment: "Huyệt Mộ của Vị & Hội của Phủ — hòa Vị giáng nghịch, trị đau dạ dày", guide: "Vùng bụng trên, trên đường trắng giữa, cách rốn 4 thốn về phía trên.", fingerMeasure: "Lấy điểm chính giữa đoạn thẳng nối từ chính giữa rốn lên tới đầu nhọn dưới xương ức.", electroProtocol: "Không châm sâu vào ổ bụng; tại nhà xoa ấm hoặc chườm ấm.", acupressureGuide: "Áp lòng bàn tay ấm xoa tròn quanh thượng vị theo chiều kim đồng hồ 50 vòng." },
  { code: "ST25", name: "Thiên Khu", meridian: "Kinh Vị (WHO ST25)", partKey: "front1", x: 45.5, y: 41, bilateral: true, landmarkLabel: "Ngang rốn đo sang 2 bên mỗi bên 2 thốn (3 ngón tay)", roleInTreatment: "Huyệt Mộ của Đại trường — điều hòa tiêu chảy, táo bón & đau bụng", guide: "Vùng bụng ngang mức rốn, cách đường giữa rốn sang ngang 2 thốn.", fingerMeasure: "Từ chính giữa rốn đo ngang sang hai bên bằng bề ngang 3 ngón tay khép lại (trỏ, giữa, áp út).", electroProtocol: "Xoa bóp hoặc cứu ấm nhẹ cho thể đại tràng hư hàn.", acupressureGuide: "Đặt hai ngón giữa ấn nhẹ hai bên rốn kết hợp thở bụng 2 phút." },
  { code: "CV6", name: "Khí Hải", meridian: "Mạch Nhâm (WHO CV6)", partKey: "front1", x: 50, y: 43.8, landmarkLabel: "Đường giữa bụng dưới, cách rốn 1.5 thốn (2 ngón tay)", roleInTreatment: "Bổ nguyên khí, hành khí tán trệ vùng bụng dưới rốn", guide: "Đường chính giữa bụng dưới, dưới rốn 1.5 thốn.", fingerMeasure: "Từ chính giữa rốn đo thẳng xuống dưới bằng bề ngang 2 ngón tay (trỏ + giữa).", electroProtocol: "Cứu ấm rất tốt cho đau bụng dưới do lạnh (Cấm dùng cho phụ nữ mang thai).", acupressureGuide: "Xoa ấm lòng bàn tay áp lên vùng dưới rốn 3 phút." },
  { code: "CV4", name: "Quan Nguyên", meridian: "Mạch Nhâm (WHO CV4)", partKey: "front1", x: 50, y: 46.5, landmarkLabel: "Đường giữa bụng dưới, dưới rốn 3 thốn (4 ngón tay khép)", roleInTreatment: "Bồi Thận cố nguyên, ôn ấm hạ tiêu, trị đau bụng dưới, tiểu đêm & thống kinh", guide: "Đường chính giữa bụng dưới, dưới rốn 3 thốn.", fingerMeasure: "Đặt khép 4 ngón tay sát ngay bờ dưới rốn đo thẳng xuống đường giữa bụng dưới.", electroProtocol: "Đi tiểu sạch trước khi tác động; chống chỉ định phụ nữ có thai.", acupressureGuide: "Chườm túi ấm hoặc úp bàn tay ấm xoa nhẹ dưới rốn mỗi tối." },
  { code: "CV3", name: "Trung Cực", meridian: "Mạch Nhâm (WHO CV3)", partKey: "front1", x: 50, y: 48.2, landmarkLabel: "Đường giữa bụng dưới, dưới rốn 4 thốn (Sát trên xương mu)", roleInTreatment: "Huyệt Mộ của Bàng quang — thanh lợi bàng quang, trị tiểu buốt rắt & đau hạ vị", guide: "Đường giữa bụng dưới, dưới rốn 4 thốn (trên bờ trên xương mu 1 thốn).", fingerMeasure: "Sờ bờ trên xương mu ở bụng dưới cùng, đo nhích lên 1 bề ngang ngón cái.", electroProtocol: "Bắt buộc đi tiểu hết trước khi tác động; kỵ thai kỳ.", acupressureGuide: "Xoa ấm nhẹ nhàng vùng trên xương mu 2 phút." },

  // VAI - TAY - BÀN TAY
  { code: "LI15", name: "Kiên Ngung", meridian: "Kinh Đại Trường (WHO LI15)", partKey: "upper", x: 29, y: 23, landmarkLabel: "Hõm trước - dưới mỏm cùng vai khi dang ngang tay", roleInTreatment: "Thông lợi khớp vai, trị viêm quanh khớp vai", guide: "Chỗ lõm phía trước - dưới mỏm cùng vai khi dang ngang cánh tay.", fingerMeasure: "Giơ ngang cánh tay 90 độ, trên đầu vai xuất hiện 2 hõm lõm, huyệt nằm ở hõm phía trước.", electroProtocol: "Điện châm 20 phút kết hợp vận động khớp vai nhẹ.", acupressureGuide: "Hạ xuôi tay, dùng ngón cái tay kia ấn day tròn quanh hõm trước vai." },
  { code: "LI11", name: "Khúc Trì", meridian: "Kinh Đại Trường (WHO LI11)", partKey: "upper", x: 23, y: 48, landmarkLabel: "Đầu ngoài nếp gấp khuỷu tay khi co tay 90 độ", roleInTreatment: "Khu phong thanh nhiệt, giảm đau khuỷu tay & cánh tay", guide: "Gập khuỷu tay 90 độ, điểm giữa đường nối đầu ngoài nếp gấp khuỷu và mỏm trên lồi cầu ngoài.", fingerMeasure: "Co khuỷu tay đặt ngang trước ngực, huyệt nằm ngay đầu tận cùng phía ngoài của nếp gấp khuỷu.", electroProtocol: "Châm thẳng 0.8 - 1 thốn hoặc điện châm.", acupressureGuide: "Bấm vuông góc vào đầu ngoài nếp khuỷu tay giữ 1 phút." },
  { code: "TE5", name: "Ngoại Quan", meridian: "Kinh Tam Tiêu (WHO TE5)", partKey: "upper", x: 16, y: 69, landmarkLabel: "Mặt mu cổ tay đo lên 2 thốn (3 ngón tay)", roleInTreatment: "Giải biểu nhiệt, thông kinh lạc cổ gáy - vai - cổ tay", guide: "Mặt sau cẳng tay, trên nếp cổ tay mu tay 2 thốn, giữa xương quay và xương trụ.", fingerMeasure: "Đặt khép 3 ngón tay tính từ nếp gấp mặt mu cổ tay đo lên cẳng tay, lấy điểm chính giữa khe hai xương.", electroProtocol: "Châm thẳng 0.5 - 0.8 thốn.", acupressureGuide: "Bấm giữ mặt mu cổ tay kết hợp xoay nhẹ cổ." },
  { code: "LI4", name: "Hợp Cốc", meridian: "Kinh Đại Trường (WHO LI4)", partKey: "hand", x: 68, y: 63, landmarkLabel: "Đỉnh cơ gồ cao nhất khe xương bàn ngón cái & trỏ", roleInTreatment: "Trấn thống vùng đầu mặt răng hàm, giải cảm, thông kinh hoạt lạc", guide: "Mu bàn tay, khoảng giữa xương bàn tay thứ 1 và thứ 2.", fingerMeasure: "Khép sát ngón cái vào ngón trỏ, đỉnh khối cơ gồ cao nhất trên mu tay chính là huyệt.", electroProtocol: "CHỐNG CHỈ ĐỊNH TUYỆT ĐỐI châm/bấm mạnh cho phụ nữ đang mang thai.", acupressureGuide: "Bấm hướng lực nghiêng về phía xương ngón trỏ giữ 1 phút." },
  { code: "PC6", name: "Nội Quan", meridian: "Kinh Tâm Bào (WHO PC6)", partKey: "hand", x: 50, y: 89, landmarkLabel: "Mặt ngửa cổ tay đo lên 2 thốn (Giữa 2 gân cơ)", roleInTreatment: "Định tâm an thần, hòa Vị chống nôn & trào ngược, trị mất ngủ", guide: "Mặt trước cẳng tay, trên nếp gấp cổ tay 2 thốn, giữa hai gân cơ gan tay.", fingerMeasure: "Ngửa bàn tay, đặt khép 3 ngón tay sát lằn chỉ cổ tay đo lên, huyệt nằm chính giữa hai sợi gân nổi rõ.", electroProtocol: "Châm nông 0.5 thốn; tránh kích điện mạnh.", acupressureGuide: "Ấn giữ êm dịu 2 phút kết hợp hít thở chậm sâu." },
  { code: "HT7", name: "Thần Môn", meridian: "Kinh Tâm (WHO HT7)", partKey: "hand", x: 36, y: 81, landmarkLabel: "Lằn chỉ cổ tay phía ngón út, sát bờ trong gân trụ", roleInTreatment: "Dưỡng Tâm an thần chủ lực điều trị mất ngủ, hồi hộp lo âu", guide: "Trên nếp gấp cổ tay mặt trước, tại chỗ lõm bờ quay gân cơ gấp cổ tay trụ.", fingerMeasure: "Ngửa cổ tay, dò dọc từ ngón út thẳng xuống lằn chỉ cổ tay, sờ thấy hõm nhỏ ngay sát bên trong sợi gân.", electroProtocol: "Day ấn êm dịu hoặc châm bổ nhẹ 0.3 thốn.", acupressureGuide: "Day tròn nhẹ nhàng mỗi bên 2 phút vào buổi tối." },
  { code: "LU7", name: "Liệt Khuyết", meridian: "Kinh Phế (WHO LU7)", partKey: "hand", x: 65, y: 85, landmarkLabel: "Khe xương quay trên nếp cổ tay 1.5 thốn (Phía ngón cái)", roleInTreatment: "Tuyên Phế giải biểu, đặc trị ho cảm & đau cứng cổ gáy", guide: "Bờ quay cẳng tay, trên nếp cổ tay 1.5 thốn, trong khe trên mỏm trâm quay.", fingerMeasure: "Hai bàn tay giao khe ngón cái - trỏ vào nhau, đầu ngón trỏ chạm vào khe lõm cạnh xương cổ tay nào thì đó là huyệt.", electroProtocol: "Châm xiên hướng lên khuỷu tay 0.3 - 0.5 thốn.", acupressureGuide: "Dùng đầu ngón cái day nhẹ vào khe xương 1 phút." },

  // HÔNG MÔNG - ĐÙI - CẲNG CHÂN - BÀN CHÂN
  { code: "GB30", name: "Hoàn Khiêu", meridian: "Kinh Đởm (WHO GB30)", partKey: "lower", x: 33, y: 22, landmarkLabel: "Hõm sâu phần ngoài mông phía sau khớp háng", roleInTreatment: "Chủ huyệt số 1 điều trị Đau dây thần kinh tọa & tê mỏi chi dưới", guide: "Điểm nối 1/3 ngoài và 2/3 trong đường nối mấu chuyển lớn xương đùi và khe xương cùng.", fingerMeasure: "Nằm nghiêng co chân trên, huyệt nằm ngay hõm sâu nhất ở phần ngoài mông sau khớp háng.", electroProtocol: "Chỉ thực hiện châm sâu bởi bác sĩ chuyên khoa; tại nhà chỉ day ấn.", acupressureGuide: "Dùng gốc bàn tay ấn đằm nhẹ nhàng vào hõm mông 1 phút." },
  { code: "BL40", name: "Ủy Trung", meridian: "Kinh Bàng Quang (WHO BL40)", partKey: "lower", x: 65, y: 53, landmarkLabel: "Chính giữa nếp gấp nhượng chân (Khoeo gối sau)", roleInTreatment: "Huyệt Tổng vùng Lưng — trị đau thắt lưng cấp & cứng khoeo chân", guide: "Điểm chính giữa nếp gấp ngang vùng khoeo chân sau.", fingerMeasure: "Hơi co nhẹ đầu gối, lấy điểm nằm ngay chính giữa lằn chỉ nhượng chân phía sau gối.", electroProtocol: "Không cứu ngải nóng vào khoeo chân.", acupressureGuide: "Dùng ngón cái bấm nhả nhịp nhàng chính giữa khoeo chân 1 phút." },
  { code: "GB34", name: "Dương Lăng Tuyền", meridian: "Kinh Đởm (WHO GB34)", partKey: "lower", x: 24, y: 54, landmarkLabel: "Hõm trước - dưới chỏm xương mác mặt ngoài dưới gối", roleInTreatment: "Huyệt Hội của Cân — thư cân giãn cơ, thanh thấp nhiệt Can Đởm", guide: "Mặt ngoài cẳng chân, trong chỗ lõm phía trước và dưới chỏm xương mác.", fingerMeasure: "Sờ mặt ngoài dưới đầu gối thấy cục xương tròn nhô ra (chỏm xương mác), trượt ngón tay vào hõm ngay phía trước - dưới cục xương đó.", electroProtocol: "Điện châm 20 phút rất hiệu quả cho chuột rút và đau thần kinh tọa.", acupressureGuide: "Dùng ngón cái ấn mạnh day tròn 1 - 2 phút." },
  { code: "ST36", name: "Túc Tam Lý", meridian: "Kinh Vị (WHO ST36)", partKey: "lower", x: 20, y: 59, landmarkLabel: "Dưới hõm ngoài bánh chè 3 thốn (4 ngón tay khép)", roleInTreatment: "Kiện Tỳ hòa Vị, nâng cao miễn dịch, trị đau dạ dày & suy nhược", guide: "Dưới hõm ngoài bánh chè 3 thốn, cách bờ trước xương chày 1 khoát ngón tay.", fingerMeasure: "Ngồi gập gối 90 độ, đặt khép 4 ngón tay ngang sát dưới hõm ngoài bánh chè đo xuống, cách xương ống quyển ra ngoài 1 ngón giữa.", electroProtocol: "Huyệt dưỡng sinh hàng đầu để cứu ấm ngải 10 phút.", acupressureGuide: "Ấn mạnh hướng vào phía xương chày 2 phút." },
  { code: "SP6", name: "Tam Âm Giao", meridian: "Kinh Tỳ (WHO SP6)", partKey: "lower", x: 74, y: 77, landmarkLabel: "Trên đỉnh mắt cá chân trong 3 thốn (4 ngón tay khép)", roleInTreatment: "Giao hội Can - Tỳ - Thận, trị đau bụng dưới, phụ khoa & mất ngủ", guide: "Trên đỉnh mắt cá chân trong 3 thốn, ngay sát bờ sau trong xương chày.", fingerMeasure: "Đặt khép 4 ngón tay từ đỉnh cao nhất của mắt cá chân trong đo thẳng lên, sát mép sau xương ống quyển.", electroProtocol: "CHỐNG CHỈ ĐỊNH TUYỆT ĐỐI châm/bấm cho phụ nữ mang thai.", acupressureGuide: "Dùng ngón cái ấn day sát bờ sau xương chày 1 - 2 phút." },
  { code: "KI3", name: "Thái Khê", meridian: "Kinh Thận (WHO KI3)", partKey: "lower", x: 74, y: 85, landmarkLabel: "Hõm giữa mắt cá chân trong và gân gót Achilles", roleInTreatment: "Huyệt Nguyên kinh Thận — tư âm bổ Thận, trị đau lưng, ù tai & mất ngủ", guide: "Chỗ lõm giữa đỉnh mắt cá trong và bờ trước gân gót.", fingerMeasure: "Bóp nhẹ vào hõm mềm phía sau mắt cá chân trong.", electroProtocol: "Châm bổ hoặc cứu ấm nhẹ.", acupressureGuide: "Day ấn êm dịu 2 phút mỗi tối." },
  { code: "LR3", name: "Thái Xung", meridian: "Kinh Can (WHO LR3)", partKey: "lower", x: 13, y: 88, landmarkLabel: "Khe xương bàn ngón chân 1 - 2 trên mu bàn chân", roleInTreatment: "Sơ Can giải uất, bình Can hạ áp, giảm đau đầu bốc hỏa & thống kinh", guide: "Mu bàn chân, tại chỗ lõm phía trước nơi tiếp giáp hai nền xương bàn chân 1 và 2.", fingerMeasure: "Đặt ngón trỏ vào kẽ ngón chân cái và ngón thứ 2, miết dọc lên mu chân khoảng 2 đốt ngón tay tới góc kẹt hai xương.", electroProtocol: "Châm tả 0.5 thốn cho thể Can hỏa vượng.", acupressureGuide: "Miết đẩy từ kẽ ngón chân lên góc xương 30 lần." },
];

/**
 * Tự động suy luận tọa độ giải phẫu cho các huyệt WHO mở rộng chưa có trong danh sách tĩnh
 */
function inferFallbackPinByWhoCode(code: string, name: string, clinicalNote: string): PartAcupoint {
  const c = code.toUpperCase().replace(/\s+/g, "");
  const num = parseInt(c.replace(/^[A-Z-]+/, ""), 10) || 1;

  // Chuỗi Du huyệt cột sống lưng BL11 -> BL35 (nội suy tuyến tính dọc cột sống ngực - thắt lưng)
  if (c.startsWith("BL") && num >= 11 && num <= 35) {
    const ratio = (num - 11) / 24;
    const yPos = Number((22 + ratio * 27).toFixed(1));
    return {
      code: c,
      name,
      meridian: `Kinh Bàng Quang (WHO ${c})`,
      partKey: "back1",
      x: 46.5,
      y: yPos,
      bilateral: true,
      landmarkLabel: `Dọc khối cơ cạnh cột sống lưng (Cách đường giữa 1.5 thốn = 2 ngón tay)`,
      roleInTreatment: "Điều hòa tạng phủ tương ứng dọc chuỗi Du huyệt lưng",
      guide: clinicalNote,
      fingerMeasure: "Đo từ đường chính giữa gai cột sống ngang sang hai bên bằng bề ngang 2 ngón tay (trỏ + giữa).",
      electroProtocol: "Vùng lưng ngực (T1 - T12) chỉ châm xiên nông 0.3 - 0.5 thốn, tuyệt đối không châm thẳng sâu.",
      acupressureGuide: "Day ấn đằm dọc hai dải cơ thăn cạnh sống lưng 1 - 2 phút.",
    };
  }

  // Mạch Nhâm vùng ngực bụng CV2 -> CV22
  if (c.startsWith("CV") && num >= 2 && num <= 22) {
    const ratio = (22 - num) / 20;
    const yPos = Number((21 + ratio * 28.5).toFixed(1));
    return {
      code: c,
      name,
      meridian: `Mạch Nhâm (WHO ${c})`,
      partKey: "front1",
      x: 50,
      y: yPos,
      landmarkLabel: "Nằm ngay trên đường trục dọc chính giữa ngực - bụng",
      roleInTreatment: "Điều hòa khí cơ Mạch Nhâm vùng ngực bụng",
      guide: clinicalNote,
      fingerMeasure: "Xác định dọc trên đường thẳng nối từ mũi ức qua rốn xuống bờ trên xương mu.",
      electroProtocol: "Không châm sâu vào khoang tạng phủ; thận trọng hoặc chống chỉ định ở phụ nữ mang thai.",
      acupressureGuide: "Áp tay ấm xoa tròn nhẹ nhàng tại huyệt 2 phút.",
    };
  }

  // Mặc định an toàn theo đường kinh
  let partKey: PartImageKey = "lower";
  let x = 50;
  let y = 55;
  if (c.startsWith("GV") && num <= 14) { partKey = "back1"; x = 50; y = 30; }
  else if (c.startsWith("GV") || c.startsWith("EX-HN")) { partKey = "face"; x = 50; y = 35; }
  else if (c.startsWith("LU") || c.startsWith("PC") || c.startsWith("HT")) { partKey = "hand"; x = 50; y = 82; }
  else if (c.startsWith("LI") || c.startsWith("TE") || c.startsWith("SI")) { partKey = "upper"; x = 22; y = 55; }

  return {
    code: c,
    name,
    meridian: `Chuẩn Quốc tế WHO: ${c}`,
    partKey,
    x,
    y,
    landmarkLabel: `Vùng giải phẫu đường kinh ${c.replace(/\d+/g, "")}`,
    roleInTreatment: "Phối huyệt điều trị theo biện chứng phác đồ",
    guide: clinicalNote,
    fingerMeasure: "Đối chiếu mốc xương và quy đổi thốn bằng bề ngang ngón tay người bệnh ở bảng bên dưới.",
    electroProtocol: "Day ấn lực vừa phải tạo cảm giác căng tức nhẹ dễ chịu; tuân thủ chống chỉ định an toàn WHO.",
    acupressureGuide: "Day tròn êm dịu tại điểm huyệt 1 - 2 phút.",
  };
}

function stripAccents(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
}

function cleanMarkdownFormatting(raw: string): string {
  return raw
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/^[-*\d.)\s]+/, "")
    .replace(/\[C\d+\]/g, "")
    .trim();
}

/* ============================================================================
   2. TRẠM CHUYỂN TIẾP NGHIÊN CỨU ĐA NỀN TẢNG (NOTEBOOKLM / CHATGPT / GEMINI / BỆNH VIỆN)
============================================================================ */
function ExternalVerificationAndHospitalHub({
  clinicalQuery,
  highlightReferral = false,
}: {
  clinicalQuery: string;
  highlightReferral?: boolean;
}) {
  const [copiedTarget, setCopiedTarget] = React.useState<string | null>(null);

  const buildStrictWhoPrompt = () =>
    `Đóng vai Hội đồng Chuyên gia Y học Cổ truyền kết hợp Y học Hiện đại. Dựa NGHIÊM NGẶT trên tài liệu chính thống của Tổ chức Y tế Thế giới (WHO Standard Acupuncture Point Locations - 361 huyệt, WHO Benchmarks for Acupuncture) và Phác đồ Bộ Y tế Việt Nam, hãy phân tích ca lâm sàng sau: "${clinicalQuery}". Yêu cầu: (1) Nếu có dấu hiệu nguy hiểm/ngoài phạm vi YHCT kiểm chứng, hãy trấn an tâm lý và khuyên đi khám bệnh viện ngay; (2) Nếu nằm trong chỉ định an toàn, hãy nêu rõ Biện chứng, Huyệt vị kèm mã WHO và mốc đo ngón tay, Bài thuốc chính thống và Cờ đỏ cần lưu ý.`;

  const copyAndOpen = async (targetName: string, url: string) => {
    try {
      await navigator.clipboard.writeText(buildStrictWhoPrompt());
      setCopiedTarget(targetName);
      setTimeout(() => setCopiedTarget(null), 3500);
    } catch {
      // Bỏ qua nếu trình duyệt chặn clipboard
    }
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const openNearbyHospitals = () => {
    const mapUrl = `https://www.google.com/maps/search/${encodeURIComponent(
      "Bệnh viện Y học cổ truyền hoặc Bệnh viện Đa khoa gần đây"
    )}`;
    window.open(mapUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      className={`mt-6 rounded-2xl border-2 p-5 shadow-sm ${
        highlightReferral
          ? "border-red-700/40 bg-gradient-to-br from-red-50/90 to-amber-50/70"
          : "border-[#b4833e]/35 bg-[#faf6ec]"
      }`}
    >
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <HeartHandshake
            className={`h-6 w-6 ${highlightReferral ? "text-red-700" : "text-[#0f3d2e]"}`}
          />
          <div>
            <h5 className="text-base font-extrabold text-[#0f3d2e]">
              Hỗ Trợ Thăm Khám Bệnh Viện Lân Cận & Đối Chiếu Chuyên Sâu Chuẩn WHO
            </h5>
            <p className="text-xs text-stone-600">
              Khi bấm mở NotebookLM, ChatGPT hoặc Gemini, hệ thống tự động sao chép sẵn câu lệnh chuẩn WHO cho bạn (chỉ cần nhấn Ctrl + V)
            </p>
          </div>
        </div>
        {copiedTarget && (
          <span className="flex items-center gap-1 rounded-full bg-emerald-800 px-3 py-1 text-xs font-bold text-white">
            <Check className="h-3.5 w-3.5" /> Đã sao chép câu hỏi chuẩn WHO cho {copiedTarget}!
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={openNearbyHospitals}
          className="flex items-center justify-center gap-2 rounded-xl border-2 border-red-700 bg-red-700 px-4 py-3 text-sm font-extrabold text-white shadow transition hover:bg-red-800"
        >
          <Building2 className="h-4 w-4 shrink-0" />
          Tìm Bệnh Viện Gần Nhất
        </button>

        <button
          type="button"
          onClick={() => copyAndOpen("NotebookLM", NOTEBOOK_LM_URL)}
          className="flex items-center justify-center gap-2 rounded-xl border-2 border-[#0f3d2e] bg-[#0f3d2e] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#16523f]"
        >
          <BookOpen className="h-4 w-4 shrink-0" />
          Tra Sổ Tay NotebookLM
          <ExternalLink className="h-3.5 w-3.5 opacity-80" />
        </button>

        <button
          type="button"
          onClick={() => copyAndOpen("Gemini", "https://gemini.google.com/app")}
          className="flex items-center justify-center gap-2 rounded-xl border-2 border-[#b4833e]/50 bg-white px-4 py-3 text-sm font-bold text-[#0f3d2e] transition hover:bg-amber-50"
        >
          <Sparkles className="h-4 w-4 shrink-0 text-amber-700" />
          Mở trên Google Gemini
          <Copy className="h-3.5 w-3.5 opacity-60" />
        </button>

        <button
          type="button"
          onClick={() =>
            copyAndOpen(
              "ChatGPT",
              `https://chatgpt.com/?q=${encodeURIComponent(buildStrictWhoPrompt())}`
            )
          }
          className="flex items-center justify-center gap-2 rounded-xl border-2 border-stone-300 bg-white px-4 py-3 text-sm font-bold text-stone-800 transition hover:bg-stone-100"
        >
          <ExternalLink className="h-4 w-4 shrink-0 text-emerald-700" />
          Đối Chiếu Sang ChatGPT
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
   3. BẢN ĐỒ ĐỊNH VỊ HUYỆT ĐẠO KÍNH LÚP CẬN CẢNH 2X & ĐƯỜNG GIÓNG MỐC XƯƠNG
============================================================================ */
interface DynamicExtractedPoint {
  code: string;
  name: string;
  clinicalNote: string;
  pinInfo: PartAcupoint;
}

function extractAllProtocolAcupoints(content: string): DynamicExtractedPoint[] {
  const results: DynamicExtractedPoint[] = [];
  const seen = new Set<string>();

  const regex =
    /([\p{Lu}][\p{Ll}]+(?:\s+[\p{Lu}][\p{Ll}]+){1,3})\s*\(\s*((?:LU|LI|ST|SP|HT|SI|BL|KI|PC|TE|SJ|GB|LR|LV|CV|RN|GV|DU|EX-[A-Z0-9]+)\s*-?\s*\d+)\s*\)/gu;

  for (const line of content.split("\n")) {
    for (const match of line.matchAll(regex)) {
      const rawName = match[1].replace(/^(Huyệt|Tại|Châm|Bấm|Cứu)\s+/i, "").trim();
      const rawCode = match[2].replace(/\s+/g, "").toUpperCase();
      if (!seen.has(rawCode)) {
        seen.add(rawCode);
        const cleanNote = cleanMarkdownFormatting(line);
        const known = PART_ACUPOINTS.find((p) => p.code === rawCode);
        results.push({
          code: rawCode,
          name: known?.name || rawName,
          clinicalNote: cleanNote,
          pinInfo: known || inferFallbackPinByWhoCode(rawCode, rawName, cleanNote),
        });
      }
    }
  }

  const normContent = stripAccents(content || "");
  for (const pt of PART_ACUPOINTS) {
    if (!seen.has(pt.code) && normContent.includes(stripAccents(pt.name))) {
      seen.add(pt.code);
      results.push({
        code: pt.code,
        name: pt.name,
        clinicalNote: `${pt.roleInTreatment}. ${pt.guide}`,
        pinInfo: pt,
      });
    }
  }

  return results;
}

function BodyAcupointDiagram({ content }: { content: string }) {
  const extractedPoints = React.useMemo(() => extractAllProtocolAcupoints(content), [content]);
  const [selectedPt, setSelectedPt] = React.useState<DynamicExtractedPoint | null>(null);
  const [zoomModalOpen, setZoomModalOpen] = React.useState(false);
  const [calibratePin, setCalibratePin] = React.useState(false);
  const [savedPins, setSavedPins] = React.useState<Record<string, { x: number; y: number }>>({});
  const [imgData, setImgData] = React.useState<{
    imageUrl: string;
    sourceLabel: string;
    mode: "exact" | "region";
  } | null>(null);
  const [loadingImg, setLoadingImg] = React.useState(false);

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem("meridian_3d_pins_v2");
      if (raw) setSavedPins(JSON.parse(raw));
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }, []);

  React.useEffect(() => {
    if (extractedPoints.length > 0) setSelectedPt(extractedPoints[0]);
  }, [extractedPoints]);

  const currentPoint = selectedPt || extractedPoints[0];

  React.useEffect(() => {
    if (!currentPoint) return;
    let cancelled = false;
    setLoadingImg(true);

    fetch(
      `/api/acupoint-image?code=${encodeURIComponent(currentPoint.code)}&name=${encodeURIComponent(
        currentPoint.name
      )}`
    )
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && data?.imageUrl) setImgData(data);
      })
      .catch(() => {
        if (!cancelled) {
          setImgData({
            imageUrl: BODY_PART_IMAGES[currentPoint.pinInfo.partKey].src,
            sourceLabel: "Atlas Giải Phẫu Cơ - Xương - Gân",
            mode: "region",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingImg(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentPoint]);

  if (extractedPoints.length === 0 || !currentPoint) return null;

  const pin = currentPoint.pinInfo;
  const activeCoord = savedPins[currentPoint.code] || { x: pin.x, y: pin.y };
  const labelOnLeft = activeCoord.x > 62;

  const handleAtlasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!calibratePin || imgData?.mode !== "region") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Number((((e.clientX - rect.left) / rect.width) * 100).toFixed(1));
    const ny = Number((((e.clientY - rect.top) / rect.height) * 100).toFixed(1));
    const nextPins = { ...savedPins, [currentPoint.code]: { x: nx, y: ny } };
    setSavedPins(nextPins);
    try {
      localStorage.setItem("meridian_3d_pins_v2", JSON.stringify(nextPins));
    } catch {
      // Bỏ qua
    }
  };

  return (
    <div className="mt-7 rounded-2xl border-2 border-[#0f3d2e]/25 bg-[#f7f3e8] p-5 shadow-md">
      {/* Tiêu đề khu vực bản đồ */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#0f3d2e]/15 pb-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0f3d2e] text-amber-200 shadow">
            <MapPin className="h-6 w-6" />
          </div>
          <div>
            <h4 className="text-xl font-extrabold text-[#0f3d2e]">
              Giải Phẫu Định Vị Huyệt Đạo Chuẩn WHO ({extractedPoints.length} huyệt điều trị)
            </h4>
            <p className="text-sm font-medium text-stone-600">
              Hình ảnh giải phẫu cơ – xương – gân trực quan giúp người bệnh dễ dàng xác định đúng khe huyệt
            </p>
          </div>
        </div>
      </div>

      {/* Các nút chuyển đổi huyệt */}
      <div className="mb-5 flex flex-wrap gap-2.5">
        {extractedPoints.map((pt, index) => {
          const isAct = currentPoint.code === pt.code;
          return (
            <button
              key={pt.code}
              type="button"
              onClick={() => setSelectedPt(pt)}
              className={`flex items-center gap-2 rounded-xl border-2 px-4 py-2.5 text-base font-bold transition ${
                isAct
                  ? "border-[#8b1e24] bg-[#8b1e24] text-white shadow-md"
                  : "border-[#0f3d2e]/25 bg-white text-[#0f3d2e] hover:border-[#0f3d2e] hover:bg-emerald-50"
              }`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-extrabold ${
                  isAct ? "bg-white text-[#8b1e24]" : "bg-[#0f3d2e] text-amber-100"
                }`}
              >
                {index + 1}
              </span>
              {pt.name} ({pt.code})
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* CỘT TRÁI: THẺ GIẢI PHẪU 3D CHUẨN MẪU WHO STANDARD */}
        <div className="flex flex-col rounded-2xl border border-stone-300 bg-white p-3.5 shadow-sm lg:col-span-6">
          {/* Thanh phụ điều khiển phía trên thẻ */}
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
            <span className="text-xs font-extrabold uppercase tracking-wider text-stone-600">
              📍 {BODY_PART_IMAGES[pin.partKey].title}
            </span>
            <div className="flex items-center gap-1.5">
              {imgData?.mode === "region" && (
                <button
                  type="button"
                  onClick={() => setCalibratePin((c) => !c)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    calibratePin
                      ? "bg-red-700 text-white"
                      : "border border-stone-300 bg-stone-50 text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  {calibratePin ? "Chạm lên khe xương để lưu tâm" : "🎯 Chỉnh tâm"}
                </button>
              )}
              <button
                type="button"
                onClick={() => setZoomModalOpen(true)}
                className="flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-bold text-stone-700 hover:bg-stone-100"
              >
                <ZoomIn className="h-3.5 w-3.5" /> Mở rộng
              </button>
            </div>
          </div>

          {/* KHUNG CARD GIẢI PHẪU 3D ĐỒNG BỘ MẪU THIẾT KẾ */}
          <div className="overflow-hidden rounded-2xl border border-[#d6cfc2] bg-[#f8f6f0] shadow">
            {/* Header xanh rêu đậm + Huy hiệu WHO STANDARD vàng đồng */}
            <div className="flex items-center justify-between bg-[#1b3b2b] px-4 py-3">
              <span className="text-sm font-extrabold tracking-wide text-[#fef3c7] md:text-base">
                HUYỆT {currentPoint.name.toUpperCase()} ({currentPoint.code})
              </span>
              <span className="rounded-full bg-[#b4833e] px-3 py-0.5 text-[11px] font-extrabold tracking-wider text-white shadow-sm">
                WHO STANDARD
              </span>
            </div>

            {/* Vùng hiển thị Ảnh Giải Phẫu 3D + Kim chỉ điểm O────── [Tên Huyệt] */}
            {loadingImg ? (
              <div className="flex h-[340px] items-center justify-center gap-2 text-base font-semibold text-[#1b3b2b]">
                <Loader2 className="h-6 w-6 animate-spin" />
                Đang tải hình giải phẫu 3D huyệt {currentPoint.name}...
              </div>
            ) : (
              imgData && (
                <div
                  onClick={handleAtlasClick}
                  className={`relative flex min-h-[320px] w-full items-center justify-center overflow-hidden bg-[#f5f3ed] ${
                    calibratePin && imgData.mode === "region" ? "cursor-crosshair ring-2 ring-red-600" : ""
                  }`}
                >
                  <img
                    src={imgData.imageUrl}
                    alt={`Giải phẫu huyệt ${currentPoint.name}`}
                    className="block max-h-[400px] w-full select-none object-contain"
                  />

                  {/* Kim chỉ điểm giải phẫu O────── [Thái Xung (LR3)] giống hệt mẫu */}
                  {imgData.mode === "region" && (
                    <div
                      style={{ left: `${activeCoord.x}%`, top: `${activeCoord.y}%` }}
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                    >
                      {/* Quầng sáng vàng/đỏ làm nổi vùng gân xương dưới huyệt */}
                      <span className="absolute -inset-5 rounded-full bg-amber-400/30 blur-sm" />
                      <span className="absolute -inset-3 animate-ping rounded-full bg-[#9e2a2b]/45" />

                      {/* Vòng tròn tâm huyệt chuẩn y khoa */}
                      <span className="relative flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#9e2a2b] shadow-lg">
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      </span>

                      {/* Đường kẻ ngang & Nhãn tên huyệt sắc nét */}
                      <div
                        className={` absolute top-1/2 flex -translate-y-1/2 items-center ${
                          labelOnLeft ? "right-5 flex-row-reverse" : "left-5 flex-row"
                        }`}
                      >
                        <span className="h-[2.5px] w-10 bg-[#8b1e24] shadow-sm md:w-14" />
                        <span className="whitespace-nowrap rounded-md border border-white/40 bg-[#8b1e24] px-2.5 py-1 text-xs font-extrabold text-white shadow-md">
                          {currentPoint.name} ({currentPoint.code})
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )
            )}

            {/* Thanh Footer chú giải vị trí ngắn gọn ngay đáy thẻ */}
            <div className="border-t border-[#e5dec9] bg-[#fcfaf5] px-4 py-2.5 text-xs font-semibold leading-snug text-stone-800 md:text-[13px]">
              📐 <strong className="text-[#1b3b2b]">Vị trí:</strong>{" "}
              {cleanMarkdownFormatting(pin.guide)}
            </div>
          </div>
        </div>

        {/* CỘT PHẢI: HƯỚNG DẪN TỰ SỜ MỐC XƯƠNG & THAO TÁC DAY BẤM */}
        <div className="space-y-4 lg:col-span-6">
          <div className="space-y-3.5 rounded-2xl border-l-4 border-[#8b1e24] bg-white p-5 shadow">
            <div className="border-b border-stone-100 pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h5 className="text-2xl font-extrabold text-[#1b3b2b]">
                  Huyệt {currentPoint.name} ({currentPoint.code})
                </h5>
                <Badge className="bg-[#1b3b2b] px-3 py-1 text-xs font-bold text-amber-100">
                  {pin.meridian}
                </Badge>
              </div>
              <p className="mt-1.5 text-base font-bold text-[#8b1e24]">
                Công năng chủ trị: {cleanMarkdownFormatting(pin.roleInTreatment)}
              </p>
            </div>

            <div className="space-y-3 text-[16.5px] leading-relaxed text-stone-800">
              <div className="rounded-xl border border-emerald-800/20 bg-emerald-50/70 p-3.5">
                <p className="font-extrabold text-[#1b3b2b]">
                  🖐️ Cách tự sờ mốc xương & đo ngón tay trên người thật:
                </p>
                <p className="mt-1 text-stone-800">{pin.fingerMeasure}</p>
              </div>

              <p>
                <strong className="text-[#1b3b2b]">📐 Định vị giải phẫu chuẩn WHO:</strong>{" "}
                {cleanMarkdownFormatting(pin.guide)}
              </p>

              <p>
                <strong className="text-[#1b3b2b]">🤲 Thao tác day bấm tại nhà:</strong>{" "}
                {pin.acupressureGuide}
              </p>
            </div>

            <div className="rounded-xl border border-amber-300 bg-amber-50/90 p-3.5 text-[15.5px] leading-relaxed text-amber-950">
              <div className="mb-1 flex items-center gap-1.5 font-extrabold text-amber-900">
                <Zap className="h-4 w-4 text-amber-700" />
                Lưu ý An toàn Kỹ thuật WHO:
              </div>
              <p>{pin.electroProtocol}</p>
            </div>
          </div>

          {/* Bảng Quy Ước Đo Thốn */}
          <div className="rounded-xl border border-[#b4833e]/30 bg-white p-3.5 text-xs text-stone-700 shadow-sm">
            <p className="mb-2 flex items-center gap-1.5 text-sm font-extrabold text-[#1b3b2b]">
              <Hand className="h-4 w-4 text-[#b4833e]" />
              Quy ước đo &quot;Thốn&quot; bằng chính bàn tay của người bệnh (Chuẩn WHO):
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div className="rounded-lg bg-[#faf6ec] p-2 text-center">
                <strong className="block text-sm text-[#8b1e24]">1 Thốn</strong>
                Bề ngang đốt giữa ngón tay cái
              </div>
              <div className="rounded-lg bg-[#faf6ec] p-2 text-center">
                <strong className="block text-sm text-[#8b1e24]">1.5 Thốn</strong>
                Khép ngang 2 ngón (trỏ + giữa)
              </div>
              <div className="rounded-lg bg-[#faf6ec] p-2 text-center">
                <strong className="block text-sm text-[#8b1e24]">2 Thốn</strong>
                Khép ngang 3 ngón (trỏ, giữa, áp út)
              </div>
              <div className="rounded-lg bg-[#faf6ec] p-2 text-center">
                <strong className="block text-sm text-[#8b1e24]">3 Thốn</strong>
                Khép ngang 4 ngón tay sát nhau
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hộp thoại Mở rộng toàn màn hình */}
      {zoomModalOpen && imgData && (
        <div
          onClick={() => setZoomModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] max-w-3xl overflow-auto rounded-2xl bg-white p-4 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between border-b pb-2">
              <h4 className="text-lg font-extrabold text-[#1b3b2b]">
                Giải phẫu chi tiết Huyệt {currentPoint.name} ({currentPoint.code})
              </h4>
              <button
                type="button"
                onClick={() => setZoomModalOpen(false)}
                className="rounded-lg bg-stone-100 p-1.5 text-stone-700 hover:bg-stone-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={imgData.imageUrl}
              alt={currentPoint.name}
              className="mx-auto max-h-[78vh] w-auto object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   4. PHIẾU XÁC NHẬN NGUYÊN NHÂN & CƠ ĐỊA NGƯỜI BỆNH (BƯỚC 1)
============================================================================ */
function ClinicalIntakeFormCard({
  symptomTopic,
  quickCauses,
  disabled,
  onConfirmClinicalCase,
}: {
  symptomTopic: string;
  quickCauses: string[];
  disabled: boolean;
  onConfirmClinicalCase: (fullClinicalDescription: string) => void;
}) {
  const [selectedCause, setSelectedCause] = React.useState<string>("");
  const [patientNotes, setPatientNotes] = React.useState<string>("");

  const handleConfirm = () => {
    const base = selectedCause || symptomTopic;
    const extra = patientNotes.trim()
      ? `. Cơ địa & bệnh nền đi kèm của người bệnh: ${patientNotes.trim()}`
      : "";
    onConfirmClinicalCase(`${base}${extra}`);
  };

  return (
    <div className="mt-6 space-y-5 rounded-2xl border-2 border-[#0f3d2e]/25 bg-white p-5 shadow-md">
      <div className="flex items-center gap-2.5 border-b border-stone-200 pb-3">
        <ClipboardList className="h-6 w-6 text-[#0f3d2e]" />
        <div>
          <h4 className="text-lg font-extrabold text-[#0f3d2e]">
            Phiếu Biện Chứng Nguyên Nhân & Cơ Địa Cá Nhân
          </h4>
          <p className="text-sm text-stone-600">
            Mỗi người có nguyên nhân gây bệnh khác nhau — vui lòng chọn tình trạng đúng nhất để nhận phác đồ chuẩn WHO & Bộ Y tế
          </p>
        </div>
      </div>

      {quickCauses.length > 0 && (
        <div className="space-y-2.5">
          <p className="text-base font-bold text-stone-800">
            1. Chọn hoàn cảnh khởi phát & biểu hiện sát với người bệnh nhất:
          </p>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {quickCauses.map((causeOption, idx) => {
              const isChosen = selectedCause === causeOption;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={disabled}
                  onClick={() => setSelectedCause(causeOption)}
                  className={`flex items-start gap-2.5 rounded-xl border-2 p-4 text-left text-[16px] font-semibold leading-snug transition ${
                    isChosen
                      ? "border-[#0f3d2e] bg-[#0f3d2e] text-white shadow-md"
                      : "border-stone-200 bg-[#faf7f0] text-[#0f3d2e] hover:border-[#0f3d2e] hover:bg-emerald-50/50"
                  }`}
                >
                  <CheckCircle2
                    className={`mt-0.5 h-5 w-5 shrink-0 ${
                      isChosen ? "text-amber-300" : "text-emerald-700"
                    }`}
                  />
                  <span>{causeOption}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="space-y-2">
        <label className="block text-base font-bold text-stone-800">
          2. Bổ sung tuổi tác, bệnh nền (Dạ dày, huyết áp, tiểu đường, mang thai...) hoặc triệu chứng riêng:
        </label>
        <textarea
          rows={2}
          value={patientNotes}
          onChange={(e) => setPatientNotes(e.target.value)}
          disabled={disabled}
          placeholder="Ví dụ: Nữ 55 tuổi, đau tăng khi trời lạnh, có tiền sử đau dạ dày và huyết áp cao..."
          className="w-full rounded-xl border-2 border-stone-300 bg-stone-50/60 p-3.5 text-base text-stone-900 placeholder:text-stone-400 focus:border-[#0f3d2e] focus:bg-white focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
        <Button
          type="button"
          disabled={disabled || (!selectedCause && !patientNotes.trim())}
          onClick={handleConfirm}
          className="h-auto rounded-xl bg-[#9e2a2b] px-6 py-3.5 text-base font-extrabold text-white shadow hover:bg-red-800 disabled:opacity-50"
        >
          Đối Chiếu Tài Liệu WHO & Xuất Phác Đồ Phù Hợp
          <ArrowRight className="ml-2 h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}

/* ============================================================================
   5. ĐỊNH DẠNG VĂN BẢN Y KHOA CHUẨN MỰC
============================================================================ */
function renderInlineBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-bold text-[#0f3d2e]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function FormattedClinicalContent({ content }: { content: string }) {
  const lines = content.split("\n");
  return (
    <div className="space-y-3 text-[17.5px] leading-[1.8] text-stone-800">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1.5" />;
		if (/CAUSE_ITEM\s*:|OPTION_CAUSE\s*:/i.test(line)) return null;
        if (line === "---") return <hr key={idx} className="my-4 border-stone-300" />;

        if (line.startsWith("### ") || line.startsWith("## ")) {
          const title = line.replace(/^#{2,4}\s*/, "").replace(/\*\*/g, "");
          return (
            <div
              key={idx}
              className="mt-5 rounded-xl border-l-4 border-[#0f3d2e] bg-[#0f3d2e]/10 px-4 py-2.5 text-lg font-extrabold text-[#0f3d2e] md:text-xl"
            >
              {title}
            </div>
          );
        }

        if (line.startsWith("- ") || line.startsWith("* ")) {
          const itemText = line.slice(2);
          const isRedFlag =
            itemText.includes("⚠️") ||
            itemText.toLowerCase().includes("cờ đỏ") ||
            itemText.toLowerCase().includes("tuyệt đối không");
          return (
            <div
              key={idx}
              className={`flex items-start gap-3 pl-2 ${
                isRedFlag
                  ? "rounded-xl border border-red-300 bg-red-50/90 p-3.5 font-medium text-red-950"
                  : ""
              }`}
            >
              <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-[#b4833e]" />
              <div className="flex-1">{renderInlineBold(itemText)}</div>
            </div>
          );
        }

        if (/^\d+\.\s/.test(line)) {
          return (
            <div
              key={idx}
              className="rounded-xl border border-stone-200/80 bg-[#faf7f0] p-3.5 pl-4 font-medium text-stone-900"
            >
              {renderInlineBold(line)}
            </div>
          );
        }

        return <p key={idx}>{renderInlineBold(line)}</p>;
      })}
    </div>
  );
}

/* ============================================================================
   6. GIAO DIỆN HỌC VIỆN ĐÔNG Y CHÍNH THỐNG (MERIDIAN AI)
============================================================================ */
interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  symptomTopic?: string;
  citations?: Array<{
    id: string;
    documentTitle: string;
    chunkText?: string;
    pageNumber?: number;
  }>;
  incompatibilityAlert?: string | null;
  isEmergency?: boolean;
  needsHospitalReferral?: boolean;
  requiresClinicalIntake?: boolean;
  quickCauses?: string[];
}

const INITIAL_MESSAGE: ChatMessage = {
  id: "initial",
  role: "assistant",
  content: `Kính chào Quý Bác sĩ và Người bệnh. Đây là **Hệ thống Cố Vấn Lâm Sàng Y Học Cổ Truyền Chính Thống (MERIDIAN AI)**.

Toàn bộ dữ liệu phân tích tuân thủ nghiêm ngặt **Tiêu chuẩn Định vị 361 Huyệt vị & An toàn Thực hành Châm cứu của Tổ chức Y tế Thế giới (WHO)** cùng **Phác đồ Chẩn đoán & Điều trị của Bộ Y tế Việt Nam**:
- **Bước 1 — Sàng lọc An toàn & Biện chứng Nguyên nhân:** Đánh giá dấu hiệu Cờ đỏ và xác định căn nguyên khởi phát riêng của từng người bệnh.
- **Bước 2 — Phác đồ Chính thống & Hướng dẫn Định vị Trực quan:** Đề xuất công thức huyệt chuẩn WHO (kèm hình ảnh & cách đo thốn bằng ngón tay), bài thuốc kiểm chứng, hoặc **trấn an & hướng dẫn đến bệnh viện chuyên khoa lân cận** nếu vượt phạm vi tự chăm sóc an toàn.`,
};

const CLINICAL_SUGGESTIONS = [
  "Đau cổ vai gáy",
  "Đau bụng dưới rốn",
  "Liệt dây thần kinh VII ngoại biên",
  "Đau thần kinh tọa",
  "Mất ngủ kéo dài",
  "Trào ngược dạ dày",
];

export default function ChatPage() {
  const [messages, setMessages] = React.useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const sendClinicalQuery = async (queryText: string, skipIntake = false) => {
    const trimmed = queryText.trim();
    if (!trimmed || isLoading) return;

    setMessages((prev) => [
      ...prev,
      { id: `user-${Date.now()}`, role: "user", content: trimmed },
    ]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, skipIntake }),
      });

      const rawText = await res.text();
      let data: Record<string, any> = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error("Máy chủ đang làm mới kết nối, vui lòng bấm gửi lại.");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: "assistant",
          content: data.answer || "Vui lòng kiểm tra trực tiếp tại cơ sở y tế gần nhất.",
          symptomTopic: data.symptomTopic || trimmed,
          citations: data.citations || [],
          incompatibilityAlert: data.incompatibilityAlert || null,
          isEmergency: Boolean(data.isEmergency),
          needsHospitalReferral: Boolean(data.needsHospitalReferral),
          requiresClinicalIntake: Boolean(data.requiresClinicalIntake),
          quickCauses: data.quickCauses || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          symptomTopic: trimmed,
          needsHospitalReferral: true,
          content: `### 🏥 HƯỚNG DẪN AN TOÀN CHO NGƯỜI BỆNH\n\nXin bạn yên tâm và giữ bình tĩnh. Hiện đường truyền đang bận (${
            (err as Error).message
          }). Bạn có thể bấm các nút bên dưới để **tra cứu trực tiếp trên Sổ tay NotebookLM / Gemini / ChatGPT chuẩn WHO** hoặc tìm bệnh viện chuyên khoa gần nhất.`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendClinicalQuery(input, false);
  };

  return (
    <div className="min-h-screen bg-[#f5f1e6] py-6">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        {/* BANNER HỌC VIỆN ĐÔNG Y CHÍNH THỐNG */}
        <div className="mb-6 rounded-3xl border-2 border-[#b4833e]/40 bg-gradient-to-r from-[#0f3d2e] via-[#144c3a] to-[#0f3d2e] p-6 text-white shadow-lg">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-400/15 px-3 py-1 text-xs font-bold tracking-wide text-amber-200">
                  <ShieldCheck className="h-4 w-4 text-amber-300" />
                  CHUẨN HÓA Y VĂN CHÍNH THỐNG WHO & BỘ Y TẾ VIỆT NAM
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-emerald-100">
                  WHO WPRO 361 Acupoints • Dược Điển VN V
                </span>
              </div>
              <h1 className="font-serif text-2xl font-extrabold tracking-tight text-[#faf6ec] md:text-3xl">
                MERIDIAN AI — Cố Vấn Lâm Sàng & Định Vị Huyệt Đạo Y Học Cổ Truyền
              </h1>
              <p className="max-w-3xl text-sm leading-relaxed text-emerald-100/90 md:text-base">
                Hệ thống tra cứu biện chứng luận trị đáng tin cậy, tích hợp liên thông Sổ tay Y văn{" "}
                <strong>NotebookLM</strong>, <strong>Google Gemini</strong>, <strong>ChatGPT</strong> và điều hướng bệnh viện chuyên khoa an toàn cho người bệnh.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={NOTEBOOK_LM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded-xl border border-amber-300/50 bg-amber-400/20 px-4 py-2.5 text-sm font-bold text-amber-100 transition hover:bg-amber-400/30"
              >
                <BookOpen className="h-4 w-4" /> Mở Kho Y Văn NotebookLM
              </a>
              <button
                type="button"
                onClick={() => {
                  setMessages([INITIAL_MESSAGE]);
                  setInput("");
                }}
                className="flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 text-sm font-bold text-white hover:bg-white/20"
              >
                <RotateCcw className="h-4 w-4" /> Khám ca mới
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-1.5 rounded-xl bg-[#b4833e] px-3.5 py-2.5 text-sm font-bold text-white shadow hover:bg-[#9c6f30]"
              >
                <Printer className="h-4 w-4" /> In phiếu tư vấn
              </button>
            </div>
          </div>
        </div>

        {/* KHUNG KHÁM & PHÁC ĐỒ */}
        <div className="rounded-3xl border-2 border-[#b4833e]/30 bg-[#fffdf9] shadow-xl">
          <div className="max-h-[72vh] min-h-[480px] space-y-6 overflow-y-auto p-5 md:p-8">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
              >
                {msg.role === "user" ? (
                  <div className="max-w-3xl rounded-2xl bg-[#0f3d2e] px-6 py-4 text-lg font-medium leading-relaxed text-[#faf6ec] shadow-md">
                    {msg.content}
                  </div>
                ) : (
                  <div
                    className={`w-full rounded-2xl border-2 p-6 shadow-sm ${
                      msg.isEmergency || msg.needsHospitalReferral
                        ? "border-red-600/50 bg-red-50/40"
                        : msg.requiresClinicalIntake
                        ? "border-[#0f3d2e]/30 bg-[#f8f5ec]"
                        : "border-[#b4833e]/25 bg-[#fcfaf4]"
                    }`}
                  >
                    {/* Header từng phản hồi */}
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0f3d2e] font-serif text-base font-extrabold text-amber-200 shadow">
                          醫
                        </div>
                        <div>
                          <span className="block text-lg font-extrabold text-[#0f3d2e]">
                            Hội Đồng Cố Vấn YHCT — MERIDIAN AI
                          </span>
                          <span className="text-xs font-medium text-stone-500">
                            Đối chiếu chuẩn WHO Standard Acupuncture & Phác đồ Bộ Y tế
                          </span>
                        </div>
                      </div>

                      <Badge
                        className={
                          msg.isEmergency || msg.needsHospitalReferral
                            ? "bg-red-700 px-3.5 py-1 text-xs font-bold text-white"
                            : msg.requiresClinicalIntake
                            ? "bg-[#0f3d2e] px-3.5 py-1 text-xs font-bold text-amber-100"
                            : "bg-[#b4833e] px-3.5 py-1 text-xs font-bold text-white"
                        }
                      >
                        {msg.isEmergency || msg.needsHospitalReferral ? (
                          <span className="flex items-center gap-1.5">
                            <Building2 className="h-3.5 w-3.5" /> Khuyến Nghị Khám Bệnh Viện Chuyên Khoa
                          </span>
                        ) : msg.requiresClinicalIntake ? (
                          <span className="flex items-center gap-1.5">
                            <Stethoscope className="h-3.5 w-3.5" /> Bước 1: Thăm Khám & Xác Định Nguyên Nhân
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5">
                            <Sparkles className="h-3.5 w-3.5" /> Bước 2: Phác Đồ Chính Thống & Định Vị Huyệt
                          </span>
                        )}
                      </Badge>
                    </div>

                    {msg.incompatibilityAlert && (
                      <div className="mb-4 flex items-start gap-3 rounded-xl border-2 border-red-600 bg-red-50 p-4 text-base font-bold text-red-900">
                        <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-red-600" />
                        <span>{msg.incompatibilityAlert}</span>
                      </div>
                    )}

                    <FormattedClinicalContent content={msg.content} />

                    {/* Bước 1: Phiếu chọn nguyên nhân & cơ địa */}
                    {msg.requiresClinicalIntake && (
                      <ClinicalIntakeFormCard
                        symptomTopic={msg.symptomTopic || "Triệu chứng lâm sàng"}
                        quickCauses={msg.quickCauses || []}
                        disabled={isLoading}
                        onConfirmClinicalCase={(fullCase) => sendClinicalQuery(fullCase, true)}
                      />
                    )}

                    {/* Bước 2: Sơ đồ huyệt đạo trực quan + Trạm liên kết NotebookLM / ChatGPT / Bệnh viện gần nhất */}
                    {!msg.requiresClinicalIntake && msg.id !== "initial" && (
                      <>
                        {!msg.isEmergency && <BodyAcupointDiagram content={msg.content} />}
                        <ExternalVerificationAndHospitalHub
                          clinicalQuery={msg.symptomTopic || "Tra cứu Y học cổ truyền"}
                          highlightReferral={Boolean(msg.isEmergency || msg.needsHospitalReferral)}
                        />
                      </>
                    )}

                    {/* Nguồn Y Văn Chính Thống */}
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="mt-6 border-t border-stone-200 pt-4">
                        <p className="mb-2.5 flex items-center gap-2 text-sm font-extrabold text-[#0f3d2e]">
                          <BookOpen className="h-4 w-4 text-[#b4833e]" />
                          Hệ Thống Tài Liệu Chính Thống Tham Chiếu:
                        </p>
                        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                          {msg.citations.map((cit) => (
                            <div
                              key={cit.id}
                              className="rounded-xl border border-[#b4833e]/25 bg-[#faf7f0] px-3.5 py-2.5 text-xs text-stone-700"
                            >
                              <span className="font-bold text-[#0f3d2e]">
                                [{cit.id}] {cit.documentTitle}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-3 rounded-2xl border border-[#b4833e]/30 bg-[#faf7f0] px-6 py-5 text-base font-semibold text-[#0f3d2e]">
                <Loader2 className="h-6 w-6 animate-spin text-[#b4833e]" />
                Đang đối chiếu tiêu chuẩn thực hành YHCT của WHO & Bộ Y tế Việt Nam...
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Ô NHẬP TRIỆU CHỨNG */}
          <div className="space-y-4 rounded-b-3xl border-t border-[#b4833e]/25 bg-[#f7f3e8] p-4 md:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-extrabold text-[#0f3d2e]">Tra cứu mẫu chuẩn WHO:</span>
              {CLINICAL_SUGGESTIONS.map((sug, i) => (
                <button
                  key={i}
                  type="button"
                  disabled={isLoading}
                  onClick={() => sendClinicalQuery(sug, false)}
                  className="rounded-full border border-[#0f3d2e]/25 bg-white px-3.5 py-1.5 text-sm font-semibold text-[#0f3d2e] transition hover:border-[#0f3d2e] hover:bg-[#0f3d2e] hover:text-white"
                >
                  {sug}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Nhập triệu chứng hoặc bệnh lý cần tư vấn (VD: Đau cổ vai gáy, Đau bụng dưới, Mất ngủ...)..."
                className="flex-1 rounded-2xl border-2 border-stone-300 bg-white px-5 py-4 text-base text-stone-900 placeholder:text-stone-400 focus:border-[#0f3d2e] focus:outline-none md:text-lg"
              />
              <Button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="h-auto rounded-2xl bg-[#0f3d2e] px-8 py-4 text-base font-extrabold text-amber-100 shadow-md hover:bg-[#16523f] md:text-lg"
              >
                <Send className="mr-2 h-5 w-5" />
                Thăm Khám Ngay
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}