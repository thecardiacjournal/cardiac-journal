<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>3D Cardiac Cycle Simulation — Three.js</title>
  <style>
    :root {
      --bg: #070b14;
      --panel: #0f172a;
      --panel-border: #1e293b;
      --text: #e2e8f0;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --red: #f43f5e;
      --green: #34d399;
      --amber: #fbbf24;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      height: 100vh;
      overflow: hidden;
    }

    /* Split-screen layout: unobstructed 3D viewport + docked sidebar */
    .app {
      display: flex;
      height: 100vh;
      width: 100vw;
    }

    #canvas-container {
      flex: 1 1 auto;
      min-width: 0;
      position: relative;
      background: radial-gradient(circle at 50% 45%, #111c33 0%, #070b14 75%);
    }

    canvas { display: block; width: 100%; height: 100%; outline: none; }

    .sidebar {
      width: 340px;
      flex-shrink: 0;
      background: var(--panel);
      border-left: 1px solid var(--panel-border);
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      overflow-y: auto;
    }

    @media (max-width: 850px) {
      body { overflow: auto; }
      .app { flex-direction: column; height: auto; min-height: 100vh; }
      #canvas-container { height: 55vh; min-height: 360px; flex: none; }
      .sidebar { width: 100%; border-left: none; border-top: 1px solid var(--panel-border); }
    }

    .header h1 { font-size: 16px; font-weight: 700; letter-spacing: -0.01em; }
    .header p { font-size: 12px; color: var(--muted); margin-top: 2px; }

    .card {
      background: rgba(15, 23, 42, 0.7);
      border: 1px solid var(--panel-border);
      border-radius: 10px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .card-title {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--muted);
      font-weight: 600;
    }

    .phase-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }

    #phaseName {
      font-size: 14px;
      font-weight: 700;
      color: #f8fafc;
    }

    .badges { display: flex; gap: 6px; }
    .badge {
      font-size: 11px;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: 999px;
      border: 1px solid #334155;
      color: var(--muted);
      transition: all 0.12s ease;
    }
    .badge.active-s1 { background: rgba(244, 63, 94, 0.22); border-color: var(--red); color: #fda4af; }
    .badge.active-s2 { background: rgba(56, 189, 248, 0.22); border-color: var(--accent); color: #7dd3fc; }

    .valve-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      font-size: 12px;
    }

    .valve-pill {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 6px 8px;
      border-radius: 6px;
      background: #0b1220;
      border: 1px solid #1e293b;
    }

    .state { font-weight: 700; font-size: 11px; }
    .state.open { color: var(--green); }
    .state.closed { color: var(--red); }

    svg.ecg {
      width: 100%;
      height: 76px;
      background: #050a14;
      border: 1px solid #1e293b;
      border-radius: 6px;
      display: block;
    }

    .btn-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }

    .btn-row-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }

    button {
      background: #1e293b;
      color: var(--text);
      border: 1px solid #334155;
      border-radius: 7px;
      padding: 8px 10px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.15s, border-color 0.15s;
    }
    button:hover { background: #334155; }
    button.primary { background: #0284c7; border-color: #38bdf8; color: #fff; }
    button.primary:hover { background: #0369a1; }
    button.active { background: #0f766e; border-color: #2dd4bf; color: #fff; }

    .control-group {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .control-label {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: #cbd5e1;
    }

    input[type="range"] {
      width: 100%;
      accent-color: var(--accent);
      cursor: pointer;
    }

    .hint {
      font-size: 11px;
      color: var(--muted);
      line-height: 1.4;
    }
  </style>

  <script type="importmap">
    {
      "imports": {
        "three": "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js",
        "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/"
      }
    }
  </script>
</head>
<body>
  <div class="app">
    <main id="canvas-container" aria-label="3D Heart Viewport"></main>

    <aside class="sidebar">
      <div class="header">
        <h1>3D Cardiac Cycle</h1>
        <p>Drag to orbit · Scroll to zoom · Right-drag to pan</p>
      </div>

      <section class="card">
        <div class="card-title">Live Physiology</div>
        <div class="phase-row">
          <span id="phaseName">Atrial Systole</span>
          <div class="badges">
            <span id="badgeS1" class="badge">S1 LUB</span>
            <span id="badgeS2" class="badge">S2 DUB</span>
          </div>
        </div>
        <div class="valve-grid">
          <div class="valve-pill"><span>Tricuspid / Mitral</span><span id="avState" class="state open">OPEN</span></div>
          <div class="valve-pill"><span>Pulm / Aortic</span><span id="slState" class="state closed">CLOSED</span></div>
        </div>
      </section>

      <section class="card">
        <div class="card-title">Lead II ECG (P · QRS · T)</div>
        <svg class="ecg" viewBox="0 0 300 76" preserveAspectRatio="none">
          <line x1="0" y1="50" x2="300" y2="50" stroke="#1e293b" stroke-width="1" stroke-dasharray="3 3" />
          <path id="ecgPath"
            d="M 0 50 L 18 50 Q 27 36 36 50 L 58 50 L 64 56 L 72 12 L 80 65 L 87 50 L 122 50 Q 140 28 158 50 L 300 50"
            fill="none" stroke="#34d399" stroke-width="2" stroke-linejoin="round" />
          <line id="ecgCursor" x1="0" y1="4" x2="0" y2="72" stroke="#38bdf8" stroke-width="1.5" opacity="0.9" />
          <circle id="ecgDot" cx="0" cy="50" r="3.5" fill="#38bdf8" />
        </svg>
      </section>

      <section class="card">
        <div class="card-title">Playback & Audio</div>
        <div class="btn-row">
          <button id="playBtn" class="primary">Pause</button>
          <button id="cutawayBtn">Cutaway</button>
          <button id="audioBtn">Audio: OFF</button>
        </div>
        <div class="control-group">
          <div class="control-label">
            <span>Heart Rate</span>
            <span><strong id="bpmVal">72</strong> BPM</span>
          </div>
          <input id="bpmSlider" type="range" min="40" max="150" value="72" />
        </div>
        <div class="control-group">
          <div class="control-label">
            <span>Cycle Scrubber</span>
            <span><strong id="phasePct">0</strong>%</span>
          </div>
          <input id="scrubSlider" type="range" min="0" max="100" step="0.2" value="0" />
        </div>
      </section>

      <section class="card">
        <div class="card-title">Camera Presets</div>
        <div class="btn-row">
          <button id="camFront">Anterior</button>
          <button id="camTop">Top</button>
          <button id="camReset">Reset</button>
        </div>
        <p class="hint">
          Blue spheres show deoxygenated blood (RA → RV → Pulmonary Trunk).
          Crimson spheres show oxygenated blood (LA → LV → Aorta).
        </p>
      </section>
    </aside>
  </div>

  <script type="module">
    import * as THREE from 'three';
    import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

    // --- DOM References ---
    const container = document.getElementById('canvas-container');
    const phaseNameEl = document.getElementById('phaseName');
    const avStateEl = document.getElementById('avState');
    const slStateEl = document.getElementById('slState');
    const badgeS1 = document.getElementById('badgeS1');
    const badgeS2 = document.getElementById('badgeS2');
    const ecgCursor = document.getElementById('ecgCursor');
    const ecgDot = document.getElementById('ecgDot');
    const ecgPath = document.getElementById('ecgPath');
    const playBtn = document.getElementById('playBtn');
    const cutawayBtn = document.getElementById('cutawayBtn');
    const audioBtn = document.getElementById('audioBtn');
    const bpmSlider = document.getElementById('bpmSlider');
    const bpmVal = document.getElementById('bpmVal');
    const scrubSlider = document.getElementById('scrubSlider');
    const phasePct = document.getElementById('phasePct');

    // --- Scene, Camera, Renderer ---
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0.6, 8.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4;
    controls.maxDistance = 16;
    controls.target.set(0, 0.1, 0);

    // ResizeObserver keeps the heart framed in its dedicated container
    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // --- Lighting ---
    scene.add(new THREE.AmbientLight(0xdbeafe, 0.65));

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.8);
    rimLight.position.set(-6, 3, -5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xfda4af, 0.5);
    fillLight.position.set(0, -6, 4);
    scene.add(fillLight);

    // --- Materials ---
    const matRightMuscle = new THREE.MeshPhysicalMaterial({
      color: 0x3b82f6, roughness: 0.42, metalness: 0.05, clearcoat: 0.25, transparent: true, opacity: 0.94
    });
    const matLeftMuscle = new THREE.MeshPhysicalMaterial({
      color: 0xdc2626, roughness: 0.38, metalness: 0.05, clearcoat: 0.28, transparent: true, opacity: 0.94
    });
    const matVein = new THREE.MeshPhysicalMaterial({
      color: 0x1d4ed8, roughness: 0.45, transparent: true, opacity: 0.88
    });
    const matArtery = new THREE.MeshPhysicalMaterial({
      color: 0xb91c1c, roughness: 0.4, transparent: true, opacity: 0.9
    });
    const matSeptum = new THREE.MeshStandardMaterial({
      color: 0x991b1b, roughness: 0.65
    });
    const matValve = new THREE.MeshStandardMaterial({
      color: 0xfef3c7, roughness: 0.35, side: THREE.DoubleSide
    });

    const heartGroup = new THREE.Group();
    scene.add(heartGroup);

    // --- Procedural Heart Chambers (Anatomical Right = Viewer Left) ---
    const ra = new THREE.Mesh(new THREE.SphereGeometry(0.95, 32, 24), matRightMuscle);
    ra.scale.set(0.95, 0.85, 0.85);
    ra.position.set(-1.05, 0.85, 0.0);
    heartGroup.add(ra);

    const la = new THREE.Mesh(new THREE.SphereGeometry(0.92, 32, 24), matLeftMuscle);
    la.scale.set(0.95, 0.82, 0.85);
    la.position.set(1.0, 0.9, -0.08);
    heartGroup.add(la);

    const rv = new THREE.Mesh(new THREE.SphereGeometry(1.15, 32, 24), matRightMuscle);
    rv.scale.set(0.9, 1.32, 0.86);
    rv.position.set(-0.78, -0.68, 0.15);
    rv.rotation.z = -0.18;
    heartGroup.add(rv);

    const lv = new THREE.Mesh(new THREE.SphereGeometry(1.22, 32, 24), matLeftMuscle);
    lv.scale.set(0.95, 1.48, 0.92);
    lv.position.set(0.75, -0.78, 0.0);
    lv.rotation.z = -0.28; // tilted apex
    heartGroup.add(lv);

    // Interventricular septum (visible inside cutaway)
    const septum = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 2.1, 16), matSeptum);
    septum.position.set(-0.02, -0.7, 0.05);
    septum.rotation.z = -0.18;
    heartGroup.add(septum);

    // --- Great Vessels ---
    function makeTube(points, radius, material) {
      const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
      const geom = new THREE.TubeGeometry(curve, 32, radius, 16, false);
      return new THREE.Mesh(geom, material);
    }

    // Superior & Inferior Vena Cava -> RA
    heartGroup.add(makeTube([[-1.15, 2.65, -0.1], [-1.12, 1.85, -0.05], [-1.05, 1.1, 0.0]], 0.32, matVein));
    heartGroup.add(makeTube([[-1.25, -2.1, -0.3], [-1.2, -0.6, -0.25], [-1.1, 0.55, -0.1]], 0.28, matVein));

    // Pulmonary Trunk (RV -> bifurcating up/left)
    heartGroup.add(makeTube([[-0.65, 0.25, 0.45], [-0.45, 1.35, 0.45], [-0.15, 2.05, 0.1]], 0.28, matVein));
    heartGroup.add(makeTube([[-0.15, 2.05, 0.1], [-1.25, 2.25, -0.15]], 0.2, matVein));
    heartGroup.add(makeTube([[-0.15, 2.05, 0.1], [0.95, 2.18, -0.3]], 0.2, matVein));

    // Aortic Arch (LV -> sweeping arch + 3 branches)
    heartGroup.add(makeTube([[0.55, 0.35, 0.0], [0.25, 1.85, 0.05], [0.55, 2.55, -0.15], [1.25, 2.35, -0.35], [1.25, -0.6, -0.55]], 0.31, matArtery));
    heartGroup.add(makeTube([[0.32, 2.45, -0.05], [0.15, 3.05, -0.05]], 0.1, matArtery));
    heartGroup.add(makeTube([[0.62, 2.58, -0.16], [0.65, 3.12, -0.16]], 0.09, matArtery));
    heartGroup.add(makeTube([[0.92, 2.52, -0.26], [1.08, 3.02, -0.26]], 0.09, matArtery));

    // Pulmonary Veins -> LA
    heartGroup.add(makeTube([[2.25, 1.15, -0.15], [1.4, 0.95, -0.1]], 0.16, matArtery));
    heartGroup.add(makeTube([[2.25, 0.65, -0.2], [1.4, 0.72, -0.15]], 0.15, matArtery));

    // --- Hinged 3D Valves ---
    function createValvePair(x, y, z, radius = 0.28) {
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
    }

    const tricuspid = createValvePair(-0.92, 0.15, 0.08, 0.28);
    const mitral = createValvePair(0.88, 0.12, 0.02, 0.28);
    const pulmonaryValve = createValvePair(-0.55, 0.75, 0.45, 0.2);
    const aorticValve = createValvePair(0.45, 0.9, 0.02, 0.22);

    // --- Blood Flow Particles along CatmullRomCurve3 ---
    const rightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.15, 2.55, -0.1),
      new THREE.Vector3(-1.05, 0.9, 0.05),
      new THREE.Vector3(-0.82, -0.75, 0.18),
      new THREE.Vector3(-0.55, 0.85, 0.45),
      new THREE.Vector3(-0.15, 2.05, 0.1),
      new THREE.Vector3(0.95, 2.18, -0.3)
    ]);

    const leftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.2, 1.05, -0.15),
      new THREE.Vector3(1.0, 0.85, -0.05),
      new THREE.Vector3(0.75, -0.82, 0.05),
      new THREE.Vector3(0.42, 1.15, 0.04),
      new THREE.Vector3(0.55, 2.55, -0.15),
      new THREE.Vector3(1.25, -0.45, -0.55)
    ]);

    const particleGeo = new THREE.SphereGeometry(0.085, 12, 10);
    const blueBloodMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const redBloodMat = new THREE.MeshBasicMaterial({ color: 0xfb7185 });

    const particles = [];
    for (let i = 0; i < 42; i++) {
      const isRight = i % 2 === 0;
      const mesh = new THREE.Mesh(particleGeo, isRight ? blueBloodMat : redBloodMat);
      heartGroup.add(mesh);
      particles.push({
        mesh,
        isRight,
        u: Math.random(),
        speed: 0.22 + Math.random() * 0.08
      });
    }

    // --- Physiology Model (5-Phase Normalized Cycle t in [0, 1)) ---
    function getPhysiology(t) {
      if (t < 0.14) {
        const k = Math.sin((t / 0.14) * Math.PI);
        return { name: 'Atrial Systole', atria: 1 - 0.14 * k, vent: 1 + 0.05 * k, avOpen: true, slOpen: false, s1: false, s2: false };
      }
      if (t < 0.22) {
        return { name: 'Isovolumetric Contraction', atria: 1.0, vent: 0.96, avOpen: false, slOpen: false, s1: true, s2: false };
      }
      if (t < 0.48) {
        const k = Math.sin(((t - 0.22) / 0.26) * Math.PI);
        return { name: 'Ventricular Ejection', atria: 1.03, vent: 1 - 0.2 * k, avOpen: false, slOpen: true, s1: false, s2: false };
      }
      if (t < 0.56) {
        return { name: 'Isovolumetric Relaxation', atria: 1.04, vent: 0.92, avOpen: false, slOpen: false, s1: false, s2: true };
      }
      const k = Math.sin(((t - 0.56) / 0.44) * Math.PI);
      return { name: 'Ventricular Filling (Diastole)', atria: 1 + 0.04 * k, vent: 1 + 0.06 * k, avOpen: true, slOpen: false, s1: false, s2: false };
    }

    // --- Web Audio API S1/S2 Lub-Dub Synthesizer ---
    let audioCtx = null;
    let audioEnabled = false;
    let lastS1 = false;
    let lastS2 = false;

    function playHeartSound(freqStart, freqEnd, duration, gainPeak) {
      if (!audioEnabled) return;
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqStart, now);
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    // --- UI Controls ---
    let playing = true;
    let cutaway = false;
    let cycleT = 0;

    playBtn.addEventListener('click', () => {
      playing = !playing;
      playBtn.textContent = playing ? 'Pause' : 'Play';
      playBtn.classList.toggle('primary', playing);
    });

    cutawayBtn.addEventListener('click', () => {
      cutaway = !cutaway;
      cutawayBtn.classList.toggle('active', cutaway);
      const op = cutaway ? 0.3 : 0.94;
      matRightMuscle.opacity = op;
      matLeftMuscle.opacity = op;
      matVein.opacity = cutaway ? 0.45 : 0.88;
      matArtery.opacity = cutaway ? 0.45 : 0.9;
    });

    audioBtn.addEventListener('click', () => {
      audioEnabled = !audioEnabled;
      audioBtn.textContent = audioEnabled ? 'Audio: ON' : 'Audio: OFF';
      audioBtn.classList.toggle('active', audioEnabled);
    });

    bpmSlider.addEventListener('input', () => {
      bpmVal.textContent = bpmSlider.value;
    });

    scrubSlider.addEventListener('input', () => {
      cycleT = Number(scrubSlider.value) / 100;
      phasePct.textContent = Math.round(cycleT * 100);
    });

    document.getElementById('camFront').addEventListener('click', () => {
      camera.position.set(0, 0.5, 8.2);
      controls.target.set(0, 0.1, 0);
    });
    document.getElementById('camTop').addEventListener('click', () => {
      camera.position.set(0, 8.5, 0.8);
      controls.target.set(0, 0.3, 0);
    });
    document.getElementById('camReset').addEventListener('click', () => {
      camera.position.set(0, 0.6, 8.2);
      controls.target.set(0, 0.1, 0);
    });

    // --- Animation Loop ---
    const ecgTotalLen = ecgPath.getTotalLength();
    let lastTime = performance.now();

    function animate(now) {
      requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const bpm = Number(bpmSlider.value);
      if (playing) {
        cycleT = (cycleT + dt * (bpm / 60)) % 1;
        scrubSlider.value = (cycleT * 100).toFixed(1);
        phasePct.textContent = Math.round(cycleT * 100);
      }

      const p = getPhysiology(cycleT);

      // Update chamber scales
      ra.scale.set(0.95 * p.atria, 0.85 * p.atria, 0.85 * p.atria);
      la.scale.set(0.95 * p.atria, 0.82 * p.atria, 0.85 * p.atria);
      rv.scale.set(0.9 * p.vent, 1.32 * p.vent, 0.86 * p.vent);
      lv.scale.set(0.95 * p.vent, 1.48 * p.vent, 0.92 * p.vent);

      // Animate hinged valves
      const avAngle = p.avOpen ? 0.68 : 0.0;
      const slAngle = p.slOpen ? -0.68 : 0.0;
      tricuspid.leftPivot.rotation.z = avAngle;
      tricuspid.rightPivot.rotation.z = -avAngle;
      mitral.leftPivot.rotation.z = avAngle;
      mitral.rightPivot.rotation.z = -avAngle;
      pulmonaryValve.leftPivot.rotation.z = slAngle;
      pulmonaryValve.rightPivot.rotation.z = -slAngle;
      aorticValve.leftPivot.rotation.z = slAngle;
      aorticValve.rightPivot.rotation.z = -slAngle;

      // Update blood particles
      for (const pt of particles) {
        const moveAllowed =
          (pt.u < 0.48 && p.avOpen) ||
          (pt.u >= 0.48 && p.slOpen) ||
          !playing ? (playing && ((pt.u < 0.48 && p.avOpen) || (pt.u >= 0.48 && p.slOpen))) : false;

        if (moveAllowed) {
          pt.u = (pt.u + dt * pt.speed * (bpm / 72)) % 1;
        }
        const curve = pt.isRight ? rightCurve : leftCurve;
        const pos = curve.getPointAt(pt.u);
        pt.mesh.position.copy(pos);
      }

      // Audio triggers
      if (playing && p.s1 && !lastS1) playHeartSound(92, 42, 0.14, 0.35);
      if (playing && p.s2 && !lastS2) playHeartSound(130, 58, 0.11, 0.25);
      lastS1 = p.s1;
      lastS2 = p.s2;

      // Update UI telemetry
      phaseNameEl.textContent = p.name;
      avStateEl.textContent = p.avOpen ? 'OPEN' : 'CLOSED';
      avStateEl.className = state ${p.avOpen ? 'open' : 'closed'};
      slStateEl.textContent = p.slOpen ? 'OPEN' : 'CLOSED';
      slStateEl.className = state ${p.slOpen ? 'open' : 'closed'};
      badgeS1.classList.toggle('active-s1', p.s1);
      badgeS2.classList.toggle('active-s2', p.s2);

      // Update ECG cursor
      const x = cycleT * 300;
      ecgCursor.setAttribute('x1', x);
      ecgCursor.setAttribute('x2', x);
      const pt = ecgPath.getPointAtLength(cycleT * ecgTotalLen);
      ecgDot.setAttribute('cx', pt.x);
      ecgDot.setAttribute('cy', pt.y);

      controls.update();
      renderer.render(scene, camera);
    }

    requestAnimationFrame(animate);
  </script>
</body>
</html>