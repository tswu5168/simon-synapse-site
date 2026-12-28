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
  /** light：淺底、不透明線段，顏色代表線段的傾斜角度 */
  theme?: "light";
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
}
