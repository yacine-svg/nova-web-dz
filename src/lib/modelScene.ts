import * as THREE from "three";
import gsap from "gsap";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import type { Model } from "@/config/models";
import { prefersReducedMotion } from "./scroll";

export type ModelScene = {
  setNight: (on: boolean) => void;
  setOpen: (on: boolean) => void;
  turn: (dir: 1 | -1) => void;
  zoom: (dir: 1 | -1) => void;
  reset: () => void;
  dispose: () => void;
};

/** A building to turn. Draws only when something changes, so it doesn't drain the battery. */
export async function createModelScene(canvas: HTMLCanvasElement, config: Model, onProgress: (ratio: number) => void): Promise<ModelScene> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  let model: THREE.Group;
  try {
    model = (await loader.loadAsync(config.file, (e) => e.total && onProgress(e.loaded / e.total))).scene;
  } catch (error) {
    renderer.dispose();
    throw error;
  }

  const scene = new THREE.Scene();
  scene.add(model);
  const glowing: THREE.MeshStandardMaterial[] = [];
  let water: THREE.MeshStandardMaterial | null = null;
  model.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const m = o.material as THREE.MeshStandardMaterial;
    const glass = m.name === "glass";
    o.castShadow = !glass;
    o.receiveShadow = !glass;
    if (["lamp", "strip", "screen"].includes(m.name) && !glowing.includes(m)) glowing.push(m);
    if (m.name === "water") {
      water = m;
      m.color.set("#4fa3a8");
      m.roughness = 0.25;
      m.emissive.set("#2fb4c4");
    }
    // the render's dark greens look flat without its indirect light
    const lift = ({ olive: "#7d8a4e", cypress: "#41592f", shrub: "#86783a", dry: "#bfa470", lav: "#8a6a99", soil: "#a89a80", plaster: "#f4eee6", paving: "#d3c8b9" } as Record<string, string>)[m.name];
    if (lift) m.color.set(lift);
  });
  const upper = config.hasUpperFloor ? model.getObjectByName("etage") : undefined;
  const scale = config.distance / 58; // the villa is the reference size

  const sky = new THREE.HemisphereLight("#fff1e2", "#8a705a", 1.6);
  const sun = new THREE.DirectionalLight("#ffe9d2", 4);
  const [tx, ty, tz] = config.target;
  sun.position.set(tx - 32 * scale, ty + 24 * scale, tz + 25 * scale);
  sun.target.position.set(tx, ty, tz);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.05;
  Object.assign(sun.shadow.camera, { left: -30 * scale, right: 30 * scale, top: 26 * scale, bottom: -26 * scale, near: 0.5, far: 90 * scale });
  scene.add(sky, sun, sun.target);

  const lamps = config.lamps.map(({ at, reach, upper: up }) => {
    const light = new THREE.PointLight("#ffa85c", 0, reach, 1.6);
    light.position.set(...at);
    (up && upper ? upper : scene).add(light);
    return { light, power: (reach / 13) ** 2 };
  });

  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 400);
  const controls = new OrbitControls(camera, canvas);
  controls.target.set(...config.target);
  controls.enablePan = false;
  controls.enableDamping = !prefersReducedMotion();
  controls.dampingFactor = 0.08;
  controls.minPolarAngle = 0.25;
  controls.maxPolarAngle = 1.5;

  let frame = 0;
  let disposed = false;
  const draw = () => {
    frame = 0;
    if (disposed) return;
    if (controls.update()) request();
    renderer.render(scene, camera);
  };
  const request = () => {
    if (!frame && !disposed) frame = requestAnimationFrame(draw);
  };
  controls.addEventListener("change", request);

  const fitDistance = () => config.distance / Math.min(1, Math.max(0.42, camera.aspect / config.fit));
  const start = new THREE.Spherical(1, config.phi, config.theta);
  const home = () => {
    const d = fitDistance();
    controls.minDistance = d * 0.3;
    controls.maxDistance = d * 1.35;
    camera.position.setFromSpherical(new THREE.Spherical(d, start.phi, start.theta)).add(controls.target);
    controls.update();
    request();
  };
  let sized = false;
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!sized) home();
    sized = true;
    request();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  const shadows = () => {
    renderer.shadowMap.needsUpdate = true;
    request();
  };
  const tween = { ease: "power2.inOut", onUpdate: request };
  /** Move the camera around the target by an angle, or closer by a factor */
  const orbit = (angle: number, factor: number, tilt?: number) => {
    const from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    const state = { a: from.theta, r: from.radius, p: from.phi };
    gsap.to(state, {
      a: from.theta + angle,
      r: THREE.MathUtils.clamp(from.radius * factor, controls.minDistance, controls.maxDistance),
      p: tilt ?? from.phi,
      duration: prefersReducedMotion() ? 0 : tilt === undefined ? 0.45 : 0.7,
      ease: "power2.out",
      onUpdate: () => {
        camera.position.setFromSpherical(new THREE.Spherical(state.r, state.p, state.a)).add(controls.target);
        request();
      },
    });
  };

  shadows();

  return {
    setNight(on) {
      sky.color.set(on ? "#4a5a8c" : "#f4f1ff");
      sky.groundColor.set(on ? "#12141c" : "#a89c90");
      sky.intensity = on ? 0.8 : 1.25;
      sun.color.set(on ? "#8fa8e0" : "#ffe9d2");
      sun.intensity = on ? 0.5 : 3.6;
      lamps.forEach(({ light, power }) => (light.intensity = power * (on ? 55 : 14)));
      if (water) water.emissiveIntensity = on ? 0.55 : 0;
      glowing.forEach((m) => (m.emissiveIntensity = on ? 3 : 1.6));
      renderer.toneMappingExposure = on ? 1.1 : 0.85;
      shadows();
    },
    setOpen(on) {
      if (!upper) return;
      gsap.killTweensOf(upper.position);
      upper.visible = true;
      orbit(0, 1, on ? 0.72 : start.phi); // from above when open, to see the rooms
      gsap.to(upper.position, {
        ...tween,
        y: on ? 16 : 0,
        duration: prefersReducedMotion() ? 0 : 0.7,
        onComplete: () => {
          upper.visible = !on;
          shadows();
        },
      });
    },
    turn: (dir) => orbit((dir * Math.PI) / 6, 1),
    zoom: (dir) => orbit(0, dir > 0 ? 0.8 : 1.25),
    reset: home,
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      model.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
      renderer.dispose();
    },
  };
}
