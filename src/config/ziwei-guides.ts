export interface ZiweiGuide {
  slug: string;
  title: string;
  short: string;
  description: string;
  publishedAt: string;
  updatedAt: string;
}

export const ZIWEI_GUIDES: ZiweiGuide[] = [
  {
    slug: "2027-liunian",
    title: "2027 紫微斗數流年：丁未年四化落在你哪一宮",
    short: "2027 丁未年流年四化",
    description:
      "2027 是丁未年，四化為太陰化祿、天同化權、天機化科、巨門化忌。輸入生日，直接算出四化落在你本命哪一宮，以及流年命宮在哪裡。",
    publishedAt: "2026-12-15",
    updatedAt: "2026-12-15",
  },
  {
    slug: "main-star",
    title: "我是哪一顆主星？紫微斗數 14 主星坐命性格對照",
    short: "14 主星坐命對照",
    description:
      "命宮主星是紫微斗數最常被問的問題。輸入生日查出你的命宮主星，再對照 14 主星的性格關鍵字、優勢與盲點，空宮與雙星也一併說明。",
    publishedAt: "2026-12-15",
    updatedAt: "2026-12-15",
  },
  {
    slug: "birth-time",
    title: "出生時間怎麼校正？台灣夏令時間與真太陽時",
    short: "出生時間校正",
    description:
      "台灣 1946–1979 年間有多年實施夏令時間，出生證明上的時間可能快 1 小時；再加上經度與均時差，時辰可能整個換掉。附年表、縣市修正表與線上計算。",
    publishedAt: "2026-12-15",
    updatedAt: "2026-12-15",
  },
];
