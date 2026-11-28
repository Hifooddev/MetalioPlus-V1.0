// Dual Normal (Gregorian / Dương lịch) & Lunar (Âm lịch) Calendar + Almanac calculator.

export interface AlmanacDayInfo {
  gregDateStr: string;
  gregFullVi: string;
  weekdayStr: string;
  weekdayVi: string;
  lunarYear: number;
  lunarMonth: number;
  lunarDay: number;
  lunarLeap: boolean;
  lunarDateStr: string;
  lunarDateVi: string;
  lunarShortVi: string;
  yearGanZhi: string;
  yearCanChiVi: string;
  zodiac: string;
  zodiacVi: string;
  monthGanZhi: string;
  dayGanZhi: string;
  dayCanChiVi: string;
  currentTerm: string;
  nextTerm: string;
  daysToNextTerm: number;
  yi: string[];
  ji: string[];
  yiVi: string[];
  jiVi: string[];
  clash: string;
}

export interface CalendarCell {
  date: Date;
  gregDay: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  lunarDay: number;
  lunarMonth: number;
  lunarLeap: boolean;
  lunarBadge: string;
  isSolarTerm?: string;
}

const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const STEMS_VI = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];

const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const BRANCHES_VI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];

const ZODIAC = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];
const ZODIAC_VI = ['Tý (Chuột)', 'Sửu (Trâu)', 'Dần (Hổ)', 'Mão (Mèo)', 'Thìn (Rồng)', 'Tỵ (Rắn)', 'Ngọ (Ngựa)', 'Mùi (Dê)', 'Thân (Khỉ)', 'Dậu (Gà)', 'Tuất (Chó)', 'Hợi (Lợn)'];

const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
const WEEKDAYS_VI = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

const LUNAR_MONTHS = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];
const LUNAR_MONTHS_VI = [
  'Tháng Giêng', 'Tháng Hai', 'Tháng Ba', 'Tháng Tư', 'Tháng Năm', 'Tháng Sáu',
  'Tháng Bảy', 'Tháng Tám', 'Tháng Chín', 'Tháng Mười', 'Tháng Một', 'Tháng Chạp',
];

const LUNAR_DAYS = [
  '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十',
];

const SOLAR_TERMS: Array<{ name: string; month: number; approxDay: number }> = [
  { name: 'Tiểu Hàn', month: 1, approxDay: 5 },
  { name: 'Đại Hàn', month: 1, approxDay: 20 },
  { name: 'Lập Xuân', month: 2, approxDay: 4 },
  { name: 'Vũ Thủy', month: 2, approxDay: 19 },
  { name: 'Kinh Trập', month: 3, approxDay: 6 },
  { name: 'Xuân Phân', month: 3, approxDay: 21 },
  { name: 'Thanh Minh', month: 4, approxDay: 5 },
  { name: 'Cốc Vũ', month: 4, approxDay: 20 },
  { name: 'Lập Hạ', month: 5, approxDay: 6 },
  { name: 'Tiểu Mãn', month: 5, approxDay: 21 },
  { name: 'Mang Chủng', month: 6, approxDay: 6 },
  { name: 'Hạ Chí', month: 6, approxDay: 21 },
  { name: 'Tiểu Thử', month: 7, approxDay: 7 },
  { name: 'Đại Thử', month: 7, approxDay: 23 },
  { name: 'Lập Thu', month: 8, approxDay: 8 },
  { name: 'Xử Thử', month: 8, approxDay: 23 },
  { name: 'Bạch Lộ', month: 9, approxDay: 8 },
  { name: 'Thu Phân', month: 9, approxDay: 23 },
  { name: 'Hàn Lộ', month: 10, approxDay: 8 },
  { name: 'Sương Giáng', month: 10, approxDay: 23 },
  { name: 'Lập Đông', month: 11, approxDay: 7 },
  { name: 'Tiểu Tuyết', month: 11, approxDay: 22 },
  { name: 'Đại Tuyết', month: 12, approxDay: 7 },
  { name: 'Đông Chí', month: 12, approxDay: 22 },
];

const YI_POOL: string[][] = [
  ['读书', '静思', '整理书架', '沏茶'],
  ['翻阅长卷', '抄录金句', '早睡', '散步'],
  ['立志', '开新书', '校对笔记', '会友'],
  ['晨读', '临帖', '听雨', '断舍离'],
  ['复盘', '整理目录', '小憩', '远眺'],
  ['夜读', '写日记', '修身', '慢行'],
  ['精读', '归档', '晒书', '品茗'],
  ['温故', '静坐', '摘抄', '赏月'],
  ['换字体', '清缓存', '探索新章', '思考'],
  ['收心', '重温旧作', '早起', '行路'],
  ['守静', '排版微调', '独处', '熄灯'],
  ['完结一卷', '蓄锐', '归零', '安眠'],
];

const JI_POOL: string[][] = [
  ['熬夜', '浮躁', '半途而废', '贪多'],
  ['久坐', '急功近利', '分心', '争执'],
  ['拖延', '草率', '盲目换书', '喧哗'],
  ['过劳', '强求', '忽略休眠', '琐碎'],
  ['暴饮', '焦虑', '乱删书签', '空谈'],
  ['敷衍', '熬眼', '急躁翻页', '失眠'],
  ['骄矜', '虚耗', '无序', '怠惰'],
  ['犹豫', '过度刷新', '多虑', '苛责'],
  ['鲁莽', '忘本', '堆积未读', '叹息'],
  ['固执', '滞留', '失约', '疲惫'],
  ['躁动', '喧嚣', '强行通宵', '轻言'],
  ['贪婪', '自扰', '忘却初衷', '耗神'],
];

const YI_POOL_VI: string[][] = [
  ['Đọc sách', 'Thiền định', 'Sắp xếp kệ', 'Thưởng trà'],
  ['Đọc trường thiên', 'Chép trích dẫn', 'Ngủ sớm', 'Dạo bộ'],
  ['Lập chí', 'Mở sách mới', 'Ghi chú', 'Gặp bạn hiền'],
  ['Đọc sớm', 'Luyện chữ', 'Nghe mưa', 'Tối giản'],
  ['Ôn tập', 'Xếp thư mục', 'Nghỉ ngơi', 'Ngắm cảnh'],
  ['Đọc đêm', 'Viết nhật ký', 'Tu dưỡng', 'Đi chậm'],
  ['Đọc kỹ', 'Lưu trữ', 'Phơi sách', 'Uống trà'],
  ['Ôn cố', 'Tĩnh tọa', 'Trích lục', 'Ngắm trăng'],
  ['Đổi font chữ', 'Dọn bộ nhớ', 'Đọc chương mới', 'Suy ngẫm'],
  ['Tĩnh tâm', 'Đọc lại sách cũ', 'Dậy sớm', 'Du ngoạn'],
  ['Giữ tĩnh lặng', 'Chỉnh lề trang', 'Tự tại', 'Nghỉ mắt'],
  ['Hoàn thành quyển', 'Tích đức', 'Buông bỏ', 'An giấc'],
];

const JI_POOL_VI: string[][] = [
  ['Thức khuya', 'Nóng vội', 'Bỏ dở', 'Tham nhiều'],
  ['Ngồi quá lâu', 'Hấp tấp', 'Phân tâm', 'Tranh cãi'],
  ['Trì hoãn', 'Qua loa', 'Đổi sách liên tục', 'Ồn ào'],
  ['Quá sức', 'Gượng ép', 'Quên nghỉ ngơi', 'Vụn vặt'],
  ['Ăn uống quá độ', 'Lo âu', 'Xóa nhầm dấu trang', 'Nói suông'],
  ['Làm cho xong', 'Mỏi mắt', 'Lật trang vội', 'Mất ngủ'],
  ['Kiêu ngạo', 'Lãng phí', 'Bừa bộn', 'Lười biếng'],
  ['Do dự', 'Làm mới quá mức', 'Lo nghĩ nhiều', 'Khắt khe'],
  ['Hấp tấp', 'Quên gốc', 'Chất đống sách', 'Than phiền'],
  ['Cố chấp', 'Trì trệ', 'Trễ hẹn', 'Mệt mỏi'],
  ['Bồn chồn', 'Huyên náo', 'Thức trắng đêm', 'Nói vội'],
  ['Tham lam', 'Tự làm phiền', 'Quên tâm nguyện', 'Hao thần'],
];

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

function julianDayNumber(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

const LUNAR_FORMATTER: Intl.DateTimeFormat | null = (() => {
  try {
    return new Intl.DateTimeFormat('zh-CN-u-ca-chinese', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    });
  } catch {
    return null;
  }
})();

function extractLunarParts(date: Date): {
  lunarYear: number;
  lunarMonth: number;
  lunarDay: number;
  isLeap: boolean;
} {
  const year = date.getFullYear();
  let lunarMonth = date.getMonth() + 1;
  let lunarDay = date.getDate();
  let lunarYear = year;
  let isLeap = false;
  if (!LUNAR_FORMATTER) {
    return { lunarYear, lunarMonth, lunarDay, isLeap };
  }
  try {
    const parts = LUNAR_FORMATTER.formatToParts(date);
    for (const p of parts) {
      if ((p.type as string) === 'relatedYear') {
        const parsed = parseInt(p.value, 10);
        if (!Number.isNaN(parsed)) lunarYear = parsed;
      } else if (p.type === 'month') {
        isLeap = p.value.includes('闰');
        const num = parseInt(p.value.replace(/[^\d]/g, ''), 10);
        if (!Number.isNaN(num)) lunarMonth = num;
      } else if (p.type === 'day') {
        const num = parseInt(p.value.replace(/[^\d]/g, ''), 10);
        if (!Number.isNaN(num)) lunarDay = num;
      }
    }
  } catch {
    // Fallback keeps Gregorian numbers
  }
  return { lunarYear, lunarMonth, lunarDay, isLeap };
}

export function computeChineseAlmanac(date: Date): AlmanacDayInfo {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekday = date.getDay();

  const { lunarYear, lunarMonth, lunarDay, isLeap } = extractLunarParts(date);

  const yearStemIdx = mod(lunarYear - 4, 10);
  const yearBranchIdx = mod(lunarYear - 4, 12);

  const jdn = julianDayNumber(year, month, day);
  const offset = jdn - 2451545;
  const dayStemIdx = mod(4 + offset, 10);
  const dayBranchIdx = mod(6 + offset, 12);

  const monthBranchIdx = mod(lunarMonth + 1, 12);
  const monthStemStart = mod(yearStemIdx * 2 + 2, 10);
  const monthStemIdx = mod(monthStemStart + (lunarMonth - 1), 10);

  const mdValue = month * 100 + day;
  let termIdx = SOLAR_TERMS.length - 1;
  for (let i = 0; i < SOLAR_TERMS.length; i++) {
    const tVal = SOLAR_TERMS[i].month * 100 + SOLAR_TERMS[i].approxDay;
    if (mdValue >= tVal) {
      termIdx = i;
    }
  }
  const nextTermIdx = (termIdx + 1) % SOLAR_TERMS.length;
  const nextTerm = SOLAR_TERMS[nextTermIdx];
  const nextYear = nextTermIdx === 0 && month === 12 ? year + 1 : year;
  const nextTermDate = new Date(nextYear, nextTerm.month - 1, nextTerm.approxDay);
  const todayMidnight = new Date(year, month - 1, day);
  let daysToNextTerm = Math.round((nextTermDate.getTime() - todayMidnight.getTime()) / 86400000);
  if (daysToNextTerm <= 0) daysToNextTerm += 15;

  const clashBranchIdx = mod(dayBranchIdx + 6, 12);
  const lunarMonthLabel = `${isLeap ? '闰' : ''}${LUNAR_MONTHS[mod(lunarMonth - 1, 12)]}`;
  const lunarDayLabel = LUNAR_DAYS[mod(lunarDay - 1, 30)];

  const lunarMonthVi = `${isLeap ? 'Nhuận ' : ''}${LUNAR_MONTHS_VI[mod(lunarMonth - 1, 12)]}`;
  const yearCanChiVi = `${STEMS_VI[yearStemIdx]} ${BRANCHES_VI[yearBranchIdx]}`;
  const dayCanChiVi = `${STEMS_VI[dayStemIdx]} ${BRANCHES_VI[dayBranchIdx]}`;

  return {
    gregDateStr: `${year}.${String(month).padStart(2, '0')}.${String(day).padStart(2, '0')}`,
    gregFullVi: `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`,
    weekdayStr: WEEKDAYS[weekday],
    weekdayVi: WEEKDAYS_VI[weekday],
    lunarYear,
    lunarMonth,
    lunarDay,
    lunarLeap: isLeap,
    lunarDateStr: `${lunarMonthLabel}${lunarDayLabel}`,
    lunarDateVi: `Ngày ${lunarDay} ${lunarMonthVi} (${yearCanChiVi})`,
    lunarShortVi: `${lunarDay}/${lunarMonth}${isLeap ? 'N' : ''} ÂL`,
    yearGanZhi: `${STEMS[yearStemIdx]}${BRANCHES[yearBranchIdx]}`,
    yearCanChiVi,
    zodiac: ZODIAC[yearBranchIdx],
    zodiacVi: ZODIAC_VI[yearBranchIdx],
    monthGanZhi: `${STEMS[monthStemIdx]}${BRANCHES[monthBranchIdx]}`,
    dayGanZhi: `${STEMS[dayStemIdx]}${BRANCHES[dayBranchIdx]}`,
    dayCanChiVi,
    currentTerm: SOLAR_TERMS[termIdx].name,
    nextTerm: nextTerm.name,
    daysToNextTerm,
    yi: YI_POOL[dayBranchIdx],
    ji: JI_POOL[dayBranchIdx],
    yiVi: YI_POOL_VI[dayBranchIdx],
    jiVi: JI_POOL_VI[dayBranchIdx],
    clash: `Xung ${BRANCHES_VI[clashBranchIdx]}`,
  };
}

export function getMonthCalendarGrid(year: number, monthIndex0: number): CalendarCell[] {
  const today = new Date();
  const firstOfMonth = new Date(year, monthIndex0, 1);
  const startOffset = firstOfMonth.getDay(); // 0=Sun..6=Sat
  const gridStart = new Date(year, monthIndex0, 1 - startOffset);

  const cells: CalendarCell[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
    const { lunarMonth, lunarDay, isLeap } = extractLunarParts(d);
    const isToday =
      d.getFullYear() === today.getFullYear() &&
      d.getMonth() === today.getMonth() &&
      d.getDate() === today.getDate();

    const lunarBadge =
      lunarDay === 1
        ? `${lunarDay}/${lunarMonth}${isLeap ? 'N' : ''}`
        : `${lunarDay}`;

    const matchTerm = SOLAR_TERMS.find(
      (t) => t.month === d.getMonth() + 1 && t.approxDay === d.getDate()
    );

    cells.push({
      date: d,
      gregDay: d.getDate(),
      inCurrentMonth: d.getMonth() === monthIndex0,
      isToday,
      lunarDay,
      lunarMonth,
      lunarLeap: isLeap,
      lunarBadge,
      isSolarTerm: matchTerm?.name,
    });
  }
  return cells;
}
