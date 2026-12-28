/** 沉浸藝術頁的光線排法與顏色（依序為平躺、斜、直立） */
export const KAKEYA_SHAPES = {
  burst: { count: 512, tubeRadius: 0.0035, dispersion: 0.12 },
  orb: { count: 512, tubeRadius: 0.003, dispersion: 0 },
  nebula: { count: 512, tubeRadius: 0.0035, dispersion: 0.5 },
} as const;

export const KAKEYA_COLORS = {
  dusk: [0xffa21f, 0xf0406e, 0x4a5cff],
  aurora: [0x1fd6a0, 0x2f9bff, 0xa05cff],
  moon: [0xffe3b0, 0xc9d4ff, 0x7f9dff],
} as const;
