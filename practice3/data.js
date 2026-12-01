// 가상의 동네 카페 매출 데이터 (30일 × 메뉴 5종 판매량 및 매출)
// 虚构社区咖啡店销售数据（30天 × 5种菜单销量与销售额）

const CAFE_INFO = {
  nameKo: "햇살골목 동네 카페",
  nameZh: "阳光巷社区咖啡馆",
  period: "2026-11-01 ~ 2026-11-30 (30일 / 30天)",
  currency: "KRW"
};

const CAFE_MENUS = [
  { key: "americano", nameKo: "아메리카노", nameZh: "美式咖啡", price: 4000, color: "#6366f1" },
  { key: "latte", nameKo: "카페라떼", nameZh: "拿铁咖啡", price: 4500, color: "#0ea5e9" },
  { key: "vanilla", nameKo: "바닐라라떼", nameZh: "香草拿铁", price: 5000, color: "#f59e0b" },
  { key: "matcha", nameKo: "말차크림라떼", nameZh: "抹茶奶油拿铁", price: 5500, color: "#10b981" },
  { key: "sandwich", nameKo: "크루아상 샌드위치", nameZh: "可颂三明治", price: 6000, color: "#ec4899" }
];

// 30일 일별 메뉴 5종 판매량 (수량)
const RAW_DAILY_QUANTITIES = [
  { date: "2026-11-01", quantities: { americano: 58, latte: 42, vanilla: 28, matcha: 22, sandwich: 31 } },
  { date: "2026-11-02", quantities: { americano: 41, latte: 27, vanilla: 16, matcha: 12, sandwich: 18 } },
  { date: "2026-11-03", quantities: { americano: 45, latte: 30, vanilla: 19, matcha: 14, sandwich: 20 } },
  { date: "2026-11-04", quantities: { americano: 47, latte: 33, vanilla: 21, matcha: 15, sandwich: 22 } },
  { date: "2026-11-05", quantities: { americano: 49, latte: 31, vanilla: 20, matcha: 17, sandwich: 21 } },
  { date: "2026-11-06", quantities: { americano: 55, latte: 38, vanilla: 25, matcha: 20, sandwich: 26 } },
  { date: "2026-11-07", quantities: { americano: 64, latte: 46, vanilla: 32, matcha: 25, sandwich: 34 } },
  { date: "2026-11-08", quantities: { americano: 60, latte: 43, vanilla: 29, matcha: 24, sandwich: 32 } },
  { date: "2026-11-09", quantities: { americano: 42, latte: 28, vanilla: 17, matcha: 13, sandwich: 17 } },
  { date: "2026-11-10", quantities: { americano: 46, latte: 31, vanilla: 18, matcha: 15, sandwich: 19 } },
  { date: "2026-11-11", quantities: { americano: 50, latte: 34, vanilla: 22, matcha: 18, sandwich: 23 } },
  { date: "2026-11-12", quantities: { americano: 48, latte: 32, vanilla: 21, matcha: 16, sandwich: 22 } },
  { date: "2026-11-13", quantities: { americano: 56, latte: 40, vanilla: 26, matcha: 21, sandwich: 28 } },
  { date: "2026-11-14", quantities: { americano: 66, latte: 48, vanilla: 34, matcha: 27, sandwich: 36 } },
  { date: "2026-11-15", quantities: { americano: 62, latte: 44, vanilla: 30, matcha: 25, sandwich: 33 } },
  { date: "2026-11-16", quantities: { americano: 40, latte: 26, vanilla: 15, matcha: 11, sandwich: 16 } },
  { date: "2026-11-17", quantities: { americano: 44, latte: 29, vanilla: 18, matcha: 14, sandwich: 20 } },
  { date: "2026-11-18", quantities: { americano: 49, latte: 35, vanilla: 22, matcha: 17, sandwich: 24 } },
  { date: "2026-11-19", quantities: { americano: 51, latte: 36, vanilla: 23, matcha: 19, sandwich: 25 } },
  { date: "2026-11-20", quantities: { americano: 57, latte: 41, vanilla: 27, matcha: 22, sandwich: 29 } },
  { date: "2026-11-21", quantities: { americano: 68, latte: 50, vanilla: 35, matcha: 28, sandwich: 38 } },
  { date: "2026-11-22", quantities: { americano: 63, latte: 45, vanilla: 31, matcha: 26, sandwich: 35 } },
  { date: "2026-11-23", quantities: { americano: 43, latte: 29, vanilla: 17, matcha: 13, sandwich: 19 } },
  { date: "2026-11-24", quantities: { americano: 47, latte: 32, vanilla: 20, matcha: 15, sandwich: 21 } },
  { date: "2026-11-25", quantities: { americano: 50, latte: 35, vanilla: 22, matcha: 18, sandwich: 23 } },
  { date: "2026-11-26", quantities: { americano: 52, latte: 37, vanilla: 24, matcha: 19, sandwich: 24 } },
  { date: "2026-11-27", quantities: { americano: 59, latte: 42, vanilla: 28, matcha: 23, sandwich: 30 } },
  { date: "2026-11-28", quantities: { americano: 70, latte: 52, vanilla: 36, matcha: 29, sandwich: 39 } },
  { date: "2026-11-29", quantities: { americano: 65, latte: 47, vanilla: 32, matcha: 27, sandwich: 36 } },
  { date: "2026-11-30", quantities: { americano: 44, latte: 30, vanilla: 18, matcha: 14, sandwich: 18 } }
];

// 일별 메뉴별 매출 및 총매출 계산 (30일 × 5종 판매량과 매출)
const DAILY_SALES_DATA = RAW_DAILY_QUANTITIES.map((day) => {
  const revenues = {};
  let totalQuantity = 0;
  let totalRevenue = 0;

  CAFE_MENUS.forEach((menu) => {
    const qty = day.quantities[menu.key];
    const rev = qty * menu.price;
    revenues[menu.key] = rev;
    totalQuantity += qty;
    totalRevenue += rev;
  });

  return {
    date: day.date,
    quantities: day.quantities,
    revenues,
    totalQuantity,
    totalRevenue
  };
});
