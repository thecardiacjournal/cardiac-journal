"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Badge } from "@/components/Badge";
import { PauseIcon, PlayIcon, RotateCcwIcon } from "@/components/Icons";

interface PhaseInfo {
  id: string;
  short: string;
  name: string;
  start: number;
  end: number;
  jumpT: number;
  avOpen: boolean;
  slOpen: boolean;
  s1: boolean;
  s2: boolean;
  lvVolMl: string;
  pressureCue: string;
  summary: string;
}

const PHASES: PhaseInfo[] = [
  {
    id: "atrial-systole",
    short: "Atrial Syst.",
    name: "Atrial Systole",
    start: 0,
    end: 0.14,
    jumpT: 0.07,
    avOpen: true,
    slOpen: false,
    s1: false,
    s2: false,
    lvVolMl: "120 mL (EDV)",
    pressureCue: "LV ~8–12 mmHg · Ao ~80 mmHg",
    summary:
      "Follows the P wave. Atrial contraction delivers the final ~20% of ventricular filling ('atrial kick').",
  },
  {
    id: "isovol-contraction",
    short: "Isovol. Cont.",
    name: "Isovolumetric Contraction",
    start: 0.14,
    end: 0.22,
    jumpT: 0.18,
    avOpen: false,
    slOpen: false,
    s1: true,
    s2: false,
    lvVolMl: "120 mL (constant)",
    pressureCue: "LV rising 12 → 80 mmHg",
    summary:
      "Follows the QRS complex. All 4 valves are closed; abrupt mitral & tricuspid closure produces S1 ('LUB').",
  },
  {
    id: "ejection",
    short: "Ejection",
    name: "Ventricular Ejection",
    start: 0.22,
    end: 0.48,
    jumpT: 0.34,
    avOpen: false,
    slOpen: true,
    s1: false,
    s2: false,
    lvVolMl: "120 → 50 mL",
    pressureCue: "LV & Ao peak ~120 mmHg",
    summary:
      "LV pressure exceeds aortic pressure, opening semilunar valves. Stroke volume (~70 mL) is ejected into the aorta and PA.",
  },
  {
    id: "isovol-relaxation",
    short: "Isovol. Relax.",
    name: "Isovolumetric Relaxation",
    start: 0.48,
    end: 0.56,
    jumpT: 0.52,
    avOpen: false,
    slOpen: false,
    s1: false,
    s2: true,
    lvVolMl: "50 mL (ESV)",
    pressureCue: "LV falling 100 → 10 mmHg",
    summary:
      "Follows the T wave. All 4 valves are closed; aortic & pulmonary valve closure produces S2 ('DUB') and the dicrotic notch.",
  },
  {
    id: "filling",
    short: "Filling",
    name: "Ventricular Filling (Diastole)",
    start: 0.56,
    end: 1.0,
    jumpT: 0.78,
    avOpen: true,
    slOpen: false,
    s1: false,
    s2: false,
    lvVolMl: "50 → 100 mL",
    pressureCue: "LV ~2–8 mmHg · Ao falling",
    summary:
      "Atrial pressure exceeds relaxed ventricular pressure, opening AV valves for passive rapid and reduced filling.",
  },
];

interface LabelDef {
  id: string;
  text: string;
  position: [number, number, number];
  tone: "blue" | "red" | "neutral";
}

const ANATOMY_LABELS: LabelDef[] = [
  { id: "svc", text: "SVC", position: [-1.18, 2.35, 0.25], tone: "blue" },
  { id: "ra", text: "RA", position: [-1.55, 0.92, 0.4], tone: "blue" },
  { id: "rv", text: "RV", position: [-1.25, -0.78, 0.65], tone: "blue" },
  { id: "pa", text: "PA", position: [-0.3, 1.95, 0.62], tone: "blue" },
  { id: "la", text: "LA", position: [1.55, 0.95, 0.2], tone: "red" },
  { id: "lv", text: "LV", position: [1.32, -0.85, 0.5], tone: "red" },
  { id: "aorta", text: "Aorta", position: [0.68, 2.82, -0.05], tone: "red" },
  { id: "septum", text: "Septum", position: [0.0, -0.72, 0.65], tone: "neutral" },
];

type CameraPreset = "anterior" | "lateral" | "top" | "posterior";

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  anterior: { pos: [0, 0.45, 8.2], target: [0, 0.15, 0] },
  lateral: { pos: [7.6, 0.4, 2.1], target: [0.1, 0.1, 0] },
  top: { pos: [0, 8.6, 0.85], target: [0, 0.25, 0] },
  posterior: { pos: [0, 0.55, -8.4], target: [0, 0.15, 0] },
};

const ECG_D =
  "M 0 50 L 18 50 Q 27 35 36 50 L 58 50 L 64 56 L 72 10 L 80 65 L 87 50 L 122 50 Q 140 26 158 50 L 300 50";
const LV_PRESSURE_D =
  "M 0 66 L 26 65 Q 35 61 42 64 L 66 20 Q 95 6 144 18 L 168 65 L 300 66";
const AO_PRESSURE_D =
  "M 0 38 L 66 42 Q 95 8 144 20 L 154 27 L 164 23 L 300 38";

function getPhase(t: number): { index: number; info: PhaseInfo; atriaScale: number; ventScale: number } {
  const norm = ((t % 1) + 1) % 1;
  if (norm < 0.14) {
    const k = Math.sin((norm / 0.14) * Math.PI);
    return { index: 0, info: PHASES[0], atriaScale: 1 - 0.14 * k, ventScale: 1 + 0.045 * k };
  }
  if (norm < 0.22) {
    const k = (norm - 0.14) / 0.08;
    return { index: 1, info: PHASES[1], atriaScale: 1.0, ventScale: 1.02 - 0.06 * k };
  }
  if (norm < 0.48) {
    const k = Math.sin(((norm - 0.22) / 0.26) * Math.PI);
    return { index: 2, info: PHASES[2], atriaScale: 1.03, ventScale: 1 - 0.19 * k };
  }
  if (norm < 0.56) {
    const k = (norm - 0.48) / 0.08;
    return { index: 3, info: PHASES[3], atriaScale: 1.04, ventScale: 0.9 + 0.04 * k };
  }
  const k = Math.sin(((norm - 0.56) / 0.44) * Math.PI);
  return { index: 4, info: PHASES[4], atriaScale: 1 + 0.035 * k, ventScale: 0.96 + 0.08 * k };
}

function getViewportBg(theme: string | undefined): string {
  if (theme === "light") {
    return "radial-gradient(circle at 50% 42%, #f8fafc 0%, #e2e8f0 78%)";
  }
  if (theme === "crimson") {
    return "radial-gradient(circle at 50% 42%, #2c0f17 0%, #110508 78%)";
  }
  return "radial-gradient(circle at 50% 42%, #182235 0%, #090d16 78%)";
}

export function CardiacCycle3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const ecgPathRef = useRef<SVGPathElement>(null);
  const ecgCursorRef = useRef<SVGLineElement>(null);
  const ecgDotRef = useRef<SVGCircleElement>(null);
  const pressureCursorRef = useRef<SVGLineElement>(null);
  const scrubInputRef = useRef<HTMLInputElement>(null);
  const pctLabelRef = useRef<HTMLSpanElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Refs synced to animation loop (zero React re-renders per frame)
  const playingRef = useRef(true);
  const cutawayRef = useRef(false);
  const audioRef = useRef(false);
  const labelsRef = useRef(true);
  const autoRotateRef = useRef(false);
  const bpmRef = useRef(72);
  const cycleTRef = useRef(0);
  const camTargetPosRef = useRef(new THREE.Vector3(0, 0.45, 8.2));
  const camTargetLookRef = useRef(new THREE.Vector3(0, 0.15, 0));
  const camLerpingRef = useRef(false);

  const [playing, setPlaying] = useState(true);
  const [cutaway, setCutaway] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [bpm, setBpm] = useState(72);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [activeCam, setActiveCam] = useState<CameraPreset>("anterior");
  const [webglError, setWebglError] = useState(false);

  const bpmSliderId = useId();
  const scrubSliderId = useId();

  const playHeartSound = useCallback(
    (freqStart: number, freqEnd: number, duration: number, peak: number) => {
      if (!audioRef.current) return;
      try {
        const AudioCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtor) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtor();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") {
          void ctx.resume().catch(() => {});
        }
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freqStart, now);
        osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(220, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(peak, now + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch {
        // Ignore blocked Web Audio contexts silently.
      }
    },
    []
  );

  const togglePlay = useCallback(() => {
    setPlaying((prev) => {
      const next = !prev;
      playingRef.current = next;
      return next;
    });
  }, []);

  const toggleCutaway = useCallback(() => {
    setCutaway((prev) => {
      const next = !prev;
      cutawayRef.current = next;
      return next;
    });
  }, []);

  const toggleAudio = useCallback(() => {
    setAudioOn((prev) => {
      const next = !prev;
      audioRef.current = next;
      if (next) playHeartSound(92, 42, 0.14, 0.25);
      return next;
    });
  }, [playHeartSound]);

  const toggleLabels = useCallback(() => {
    setShowLabels((prev) => {
      const next = !prev;
      labelsRef.current = next;
      return next;
    });
  }, []);

  const toggleAutoRotate = useCallback(() => {
    setAutoRotate((prev) => {
      const next = !prev;
      autoRotateRef.current = next;
      return next;
    });
  }, []);

  const applyCameraPreset = useCallback((preset: CameraPreset) => {
    const cfg = CAMERA_PRESETS[preset];
    const container = containerRef.current;
    const aspect =
      container && container.clientHeight > 0
        ? container.clientWidth / container.clientHeight
        : 1.5;
    const pullFactor = aspect < 1 ? Math.min(1.6, 1 / Math.max(aspect, 0.62)) : 1;
    camTargetPosRef.current.set(
      cfg.pos[0] * pullFactor,
      cfg.pos[1],
      cfg.pos[2] * pullFactor
    );
    camTargetLookRef.current.set(...cfg.target);
    camLerpingRef.current = true;
    setActiveCam(preset);
  }, []);

  const jumpToPhase = useCallback((idx: number) => {
    const target = PHASES[idx];
    if (!target) return;
    cycleTRef.current = target.jumpT;
    setPhaseIdx(idx);
    if (scrubInputRef.current) {
      scrubInputRef.current.value = (target.jumpT * 100).toFixed(1);
    }
    if (pctLabelRef.current) {
      pctLabelRef.current.textContent = String(Math.round(target.jumpT * 100));
    }
  }, []);

  // Keep BPM ref synced
  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Theme-aware viewport backdrop
    const syncBackdrop = () => {
      container.style.background = getViewportBg(
        document.documentElement.dataset.theme
      );
    };
    syncBackdrop();
    const themeObserver = new MutationObserver(syncBackdrop);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      const id = window.requestAnimationFrame(() => setWebglError(true));
      return () => {
        window.cancelAnimationFrame(id);
        themeObserver.disconnect();
      };
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0.45, 8.2);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.minDistance = 4.2;
    controls.maxDistance = 16;
    controls.target.set(0, 0.15, 0);
    controls.addEventListener("start", () => {
      camLerpingRef.current = false;
    });

    const syncViewportSize = (adjustDistance: boolean) => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      const aspect = w / h;
      camera.aspect = aspect;
      if (adjustDistance && aspect < 1) {
        // Pull back smoothly on narrow portrait screens so the heart never clips.
        const targetZ = Math.min(13.5, 8.4 / Math.max(aspect, 0.62));
        camera.position.set(0, 0.35, targetZ);
        camTargetPosRef.current.set(0, 0.35, targetZ);
      }
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    // Size synchronously before first frame (prevents initial 300x150 distortion)
    syncViewportSize(true);

    const resizeObserver = new ResizeObserver(() => syncViewportSize(false));
    resizeObserver.observe(container);

    // --- Studio Medical Lighting ---
    scene.add(new THREE.AmbientLight(0xe2e8f0, 0.72));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.85);
    rimLight.position.set(-6, 3, -5);
    scene.add(rimLight);
    const fillLight = new THREE.DirectionalLight(0xfda4af, 0.55);
    fillLight.position.set(0, -6, 4);
    scene.add(fillLight);

    // --- Materials ---
    const matRightMuscle = new THREE.MeshPhysicalMaterial({
      color: 0x3b82f6,
      roughness: 0.42,
      metalness: 0.05,
      clearcoat: 0.28,
      transparent: true,
      opacity: 0.94,
    });
    const matLeftMuscle = new THREE.MeshPhysicalMaterial({
      color: 0xdc2626,
      roughness: 0.36,
      metalness: 0.05,
      clearcoat: 0.32,
      transparent: true,
      opacity: 0.94,
    });
    const matVein = new THREE.MeshPhysicalMaterial({
      color: 0x1d4ed8,
      roughness: 0.44,
      transparent: true,
      opacity: 0.88,
    });
    const matArtery = new THREE.MeshPhysicalMaterial({
      color: 0xb91c1c,
      roughness: 0.38,
      transparent: true,
      opacity: 0.9,
    });
    const matSeptum = new THREE.MeshStandardMaterial({
      color: 0x881337,
      roughness: 0.65,
    });
    const matValve = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      roughness: 0.32,
      side: THREE.DoubleSide,
    });

    const heartGroup = new THREE.Group();
    scene.add(heartGroup);

    // --- Chambers (Anatomical Right = Viewer Left) ---
    const ra = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 32, 24),
      matRightMuscle
    );
    ra.scale.set(0.95, 0.85, 0.85);
    ra.position.set(-1.05, 0.85, 0.0);
    heartGroup.add(ra);

    const la = new THREE.Mesh(
      new THREE.SphereGeometry(0.92, 32, 24),
      matLeftMuscle
    );
    la.scale.set(0.95, 0.82, 0.85);
    la.position.set(1.0, 0.9, -0.08);
    heartGroup.add(la);

    const rv = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 32, 24),
      matRightMuscle
    );
    rv.scale.set(0.9, 1.32, 0.86);
    rv.position.set(-0.78, -0.68, 0.15);
    rv.rotation.z = -0.18;
    heartGroup.add(rv);

    const lv = new THREE.Mesh(
      new THREE.SphereGeometry(1.22, 32, 24),
      matLeftMuscle
    );
    lv.scale.set(0.95, 1.48, 0.92);
    lv.position.set(0.75, -0.78, 0.0);
    lv.rotation.z = -0.28;
    heartGroup.add(lv);

    const septum = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.12, 2.15, 16),
      matSeptum
    );
    septum.position.set(-0.02, -0.7, 0.05);
    septum.rotation.z = -0.18;
    heartGroup.add(septum);

    // --- Great Vessels ---
    const makeTube = (
      points: [number, number, number][],
      radius: number,
      material: THREE.Material
    ) => {
      const curve = new THREE.CatmullRomCurve3(
        points.map((p) => new THREE.Vector3(...p))
      );
      const geom = new THREE.TubeGeometry(curve, 32, radius, 16, false);
      return new THREE.Mesh(geom, material);
    };

    // SVC & IVC -> RA
    heartGroup.add(
      makeTube(
        [
          [-1.15, 2.65, -0.1],
          [-1.12, 1.85, -0.05],
          [-1.05, 1.1, 0.0],
        ],
        0.32,
        matVein
      )
    );
    heartGroup.add(
      makeTube(
        [
          [-1.25, -2.1, -0.3],
          [-1.2, -0.6, -0.25],
          [-1.1, 0.55, -0.1],
        ],
        0.28,
        matVein
      )
    );

    // Pulmonary Trunk & Bifurcation
    heartGroup.add(
      makeTube(
        [
          [-0.65, 0.25, 0.45],
          [-0.45, 1.35, 0.45],
          [-0.15, 2.05, 0.1],
        ],
        0.28,
        matVein
      )
    );
    heartGroup.add(
      makeTube(
        [
          [-0.15, 2.05, 0.1],
          [-1.25, 2.25, -0.15],
        ],
        0.2,
        matVein
      )
    );
    heartGroup.add(
      makeTube(
        [
          [-0.15, 2.05, 0.1],
          [0.95, 2.18, -0.3],
        ],
        0.2,
        matVein
      )
    );

    // Aortic Arch + 3 supra-aortic branches
    heartGroup.add(
      makeTube(
        [
          [0.55, 0.35, 0.0],
          [0.25, 1.85, 0.05],
          [0.55, 2.55, -0.15],
          [1.25, 2.35, -0.35],
          [1.25, -0.6, -0.55],
        ],
        0.31,
        matArtery
      )
    );
    heartGroup.add(
      makeTube(
        [
          [0.32, 2.45, -0.05],
          [0.15, 3.05, -0.05],
        ],
        0.1,
        matArtery
      )
    );
    heartGroup.add(
      makeTube(
        [
          [0.62, 2.58, -0.16],
          [0.65, 3.12, -0.16],
        ],
        0.09,
        matArtery
      )
    );
    heartGroup.add(
      makeTube(
        [
          [0.92, 2.52, -0.26],
          [1.08, 3.02, -0.26],
        ],
        0.09,
        matArtery
      )
    );

    // Pulmonary Veins -> LA
    heartGroup.add(
      makeTube(
        [
          [2.25, 1.15, -0.15],
          [1.4, 0.95, -0.1],
        ],
        0.16,
        matArtery
      )
    );
    heartGroup.add(
      makeTube(
        [
          [2.25, 0.65, -0.2],
          [1.4, 0.72, -0.15],
        ],
        0.15,
        matArtery
      )
    );

    // --- Hinged 3D Valves ---
    const createValvePair = (
      x: number,
      y: number,
      z: number,
      radius = 0.28
    ) => {
      const group = new THREE.Group();
      group.position.set(x, y, z);
      const geo = new THREE.CircleGeometry(radius, 18, 0, Math.PI);
      const leftPivot = new THREE.Group();
      const rightPivot = new THREE.Group();
      const lLeaf = new THREE.Mesh(geo, matValve);
      const rLeaf = new THREE.Mesh(geo, matValve);
      lLeaf.rotation.x = Math.PI / 2;
      rLeaf.rotation.x = Math.PI / 2;
      rLeaf.rotation.z = Math.PI;
      leftPivot.position.x = -radius * 0.2;
      rightPivot.position.x = radius * 0.2;
      leftPivot.add(lLeaf);
      rightPivot.add(rLeaf);
      group.add(leftPivot, rightPivot);
      heartGroup.add(group);
      return { leftPivot, rightPivot };
    };

    const tricuspid = createValvePair(-0.92, 0.15, 0.08, 0.28);
    const mitral = createValvePair(0.88, 0.12, 0.02, 0.28);
    const pulmonaryValve = createValvePair(-0.55, 0.75, 0.45, 0.2);
    const aorticValve = createValvePair(0.45, 0.9, 0.02, 0.22);

    // --- Blood Flow Particles ---
    const rightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.15, 2.55, -0.1),
      new THREE.Vector3(-1.05, 0.9, 0.05),
      new THREE.Vector3(-0.82, -0.75, 0.18),
      new THREE.Vector3(-0.55, 0.85, 0.45),
      new THREE.Vector3(-0.15, 2.05, 0.1),
      new THREE.Vector3(0.95, 2.18, -0.3),
    ]);
    const leftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.2, 1.05, -0.15),
      new THREE.Vector3(1.0, 0.85, -0.05),
      new THREE.Vector3(0.75, -0.82, 0.05),
      new THREE.Vector3(0.42, 1.15, 0.04),
      new THREE.Vector3(0.55, 2.55, -0.15),
      new THREE.Vector3(1.25, -0.45, -0.55),
    ]);

    const particleGeo = new THREE.SphereGeometry(0.082, 12, 10);
    const blueBloodMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const redBloodMat = new THREE.MeshBasicMaterial({ color: 0xfb7185 });

    const particles = Array.from({ length: 46 }, (_, i) => {
      const isRight = i % 2 === 0;
      const mesh = new THREE.Mesh(
        particleGeo,
        isRight ? blueBloodMat : redBloodMat
      );
      heartGroup.add(mesh);
      return {
        mesh,
        isRight,
        u: i / 46,
        baseSpeed: 0.21 + (i % 5) * 0.018,
      };
    });

    const ecgTotalLen = ecgPathRef.current?.getTotalLength() ?? 0;
    let lastPhaseIndex = -1;
    let lastS1 = false;
    let lastS2 = false;
    let avAngleCur = 0.68;
    let slAngleCur = 0;
    let lastTime = performance.now();
    let rafId = 0;
    let inView = true;
    let pageVisible = !document.hidden;
    const projVec = new THREE.Vector3();

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      if (!inView || !pageVisible) {
        lastTime = now;
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const curBpm = bpmRef.current;
      if (playingRef.current) {
        cycleTRef.current = (cycleTRef.current + dt * (curBpm / 60)) % 1;
        if (scrubInputRef.current) {
          scrubInputRef.current.value = (cycleTRef.current * 100).toFixed(1);
        }
        if (pctLabelRef.current) {
          pctLabelRef.current.textContent = String(
            Math.round(cycleTRef.current * 100)
          );
        }
      }

      const t = cycleTRef.current;
      const state = getPhase(t);

      // Update React UI state only when crossing phase boundary (5x/beat)
      if (state.index !== lastPhaseIndex) {
        lastPhaseIndex = state.index;
        setPhaseIdx(state.index);
      }

      // Smoothly transition cutaway opacity
      const targetMuscleOp = cutawayRef.current ? 0.26 : 0.94;
      const targetVesselOp = cutawayRef.current ? 0.42 : 0.89;
      matRightMuscle.opacity += (targetMuscleOp - matRightMuscle.opacity) * 0.14;
      matLeftMuscle.opacity += (targetMuscleOp - matLeftMuscle.opacity) * 0.14;
      matVein.opacity += (targetVesselOp - matVein.opacity) * 0.14;
      matArtery.opacity += (targetVesselOp - matArtery.opacity) * 0.14;

      // Chamber scales
      ra.scale.set(
        0.95 * state.atriaScale,
        0.85 * state.atriaScale,
        0.85 * state.atriaScale
      );
      la.scale.set(
        0.95 * state.atriaScale,
        0.82 * state.atriaScale,
        0.85 * state.atriaScale
      );
      rv.scale.set(
        0.9 * state.ventScale,
        1.32 * state.ventScale,
        0.86 * state.ventScale
      );
      lv.scale.set(
        0.95 * state.ventScale,
        1.48 * state.ventScale,
        0.92 * state.ventScale
      );

      // Damped hinged 3D valves
      const targetAv = state.info.avOpen ? 0.72 : 0;
      const targetSl = state.info.slOpen ? -0.72 : 0;
      avAngleCur += (targetAv - avAngleCur) * Math.min(1, dt * 14);
      slAngleCur += (targetSl - slAngleCur) * Math.min(1, dt * 14);
      tricuspid.leftPivot.rotation.z = avAngleCur;
      tricuspid.rightPivot.rotation.z = -avAngleCur;
      mitral.leftPivot.rotation.z = avAngleCur;
      mitral.rightPivot.rotation.z = -avAngleCur;
      pulmonaryValve.leftPivot.rotation.z = slAngleCur;
      pulmonaryValve.rightPivot.rotation.z = -slAngleCur;
      aorticValve.leftPivot.rotation.z = slAngleCur;
      aorticValve.rightPivot.rotation.z = -slAngleCur;

      // Physiologic blood flow velocity modulation
      const rateFactor = curBpm / 72;
      for (const pt of particles) {
        if (playingRef.current) {
          const inInflow = pt.u < 0.48;
          let vel = 0.08;
          if (inInflow) {
            vel = state.info.avOpen
              ? state.index === 0
                ? 1.8
                : 1.15
              : 0.04;
          } else {
            vel = state.info.slOpen ? 1.85 : 0.14;
          }
          pt.u = (pt.u + dt * pt.baseSpeed * vel * rateFactor) % 1;
        }
        const curve = pt.isRight ? rightCurve : leftCurve;
        pt.mesh.position.copy(curve.getPointAt(pt.u));
      }

      // Heart sounds (Web Audio S1/S2 Lub-Dub)
      if (playingRef.current) {
        if (state.info.s1 && !lastS1) playHeartSound(92, 42, 0.14, 0.34);
        if (state.info.s2 && !lastS2) playHeartSound(132, 58, 0.11, 0.24);
      }
      lastS1 = state.info.s1;
      lastS2 = state.info.s2;

      // ECG + Pressure cursor DOM updates (no React state)
      const cx = t * 300;
      if (ecgCursorRef.current) {
        ecgCursorRef.current.setAttribute("x1", String(cx));
        ecgCursorRef.current.setAttribute("x2", String(cx));
      }
      if (pressureCursorRef.current) {
        pressureCursorRef.current.setAttribute("x1", String(cx));
        pressureCursorRef.current.setAttribute("x2", String(cx));
      }
      if (ecgPathRef.current && ecgDotRef.current && ecgTotalLen > 0) {
        const ep = ecgPathRef.current.getPointAtLength(t * ecgTotalLen);
        ecgDotRef.current.setAttribute("cx", String(ep.x));
        ecgDotRef.current.setAttribute("cy", String(ep.y));
      }

      // Smooth camera preset lerp
      if (camLerpingRef.current) {
        camera.position.lerp(camTargetPosRef.current, Math.min(1, dt * 6));
        controls.target.lerp(camTargetLookRef.current, Math.min(1, dt * 6));
        if (
          camera.position.distanceTo(camTargetPosRef.current) < 0.02 &&
          controls.target.distanceTo(camTargetLookRef.current) < 0.02
        ) {
          camLerpingRef.current = false;
        }
      }

      controls.autoRotate = autoRotateRef.current;
      controls.autoRotateSpeed = 1.4;
      controls.update();
      renderer.render(scene, camera);

      // Project 3D anatomy labels onto 2D viewport (clamped cleanly inside bounds)
      const w = container.clientWidth;
      const h = container.clientHeight;
      for (const lbl of ANATOMY_LABELS) {
        const el = labelRefs.current[lbl.id];
        if (!el) continue;
        if (!labelsRef.current || w === 0 || h === 0) {
          el.style.opacity = "0";
          continue;
        }
        projVec.set(...lbl.position).project(camera);
        if (projVec.z > 1) {
          el.style.opacity = "0";
        } else {
          const rawX = (projVec.x * 0.5 + 0.5) * w;
          const rawY = (-projVec.y * 0.5 + 0.5) * h;
          const sx = Math.max(24, Math.min(w - 24, rawX));
          const sy = Math.max(16, Math.min(h - 16, rawY));
          el.style.opacity = "1";
          el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
        }
      }
    };

    const onVisibility = () => {
      pageVisible = !document.hidden;
      lastTime = performance.now();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              inView = entries.some((e) => e.isIntersecting);
              if (inView) lastTime = performance.now();
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(container);

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      themeObserver.disconnect();
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      controls.dispose();
      renderer.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, [playHeartSound]);

  const activePhase = PHASES[phaseIdx];
  const cardiacOutput = ((70 * bpm) / 1000).toFixed(1);

  return (
    <section
      className="overflow-hidden border border-border bg-surface"
      aria-label="Module 01: Interactive 3D Cardiac Cycle"
      onKeyDown={(e) => {
        if (
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement
        ) {
          return;
        }
        if (e.key === " ") {
          e.preventDefault();
          togglePlay();
        } else if (e.key.toLowerCase() === "c") {
          toggleCutaway();
        } else if (e.key.toLowerCase() === "l") {
          toggleLabels();
        } else if (e.key.toLowerCase() === "m") {
          toggleAudio();
        }
      }}
      tabIndex={0}
    >
      {/* Top module bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="brand" uppercase>
            Module 01
          </Badge>
          <h2 className="font-serif text-lg font-bold text-text-primary md:text-xl">
            Interactive 3D Cardiac Cycle
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
          <span className="tabular-nums font-semibold text-primary">
            CO ≈ {cardiacOutput} L/min
          </span>
          <span>·</span>
          <span>Drag to orbit · Scroll to zoom</span>
        </div>
      </div>

      {/* Main split viewport + telemetry sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* 3D Viewport Column */}
        <div className="flex min-w-0 flex-col lg:col-span-7 xl:col-span-8">
          {/* Dedicated legend strip above canvas (never overlaps the heart on mobile) */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background px-3 py-2 sm:px-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 border border-border bg-surface px-2 py-0.5 text-[11px] font-semibold text-text-primary">
                <span className="inline-block h-2 w-2 bg-[#38bdf8]" />
                Deoxygenated
              </span>
              <span className="inline-flex items-center gap-1.5 border border-border bg-surface px-2 py-0.5 text-[11px] font-semibold text-text-primary">
                <span className="inline-block h-2 w-2 bg-[#fb7185]" />
                Oxygenated
              </span>
            </div>
            <span className="text-[11px] text-text-secondary">
              Drag · Pinch / Scroll to zoom
            </span>
          </div>

          {/* Unobstructed 3D Canvas */}
          <div
            ref={containerRef}
            className="relative h-[320px] w-full overflow-hidden sm:h-[420px] lg:h-[520px]"
          >
            {webglError && (
              <div className="flex h-full items-center justify-center p-6 text-center text-sm text-text-secondary">
                Your browser could not initialize the 3D view. Please use a
                modern browser with WebGL enabled.
              </div>
            )}

            {/* Projected 3D Anatomy Labels */}
            {!webglError &&
              ANATOMY_LABELS.map((lbl) => (
                <span
                  key={lbl.id}
                  ref={(el) => {
                    labelRefs.current[lbl.id] = el;
                  }}
                  className={`pointer-events-none absolute left-0 top-0 select-none border px-1 py-0.5 text-[9px] font-bold tracking-[0.05em] opacity-0 backdrop-blur-[2px] sm:px-1.5 sm:text-[10px] ${
                    lbl.tone === "blue"
                      ? "border-sky-400/60 bg-slate-950/75 text-sky-300"
                      : lbl.tone === "red"
                        ? "border-rose-400/60 bg-slate-950/75 text-rose-300"
                        : "border-amber-300/60 bg-slate-950/75 text-amber-200"
                  }`}
                >
                  {lbl.text}
                </span>
              ))}
          </div>

          {/* Dedicated camera controls strip below canvas (zero overlap on mobile) */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface px-3 py-2.5 sm:px-4">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "anterior", label: "Anterior" },
                  { id: "lateral", label: "Lateral" },
                  { id: "top", label: "Top" },
                  { id: "posterior", label: "Posterior" },
                ] as const
              ).map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  aria-pressed={activeCam === cam.id}
                  onClick={() => applyCameraPreset(cam.id)}
                  className={`min-h-[34px] border px-2.5 text-[11px] font-semibold transition-colors ${
                    activeCam === cam.id
                      ? "border-primary-bg bg-primary-bg text-text-on-primary"
                      : "border-border bg-background text-text-primary hover:border-primary hover:text-primary"
                  }`}
                >
                  {cam.label}
                </button>
              ))}
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                aria-pressed={autoRotate}
                onClick={toggleAutoRotate}
                className={`min-h-[34px] border px-2.5 text-[11px] font-semibold transition-colors ${
                  autoRotate
                    ? "border-primary-bg bg-primary-bg text-text-on-primary"
                    : "border-border bg-background text-text-primary hover:border-primary hover:text-primary"
                }`}
              >
                Auto-orbit
              </button>
              <button
                type="button"
                onClick={() => applyCameraPreset("anterior")}
                aria-label="Reset camera"
                className="inline-flex min-h-[34px] items-center gap-1 border border-border bg-background px-2.5 text-[11px] font-semibold text-text-primary hover:border-primary hover:text-primary"
              >
                <RotateCcwIcon width={12} height={12} />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* 5-phase interactive timeline strip (scrolls smoothly on phones, 5 cols on tablet+) */}
          <div className="flex overflow-x-auto border-t border-border bg-background sm:grid sm:grid-cols-5">
            {PHASES.map((p, idx) => {
              const active = idx === phaseIdx;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => jumpToPhase(idx)}
                  className={`min-w-[116px] shrink-0 border-r border-border px-2.5 py-2.5 text-left text-[11px] font-semibold transition-colors last:border-r-0 sm:min-w-0 ${
                    active
                      ? "bg-primary-tint text-primary"
                      : "text-text-secondary hover:bg-surface hover:text-text-primary"
                  }`}
                >
                  <span className="block tabular-nums text-[10px] opacity-80">
                    Phase {idx + 1}
                  </span>
                  <span className="mt-0.5 block truncate">{p.short}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Synchronized Telemetry Sidebar */}
        <aside className="flex flex-col gap-4 border-t border-border bg-surface p-4 lg:col-span-5 lg:border-l lg:border-t-0 xl:col-span-4">
          {/* Live Phase & Heart Sounds */}
          <div className="border border-border bg-background p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="overline-label text-text-secondary">
                Live physiology
              </span>
              <div className="flex gap-1.5">
                <Badge variant={activePhase.s1 ? "error" : "neutral"} uppercase>
                  S1 LUB
                </Badge>
                <Badge variant={activePhase.s2 ? "info" : "neutral"} uppercase>
                  S2 DUB
                </Badge>
              </div>
            </div>

            <p className="mt-2 font-serif text-base font-bold text-text-primary">
              {activePhase.name}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-text-secondary">
              {activePhase.summary}
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center justify-between border border-border bg-surface px-2.5 py-2">
                <span className="text-text-secondary">AV valves</span>
                <span
                  className={`font-bold ${
                    activePhase.avOpen ? "text-success" : "text-error"
                  }`}
                >
                  {activePhase.avOpen ? "OPEN" : "CLOSED"}
                </span>
              </div>
              <div className="flex items-center justify-between border border-border bg-surface px-2.5 py-2">
                <span className="text-text-secondary">Semilunar</span>
                <span
                  className={`font-bold ${
                    activePhase.slOpen ? "text-success" : "text-error"
                  }`}
                >
                  {activePhase.slOpen ? "OPEN" : "CLOSED"}
                </span>
              </div>
            </div>

            <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] tabular-nums text-text-secondary">
              <span>LV vol: {activePhase.lvVolMl}</span>
              <span>{activePhase.pressureCue}</span>
            </div>
          </div>

          {/* Synchronized Lead II ECG */}
          <div className="border border-border bg-background p-3.5">
            <p className="overline-label mb-2 text-text-secondary">
              Lead II ECG (P · QRS · T)
            </p>
            <svg
              viewBox="0 0 300 76"
              className="h-auto w-full border border-border bg-surface"
            >
              <line
                x1="0"
                y1="50"
                x2="300"
                y2="50"
                stroke="var(--color-border)"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <path
                ref={ecgPathRef}
                d={ECG_D}
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
              <line
                ref={ecgCursorRef}
                x1="0"
                y1="4"
                x2="0"
                y2="72"
                stroke="var(--color-info)"
                strokeWidth="1.5"
              />
              <circle
                ref={ecgDotRef}
                cx="0"
                cy="50"
                r="3.5"
                fill="var(--color-info)"
              />
            </svg>
          </div>

          {/* Synchronized LV vs Aortic Pressure mini-Wiggers curve */}
          <div className="border border-border bg-background p-3.5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="overline-label text-text-secondary">
                Wiggers pressure curves
              </p>
              <div className="flex gap-2.5 text-[10px] font-semibold">
                <span className="text-primary">LV</span>
                <span className="text-info">Aorta</span>
              </div>
            </div>
            <svg
              viewBox="0 0 300 76"
              className="h-auto w-full border border-border bg-surface"
            >
              <line
                x1="0"
                y1="66"
                x2="300"
                y2="66"
                stroke="var(--color-border)"
                strokeWidth="1"
              />
              <path
                d={AO_PRESSURE_D}
                fill="none"
                stroke="var(--color-info)"
                strokeWidth="1.8"
                strokeDasharray="4 2"
              />
              <path
                d={LV_PRESSURE_D}
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
              <line
                ref={pressureCursorRef}
                x1="0"
                y1="4"
                x2="0"
                y2="72"
                stroke="var(--color-info)"
                strokeWidth="1.5"
              />
            </svg>
          </div>

          {/* Playback & Controls */}
          <div className="space-y-3 border border-border bg-background p-3.5">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={togglePlay}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 border-2 border-primary bg-primary-bg px-3 text-xs font-semibold text-text-on-primary hover:bg-primary-hover"
              >
                {playing ? (
                  <PauseIcon width={14} height={14} />
                ) : (
                  <PlayIcon width={14} height={14} />
                )}
                <span>{playing ? "Pause" : "Play"}</span>
              </button>
              <button
                type="button"
                aria-pressed={cutaway}
                onClick={toggleCutaway}
                className={`min-h-[40px] border px-3 text-xs font-semibold transition-colors ${
                  cutaway
                    ? "border-primary bg-primary-tint text-primary"
                    : "border-border bg-surface text-text-primary hover:border-primary hover:text-primary"
                }`}
              >
                {cutaway ? "Cutaway: ON" : "Cutaway"}
              </button>
              <button
                type="button"
                aria-pressed={showLabels}
                onClick={toggleLabels}
                className={`min-h-[38px] border px-3 text-xs font-semibold transition-colors ${
                  showLabels
                    ? "border-primary bg-primary-tint text-primary"
                    : "border-border bg-surface text-text-primary hover:border-primary hover:text-primary"
                }`}
              >
                {showLabels ? "Labels: ON" : "Labels: OFF"}
              </button>
              <button
                type="button"
                aria-pressed={audioOn}
                onClick={toggleAudio}
                className={`min-h-[38px] border px-3 text-xs font-semibold transition-colors ${
                  audioOn
                    ? "border-primary bg-primary-tint text-primary"
                    : "border-border bg-surface text-text-primary hover:border-primary hover:text-primary"
                }`}
              >
                {audioOn ? "Sound: ON" : "Sound: OFF"}
              </button>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs text-text-secondary">
                <label htmlFor={bpmSliderId}>Heart rate</label>
                <span className="tabular-nums font-semibold text-text-primary">
                  {bpm} BPM
                </span>
              </div>
              <input
                id={bpmSliderId}
                type="range"
                min="40"
                max="150"
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                className="w-full accent-[var(--color-primary)]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs text-text-secondary">
                <label htmlFor={scrubSliderId}>Cycle scrubber</label>
                <span className="tabular-nums font-semibold text-text-primary">
                  <span ref={pctLabelRef}>0</span>%
                </span>
              </div>
              <input
                id={scrubSliderId}
                ref={scrubInputRef}
                type="range"
                min="0"
                max="100"
                step="0.2"
                defaultValue="0"
                onChange={(e) => {
                  const v = Number(e.target.value) / 100;
                  cycleTRef.current = v;
                  if (pctLabelRef.current) {
                    pctLabelRef.current.textContent = String(Math.round(v * 100));
                  }
                }}
                className="w-full accent-[var(--color-primary)]"
              />
            </div>

            <p className="text-[11px] text-text-secondary">
              Shortcuts: <strong>Space</strong> play/pause · <strong>C</strong>{" "}
              cutaway · <strong>L</strong> labels · <strong>M</strong> sound
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
