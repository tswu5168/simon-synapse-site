import {
  AdditiveBlending,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DynamicDrawUsage,
  FogExp2,
  Group,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Quaternion,
  Scene,
  Spherical,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
  type Material,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { createAdaptiveQualityMonitor } from "./adaptive-quality";
import { createSegmentInstances } from "./math";
import { nearestLine } from "./metrics";
import { createKakeyaSceneController } from "./scene-controller";
import type {
  Direction3,
  KakeyaSceneConfig,
  KakeyaSceneController,
  KakeyaView,
} from "./types";

const UP = new Vector3(0, 1, 0);
// 平躺 → 斜 → 直立（與頁面上的圖例一致）
const TILT_PALETTE = [0xf0a000, 0xd8315b, 0x2335c9] as const;
const PICK_LINE = new Color(0x15151c);
const PICK_NEAREST = new Color(0xd0103f);
const VIEW_DISTANCE = 2.35;

function showSceneError(host: HTMLElement) {
  host.querySelector<HTMLElement>("[data-kakeya-loading]")?.setAttribute(
    "hidden",
    "",
  );
  host.querySelector<HTMLElement>("[data-kakeya-error]")?.removeAttribute(
    "hidden",
  );
  host.dataset.state = "error";
}

export function mountKakeyaScene(
  host: HTMLElement,
  initial: KakeyaSceneConfig,
): KakeyaView {
  const canvas = host.querySelector<HTMLCanvasElement>("canvas");
  if (!canvas) throw new Error("Kakeya canvas is missing");

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 0.05, 20);
  camera.position.set(1.9, 1.35, 2.15);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = false;
  controls.enablePan = false;
  controls.minDistance = 1.15;
  controls.maxDistance = 4.5;
  // 直向滑動留給頁面捲動，橫向拖曳與雙指才控制模型
  canvas.style.touchAction = "pan-y";

  const root = new Group();
  scene.add(root);
  scene.add(new HemisphereLight(0xffffff, 0xb9bccb, 2.3));
  const sun = new DirectionalLight(0xffffff, 1.9);
  sun.position.set(1.5, 3, 2);
  scene.add(sun);

  let tubes: InstancedMesh | undefined;
  let markers: Mesh[] = [];
  // 標示線畫在最上層，才不會被其他線段擋住
  const addMarker = (
    color: Color,
    radius: number,
    length: number,
    along: Direction3,
    center: Direction3,
  ) => {
    const material = new MeshBasicMaterial({ color, depthTest: false, transparent: true });
    const marker = new Mesh(new CylinderGeometry(radius, radius, length, 12), material);
    marker.renderOrder = 1 + markers.length;
    marker.quaternion.setFromUnitVectors(UP, new Vector3(along.x, along.y, along.z));
    marker.position.set(center.x, center.y, center.z);
    markers.push(marker);
    root.add(marker);
  };
  const removeMarkers = () => {
    markers.forEach((marker) => {
      root.remove(marker);
      marker.geometry.dispose();
      (marker.material as Material).dispose();
    });
    markers = [];
  };
  const removeTubes = () => {
    if (!tubes) return;
    root.remove(tubes);
    tubes.geometry.dispose();
    (tubes.material as Material).dispose();
    tubes.dispose();
    tubes = undefined;
  };

  let activeConfig = initial;
  let controller: KakeyaSceneController;
  let qualityUpdatePending = false;
  let live = true;
  const qualityMonitor = createAdaptiveQualityMonitor({
    sampleSize: 30,
    slowFrameThresholdMs: 24,
    slowFrameRatio: 0.7,
    minimumCount: 96,
  });

  const adapter = {
    rebuild(config: KakeyaSceneConfig) {
      activeConfig = config;
      removeTubes();
      removeMarkers();

      const glow = config.theme === "glow";
      renderer.setClearColor(config.background, 1);
      scene.fog = glow ? null : new FogExp2(config.background, 0.13);

      const geometry = new CylinderGeometry(1, 1, 1, glow ? 6 : 12);
      const material = glow
        ? new MeshBasicMaterial({
            blending: AdditiveBlending,
            depthWrite: false,
            opacity: 0.2,
            transparent: true,
          })
        : new MeshStandardMaterial({ metalness: 0, roughness: 0.55 });

      const segments = createSegmentInstances({
        count: config.count,
        dispersion: config.dispersion,
        seed: config.seed,
      });
      const picked = config.pick
        ? nearestLine(segments.map((segment) => segment.direction), config.pick).index
        : -1;
      const paper = new Color(config.background);
      const [flat, middle, upright] = (config.palette ?? TILT_PALETTE).map(
        (value) => new Color(value),
      );

      const mesh = new InstancedMesh(geometry, material, config.count);
      mesh.instanceMatrix.setUsage(DynamicDrawUsage);
      const matrix = new Matrix4();
      const quaternion = new Quaternion();
      const scale = new Vector3();
      const position = new Vector3();
      const direction = new Vector3();
      const color = new Color();

      segments.forEach((segment, index) => {
        direction.set(
          segment.direction.x,
          segment.direction.y,
          segment.direction.z,
        );
        quaternion.setFromUnitVectors(UP, direction);
        position.set(segment.center.x, segment.center.y, segment.center.z);
        scale.set(config.tubeRadius, segment.length, config.tubeRadius);
        matrix.compose(position, quaternion, scale);
        mesh.setMatrixAt(index, matrix);

        const tilt = Math.abs(segment.direction.y);
        if (tilt < 0.5) color.copy(flat).lerp(middle, tilt * 2);
        else color.copy(middle).lerp(upright, (tilt - 0.5) * 2);
        if (picked >= 0) color.lerp(paper, 0.82);
        mesh.setColorAt(index, color);
      });

      mesh.count = Math.min(config.count, config.visible ?? config.count);
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      tubes = mesh;
      root.add(mesh);

      if (config.pick && picked >= 0) {
        const nearest = segments[picked];
        addMarker(
          PICK_NEAREST,
          Math.max(config.tubeRadius, 0.011),
          nearest.length,
          nearest.direction,
          nearest.center,
        );
        addMarker(PICK_LINE, 0.0045, 1.5, config.pick, { x: 0, y: 0, z: 0 });
      }
    },
    render(rotation: number) {
      const renderStartedAt = performance.now();
      root.rotation.y = rotation;
      root.rotation.x =
        activeConfig.mode === "immersive" ? Math.sin(rotation * 0.5) * 0.16 : 0;
      renderer.render(scene, camera);
      const nextCount = qualityMonitor.record(
        performance.now() - renderStartedAt,
        activeConfig.count,
      );
      if (nextCount !== null && !qualityUpdatePending) {
        qualityUpdatePending = true;
        queueMicrotask(() => {
          qualityUpdatePending = false;
          if (!live) return;
          host.dataset.quality = "reduced";
          host.dispatchEvent(new CustomEvent("kakeya:reduced", { detail: { count: nextCount } }));
          renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1));
          controller.update({ count: nextCount });
          resize();
        });
      }
    },
    dispose() {
      removeMarkers();
      removeTubes();
      controls.dispose();
      renderer.dispose();
    },
  };

  controller = createKakeyaSceneController({
    initial,
    adapter,
    requestFrame: (callback) => requestAnimationFrame(callback),
    cancelFrame: (id) => cancelAnimationFrame(id),
  });

  // 直式或窄畫面時拉遠一點，模型才不會被左右切掉
  const fitDistance = () =>
    (VIEW_DISTANCE * (initial.theme === "glow" ? 0.8 : 1)) / Math.min(1, camera.aspect);
  const setDistance = (distance: number) => {
    camera.position.setLength(
      Math.min(controls.maxDistance, Math.max(controls.minDistance, distance)),
    );
    controls.update();
  };

  const resize = () => {
    const width = Math.max(host.clientWidth, 1);
    const height = Math.max(host.clientHeight, 1);
    const zoom = camera.position.length() / fitDistance();
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    setDistance(fitDistance() * zoom);
    controller.renderOnce();
  };

  const zoomBy = (factor: number) => {
    setDistance(camera.position.length() * factor);
    controller.renderOnce();
  };
  const orbitBy = (horizontal: number, vertical: number) => {
    const angles = new Spherical().setFromVector3(camera.position);
    angles.theta += horizontal;
    angles.phi = Math.min(Math.PI - 0.05, Math.max(0.05, angles.phi + vertical));
    camera.position.setFromSpherical(angles);
    controls.update();
    controller.renderOnce();
  };
  const resetView = () => {
    camera.position.set(1.9, 1.35, 2.15);
    setDistance(fitDistance());
    controller.renderOnce();
  };
  const snapshot = async () => {
    // 存檔用的圖固定約 2400 px 寬，不受目前視窗大小影響
    const ratio = renderer.getPixelRatio();
    const longest = Math.max(host.clientWidth, host.clientHeight, 1);
    renderer.setPixelRatio(Math.max(ratio, 2400 / longest));
    resize();
    // 畫完立刻讀取；瀏覽器在下一個畫面更新前就會清掉畫布
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png"),
    );
    renderer.setPixelRatio(ratio);
    resize();
    return blob;
  };

  const turns: Record<string, [number, number]> = {
    ArrowLeft: [-0.15, 0],
    ArrowRight: [0.15, 0],
    ArrowUp: [0, -0.12],
    ArrowDown: [0, 0.12],
  };
  const onKeydown = (event: KeyboardEvent) => {
    if (turns[event.key]) orbitBy(...turns[event.key]);
    else if (event.key === "+" || event.key === "=") zoomBy(0.85);
    else if (event.key === "-") zoomBy(1 / 0.85);
    else return;
    event.preventDefault();
    event.stopPropagation();
  };
  // 滾輪留給頁面捲動；按住 Ctrl（觸控板雙指縮放也是）才縮放模型
  const onWheel = (event: WheelEvent) => {
    if (!event.ctrlKey) event.stopPropagation();
  };

  const motionQuery = matchMedia("(prefers-reduced-motion: reduce)");
  const onMotionPreference = (event: MediaQueryListEvent) =>
    controller.setReducedMotion(event.matches);
  const onVisibility = () =>
    controller.setVisible(document.visibilityState !== "hidden");
  const onContextLost = (event: Event) => {
    event.preventDefault();
    controller.setVisible(false);
    showSceneError(host);
  };
  let restoreAttempts = 0;
  const onContextRestored = () => {
    restoreAttempts += 1;
    if (restoreAttempts > 1) {
      showSceneError(host);
      return;
    }
    host.querySelector<HTMLElement>("[data-kakeya-error]")?.setAttribute(
      "hidden",
      "",
    );
    host.dataset.state = "ready";
    renderer.resetState();
    controller.update({});
    controller.setVisible(document.visibilityState !== "hidden");
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  controls.addEventListener("change", controller.renderOnce);
  motionQuery.addEventListener("change", onMotionPreference);
  document.addEventListener("visibilitychange", onVisibility);
  host.addEventListener("wheel", onWheel, { capture: true, passive: true });
  canvas.addEventListener("keydown", onKeydown);
  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", onContextRestored);

  controller.setReducedMotion(motionQuery.matches);
  resize();
  resetView();
  host.dataset.ready = "true";
  host.dataset.state = "ready";
  host.dataset.quality = "full";
  host.querySelector<HTMLElement>("[data-kakeya-loading]")?.setAttribute(
    "hidden",
    "",
  );

  return {
    ...controller,
    zoomBy,
    orbitBy,
    resetView,
    snapshot,
    destroy() {
      live = false;
      resizeObserver.disconnect();
      controls.removeEventListener("change", controller.renderOnce);
      motionQuery.removeEventListener("change", onMotionPreference);
      document.removeEventListener("visibilitychange", onVisibility);
      host.removeEventListener("wheel", onWheel, { capture: true });
      canvas.removeEventListener("keydown", onKeydown);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      controller.destroy();
    },
  };
}
