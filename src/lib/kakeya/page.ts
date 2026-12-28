import { mountKakeyaScene } from "./scene";
import type { KakeyaSceneConfig, KakeyaView } from "./types";

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;

/** 三個掛谷頁面共用：啟動模型、失敗時顯示說明、接上視角按鈕。 */
export function startKakeyaPage(config: KakeyaSceneConfig) {
  const host = document.querySelector<HTMLElement>(
    `[data-kakeya-host][data-mode="${config.mode}"]`,
  )!;
  let scene: KakeyaView | undefined;
  try {
    scene = mountKakeyaScene(host, config);
  } catch {
    host.dataset.state = "error";
    host.querySelector("[data-kakeya-loading]")?.setAttribute("hidden", "");
    host.querySelector("[data-kakeya-error]")?.removeAttribute("hidden");
  }

  byId("zoom-in")?.addEventListener("click", () => scene?.zoomBy(0.85));
  byId("zoom-out")?.addEventListener("click", () => scene?.zoomBy(1 / 0.85));

  const motion = byId<HTMLButtonElement>("toggle-motion");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = false;
  const setPaused = (value: boolean) => {
    paused = value;
    scene?.setPaused(paused);
    if (motion) motion.textContent = paused ? "繼續旋轉" : "暫停旋轉";
  };
  motion?.addEventListener("click", () => setPaused(!paused));
  const syncMotion = () => {
    if (motion) motion.hidden = reduced.matches;
  };
  reduced.addEventListener("change", syncMotion);
  syncMotion();

  window.addEventListener("pagehide", () => scene?.destroy(), { once: true });
  return { host, scene, reduced, setPaused };
}

/** 調整桿左側填色的比例 */
export function fillSlider(input: HTMLInputElement) {
  const min = Number(input.min);
  const share = (Number(input.value) - min) / (Number(input.max) - min);
  input.style.setProperty("--fill", `${share * 100}%`);
}
