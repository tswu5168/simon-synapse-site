export type KakeyaMode = "interactive" | "immersive" | "learn";

export interface Direction3 {
  x: number;
  y: number;
  z: number;
}

export interface SegmentInstance {
  center: Direction3;
  direction: Direction3;
  length: 1;
}

export interface SegmentOptions {
  count: number;
  dispersion: number;
  seed: number;
}

export interface KakeyaSceneConfig {
  mode: KakeyaMode;
  count: number;
  tubeRadius: number;
  dispersion: number;
  rotationSpeed: number;
  seed: number;
  background: number;
  /** light：淺底、不透明線段；glow：暗底、會互相疊亮的光線。顏色都代表傾斜角度 */
  theme: "light" | "glow";
  /** 平躺、斜、直立三個角度的顏色 */
  palette?: readonly [number, number, number];
  /** 只畫出其中幾根（例如教學第一步只畫 1 根） */
  visible?: number;
  /** 標出某個方向，以及離它最近的線段 */
  pick?: Direction3 | null;
}

export interface RuntimeState {
  visible: boolean;
  paused: boolean;
  reducedMotion: boolean;
}

export interface KakeyaSceneController {
  update(patch: Partial<KakeyaSceneConfig>): void;
  setPaused(paused: boolean): void;
  setVisible(visible: boolean): void;
  setReducedMotion(reducedMotion: boolean): void;
  renderOnce(): void;
  destroy(): void;
}

export interface KakeyaView extends KakeyaSceneController {
  /** 小於 1 拉近，大於 1 拉遠 */
  zoomBy(factor: number): void;
  orbitBy(horizontal: number, vertical: number): void;
  resetView(): void;
  /** 把目前畫面存成 PNG */
  snapshot(): Promise<Blob | null>;
}
