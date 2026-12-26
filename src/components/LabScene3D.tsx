import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type LabTab = 'turbine' | 'pcb' | 'cctv' | 'scope';
export type Waveform = 'sine' | 'square' | 'triangle';

export interface LabSceneState {
  activeTab: LabTab;
  isDark: boolean;
  turbineRunning: boolean;
  turbineSpeed: number;
  pcbStage: number;
  pcbFaultStage: number | null;
  activeCamera: number;
  offlineCameras: number[];
  irMode: boolean;
  waveform: Waveform;
  frequency: number;
  vpp: number;
  scopeRunning: boolean;
}

interface LabScene3DProps {
  state: LabSceneState;
  onSelectPcbStage: (stage: number) => void;
  onSelectCamera: (index: number) => void;
}

// Reusable module-scope math helpers (zero GC inside animation loop)
const _tempVec = new THREE.Vector3();
const _tempMatrix = new THREE.Matrix4();
const _tempQuat = new THREE.Quaternion();
const _tempScale = new THREE.Vector3();
const _colorBgLight = new THREE.Color('#f4f4f5');
const _colorBgDark = new THREE.Color('#0c1018');
const _colorBgIr = new THREE.Color('#06110b');
const _colorBlue = new THREE.Color('#2563eb');
const _colorTeal = new THREE.Color('#0d9488');
const _colorRed = new THREE.Color('#dc2626');
const _colorGreen = new THREE.Color('#22c55e');
const _colorAmber = new THREE.Color('#f59e0b');
const _colorSteel = new THREE.Color('#64748b');

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createPcbTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Rich industrial matte solder mask
    ctx.fillStyle = '#0f3d36';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle micro-grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Copper trace network
    ctx.strokeStyle = '#257d6e';
    ctx.lineWidth = 6;
    const traces = [
      [
        [150, 220],
        [300, 220],
        [340, 260],
        [450, 260],
      ],
      [
        [150, 320],
        [450, 320],
      ],
      [
        [150, 420],
        [300, 420],
        [340, 380],
        [450, 380],
      ],
      [
        [575, 270],
        [720, 270],
        [760, 230],
        [890, 230],
      ],
      [
        [575, 320],
        [890, 320],
      ],
      [
        [575, 370],
        [720, 370],
        [760, 410],
        [890, 410],
      ],
    ];
    traces.forEach((pts) => {
      ctx.beginPath();
      pts.forEach(([x, y], i) => {
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    });

    // Silkscreen stage outlines & crisp labels
    ctx.strokeStyle = 'rgba(240, 253, 250, 0.55)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    const boxes: Array<[number, number, number, number, string]> = [
      [60, 120, 160, 400, 'IN · 24V'],
      [250, 120, 175, 400, 'REG · 5V'],
      [455, 120, 210, 400, 'MCU-01'],
      [700, 120, 250, 400, 'OUT · DRV'],
    ];
    ctx.font = '600 22px monospace';
    ctx.fillStyle = 'rgba(240, 253, 250, 0.86)';
    boxes.forEach(([x, y, w, h, label]) => {
      ctx.strokeRect(x, y, w, h);
      ctx.fillText(label, x + 16, y + h - 22);
    });
    ctx.setLineDash([]);

    // Gold mounting rings
    [
      [42, 42],
      [982, 42],
      [42, 598],
      [982, 598],
    ].forEach(([cx, cy]) => {
      ctx.fillStyle = '#d4af37';
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f3d36';
      ctx.beginPath();
      ctx.arc(cx, cy, 9, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

function createFloorGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i <= 512; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 16, 480, 480);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function LabScene3D({ state, onSelectPcbStage, onSelectCamera }: LabScene3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<LabSceneState>(state);
  const onSelectPcbRef = useRef(onSelectPcbStage);
  const onSelectCamRef = useRef(onSelectCamera);

  stateRef.current = state;
  onSelectPcbRef.current = onSelectPcbStage;
  onSelectCamRef.current = onSelectCamera;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 560;
    const height = container.clientHeight || 290;

    // Scene & Renderer
    const scene = new THREE.Scene();
    const initialBg = stateRef.current.isDark ? _colorBgDark : _colorBgLight;
    scene.background = initialBg.clone();
    scene.fog = new THREE.Fog(initialBg.getHex(), 11, 24);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(4.9, 3.2, 5.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Mandatory RoomEnvironment studio reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.8;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.set(0, 0.65, 0);
    controls.update();

    // Balanced warm/cool studio lighting
    const hemiLight = new THREE.HemisphereLight(0xdce8f8, 0x262930, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.2);
    keyLight.position.set(6, 9, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 25;
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x88b4ff, 0.9);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    // Subtle workbench floor grid
    const grid = new THREE.GridHelper(16, 20, 0x64748b, 0x334155);
    grid.position.y = -0.02;
    const gridMat = grid.material as THREE.Material;
    gridMat.transparent = true;
    gridMat.opacity = 0.25;
    scene.add(grid);

    // Clickable proxy lists for raycasting
    const pcbClickables: THREE.Object3D[] = [];
    const cctvClickables: THREE.Object3D[] = [];

    // =========================================================================
    // 1. TURBINA III — Composite 3D Industrial Cutaway Gas Turbine
    // =========================================================================
    const turbineGroup = new THREE.Group();
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.24 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x27303d, metalness: 0.72, roughness: 0.42 });
    const amberMetalMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.78, roughness: 0.28 });
    const glassCasingMat = new THREE.MeshPhysicalMaterial({
      color: 0xcbd5e1,
      metalness: 0.1,
      roughness: 0.15,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });

    // Concrete / steel bolted plinth grounded at y=0
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.36, 2.2), darkMetalMat);
    plinth.position.y = 0.18;
    plinth.receiveShadow = true;
    turbineGroup.add(plinth);

    const cradleL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.78, 1.1), darkMetalMat);
    cradleL.position.set(-1.35, 0.65, 0);
    turbineGroup.add(cradleL);

    const cradleR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.78, 1.1), darkMetalMat);
    cradleR.position.set(1.35, 0.65, 0);
    turbineGroup.add(cradleR);

    // Intake bellmouth ring
    const intakeRing = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.12, 16, 40), steelMat);
    intakeRing.rotation.y = Math.PI / 2;
    intakeRing.position.set(-1.82, 1.25, 0);
    turbineGroup.add(intakeRing);

    // Exhaust diffuser nozzle
    const exhaust = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.94, 0.95, 32, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0x334155,
        metalness: 0.75,
        roughness: 0.38,
        side: THREE.DoubleSide,
      }),
    );
    exhaust.rotation.z = Math.PI / 2;
    exhaust.position.set(1.72, 1.25, 0);
    turbineGroup.add(exhaust);

    // Translucent cutaway outer casing
    const casing = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 2.65, 36, 1, true), glassCasingMat);
    casing.rotation.z = Math.PI / 2;
    casing.position.set(-0.08, 1.25, 0);
    casing.renderOrder = 2;
    turbineGroup.add(casing);

    // Stator retaining flanges
    [-1.4, -0.45, 0.45, 1.25].forEach((x) => {
      const flange = new THREE.Mesh(new THREE.TorusGeometry(0.97, 0.04, 10, 36), steelMat);
      flange.rotation.y = Math.PI / 2;
      flange.position.set(x, 1.25, 0);
      turbineGroup.add(flange);
    });

    // Spinning rotor assembly
    const rotorAssembly = new THREE.Group();
    rotorAssembly.position.set(0, 1.25, 0);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 3.3, 24), steelMat);
    shaft.rotation.z = Math.PI / 2;
    rotorAssembly.add(shaft);

    const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 24), amberMetalMat);
    spinner.rotation.z = Math.PI / 2;
    spinner.position.x = -1.78;
    rotorAssembly.add(spinner);

    // 3 multi-stage blade wheels
    const stagePositions = [-1.0, -0.1, 0.78];
    const stageBlades = [12, 14, 10];
    const bladeGeo = new THREE.BoxGeometry(0.08, 0.62, 0.16);
    stagePositions.forEach((sx, sIdx) => {
      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.34, 0.18, 24),
        sIdx === 2 ? amberMetalMat : darkMetalMat,
      );
      disc.rotation.z = Math.PI / 2;
      disc.position.x = sx;
      rotorAssembly.add(disc);

      const count = stageBlades[sIdx];
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const blade = new THREE.Mesh(bladeGeo, sIdx === 2 ? amberMetalMat : steelMat);
        const r = 0.56;
        blade.position.set(sx, Math.cos(angle) * r, Math.sin(angle) * r);
        blade.rotation.x = angle;
        blade.rotation.y = 0.42; // realistic blade pitch
        rotorAssembly.add(blade);
      }
    });
    turbineGroup.add(rotorAssembly);

    // Animated airflow particles using InstancedMesh
    const particleCount = 32;
    const particleGeo = new THREE.CapsuleGeometry(0.032, 0.18, 4, 8);
    particleGeo.rotateZ(Math.PI / 2);
    const particleMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.78 });
    const airflowMesh = new THREE.InstancedMesh(particleGeo, particleMat, particleCount);
    airflowMesh.frustumCulled = false;
    const particleData = Array.from({ length: particleCount }, (_, i) => ({
      offset: i / particleCount,
      angle: (i * 2.3999) % (Math.PI * 2),
      radius: 0.42 + (i % 4) * 0.12,
    }));
    turbineGroup.add(airflowMesh);
    scene.add(turbineGroup);

    // =========================================================================
    // 2. BANCO DE TARJETAS (PCB) — Procedural 3D Electronic Board
    // =========================================================================
    const pcbGroup = new THREE.Group();
    const pcbTex = createPcbTexture(maxAniso);
    const boardMat = new THREE.MeshStandardMaterial({
      map: pcbTex,
      roughness: 0.52,
      metalness: 0.12,
    });
    const boardSideMat = new THREE.MeshStandardMaterial({
      color: 0x0a2e29,
      roughness: 0.7,
      metalness: 0.05,
    });
    const pcbBase = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.12, 2.85), [
      boardSideMat,
      boardSideMat,
      boardMat,
      boardSideMat,
      boardSideMat,
      boardSideMat,
    ]);
    pcbBase.position.y = 0.34;
    pcbBase.receiveShadow = true;
    pcbBase.castShadow = !isSoftwareGl;
    pcbGroup.add(pcbBase);

    // Brass standoffs
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.25 });
    [
      [-2.05, -1.18],
      [2.05, -1.18],
      [-2.05, 1.18],
      [2.05, 1.18],
    ].forEach(([x, z]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.28, 12), brassMat);
      post.position.set(x, 0.14, z);
      pcbGroup.add(post);
    });

    // Stage 0: Input Terminal Block
    const pcbStageAnchors = [-1.62, -0.78, 0.24, 1.38];
    const stage0 = new THREE.Group();
    const stage0Mat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.55, metalness: 0.05 });
    const termBlock = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.42, 1.1), stage0Mat);
    termBlock.position.set(-1.62, 0.61, 0);
    stage0.add(termBlock);
    [-0.32, 0, 0.32].forEach((z) => {
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 12), steelMat);
      screw.position.set(-1.62, 0.84, z);
      stage0.add(screw);
    });
    pcbGroup.add(stage0);

    // Stage 1: Voltage Regulation Caps + Heatsink
    const stage1 = new THREE.Group();
    const stage1Mat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.36, metalness: 0.2 });
    const cap1 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.62, 20), stage1Mat);
    cap1.position.set(-0.82, 0.71, -0.34);
    stage1.add(cap1);
    const cap2 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.62, 20), stage1Mat);
    cap2.position.set(-0.82, 0.71, 0.12);
    stage1.add(cap2);
    const heatsink = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.52, 0.42), steelMat);
    heatsink.position.set(-0.74, 0.66, 0.62);
    stage1.add(heatsink);
    pcbGroup.add(stage1);

    // Stage 2: MCU-01 Chip + Instanced gull-wing pins
    const stage2 = new THREE.Group();
    const stage2Mat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.42, metalness: 0.15 });
    const mcuBody = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.16, 0.84), stage2Mat);
    mcuBody.position.set(0.24, 0.48, 0);
    stage2.add(mcuBody);

    const pinGeo = new THREE.BoxGeometry(0.12, 0.03, 0.045);
    const pinMesh = new THREE.InstancedMesh(pinGeo, steelMat, 24);
    for (let i = 0; i < 6; i++) {
      const z = -0.3 + i * 0.12;
      // Left pins
      _tempVec.set(0.24 - 0.47, 0.42, z);
      _tempMatrix.compose(_tempVec, _tempQuat.identity(), _tempScale.set(1, 1, 1));
      pinMesh.setMatrixAt(i, _tempMatrix);
      // Right pins
      _tempVec.set(0.24 + 0.47, 0.42, z);
      _tempMatrix.compose(_tempVec, _tempQuat.identity(), _tempScale.set(1, 1, 1));
      pinMesh.setMatrixAt(i + 6, _tempMatrix);
      // Front/Back pins rotated
      const q90 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
      _tempVec.set(0.24 + z, 0.42, -0.47);
      _tempMatrix.compose(_tempVec, q90, _tempScale.set(1, 1, 1));
      pinMesh.setMatrixAt(i + 12, _tempMatrix);
      _tempVec.set(0.24 + z, 0.42, 0.47);
      _tempMatrix.compose(_tempVec, q90, _tempScale.set(1, 1, 1));
      pinMesh.setMatrixAt(i + 18, _tempMatrix);
    }
    pinMesh.computeBoundingSphere();
    stage2.add(pinMesh);
    pcbGroup.add(stage2);

    // Stage 3: Output Relay + LED dome
    const stage3 = new THREE.Group();
    const stage3Mat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.45, metalness: 0.1 });
    const relay = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 0.72), stage3Mat);
    relay.position.set(1.38, 0.64, -0.2);
    stage3.add(relay);
    const ledMat = new THREE.MeshStandardMaterial({
      color: 0x14b8a6,
      emissive: 0x14b8a6,
      emissiveIntensity: 0.85,
      roughness: 0.2,
    });
    const ledDome = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), ledMat);
    ledDome.position.set(1.38, 0.51, 0.52);
    stage3.add(ledDome);
    pcbGroup.add(stage3);

    const pcbStageMaterials = [stage0Mat, stage1Mat, stage2Mat, stage3Mat];

    // Click proxy boxes for easy raycasting
    pcbStageAnchors.forEach((x, idx) => {
      const proxy = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 1.0, 2.2),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      proxy.position.set(x, 0.68, 0);
      proxy.userData = { pcbStage: idx };
      pcbGroup.add(proxy);
      pcbClickables.push(proxy);
    });

    // Animated brass probe hovering over selected PCB stage
    const probeGroup = new THREE.Group();
    const probeTip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 12), brassMat);
    probeTip.rotation.x = Math.PI;
    probeTip.position.y = 0.14;
    const probeBodyMat = new THREE.MeshStandardMaterial({
      color: 0x0d9488,
      emissive: 0x0d9488,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    });
    const probeHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.55, 12), probeBodyMat);
    probeHandle.position.y = 0.54;
    probeGroup.add(probeTip, probeHandle);
    probeGroup.position.set(pcbStageAnchors[2], 1.15, 0);
    pcbGroup.add(probeGroup);

    pcbGroup.visible = false;
    scene.add(pcbGroup);

    // =========================================================================
    // 3. RED CCTV — 3D Surveillance Floorplan & Volumetric Cones
    // =========================================================================
    const cctvGroup = new THREE.Group();
    const floorTex = createFloorGridTexture(maxAniso);
    const floorSlab = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 0.16, 3.8),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.85, metalness: 0.05 }),
    );
    floorSlab.position.y = 0.08;
    floorSlab.receiveShadow = true;
    cctvGroup.add(floorSlab);

    // Central NVR server rack
    const rack = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.08, 0.68), darkMetalMat);
    rack.position.set(0, 0.7, 0);
    rack.castShadow = !isSoftwareGl;
    cctvGroup.add(rack);
    const rackLedMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x3b82f6,
      emissiveIntensity: 1.0,
    });
    const rackLed = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.05, 0.04), rackLedMat);
    rackLed.position.set(0, 1.05, 0.35);
    cctvGroup.add(rackLed);

    const camCoords: Array<[number, number, number]> = [
      [-1.95, -1.35, Math.PI * 0.25],
      [-1.95, 1.35, -Math.PI * 0.25],
      [1.95, -1.35, Math.PI * 0.75],
      [1.95, 1.35, -Math.PI * 0.75],
    ];
    const camHeadMats: THREE.MeshStandardMaterial[] = [];
    const camConeMats: THREE.MeshBasicMaterial[] = [];
    const camCableMats: THREE.MeshStandardMaterial[] = [];

    camCoords.forEach(([cx, cz, yaw], idx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 1.35, 12), darkMetalMat);
      pole.position.set(cx, 0.82, cz);
      cctvGroup.add(pole);

      const headMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.4, roughness: 0.35 });
      camHeadMats.push(headMat);
      const camPivot = new THREE.Group();
      camPivot.position.set(cx, 1.5, cz);
      camPivot.rotation.y = yaw;

      const body = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.36), headMat);
      camPivot.add(body);

      // Volumetric translucent field-of-view cone pointing toward floor center
      const coneMat = new THREE.MeshBasicMaterial({
        color: 0x2563eb,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      camConeMats.push(coneMat);
      const coneGeo = new THREE.ConeGeometry(0.85, 2.3, 24, 1, true);
      coneGeo.translate(0, -1.15, 0);
      coneGeo.rotateX(-Math.PI * 0.33);
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.set(0, -0.02, 0.18);
      camPivot.add(cone);

      cctvGroup.add(camPivot);

      // Conduit cable on floor slab linking camera pole to NVR rack
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(cx, 0.19, cz),
        new THREE.Vector3(cx * 0.45, 0.19, cz * 0.85),
        new THREE.Vector3(0, 0.19, 0),
      ]);
      const cableMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.5, metalness: 0.1 });
      camCableMats.push(cableMat);
      const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.032, 8, false), cableMat);
      cctvGroup.add(cable);

      // Click proxy
      const proxy = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 1.9, 0.9),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      proxy.position.set(cx, 1.0, cz);
      proxy.userData = { cameraIndex: idx };
      cctvGroup.add(proxy);
      cctvClickables.push(proxy);
    });

    cctvGroup.visible = false;
    scene.add(cctvGroup);

    // =========================================================================
    // 4. OSCILOSCOPIO 3D — Live Mathematical Volumetric Ribbon Stack
    // =========================================================================
    const scopeGroup = new THREE.Group();
    const backPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.2, 2.4),
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85, metalness: 0.05, side: THREE.DoubleSide }),
    );
    backPlane.position.set(0, 1.15, -1.05);
    scopeGroup.add(backPlane);

    // Subtle horizontal datum bars
    [-0.95, 0, 0.95].forEach((offset) => {
      const rule = new THREE.Mesh(
        new THREE.BoxGeometry(5.1, 0.015, 0.015),
        new THREE.MeshBasicMaterial({ color: 0x475569, transparent: true, opacity: 0.5 }),
      );
      rule.position.set(0, 1.15 + offset, -1.02);
      scopeGroup.add(rule);
    });

    const scopeSamples = 128;
    const scopeLines: THREE.Line[] = [];
    const scopeColors = [0xf59e0b, 0x38bdf8, 0x94a3b8];
    const scopeZOffsets = [0.55, 0, -0.55];

    scopeColors.forEach((col, i) => {
      const pos = new Float32Array(scopeSamples * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.LineBasicMaterial({
        color: col,
        transparent: true,
        opacity: i === 0 ? 1 : i === 1 ? 0.65 : 0.35,
      });
      const line = new THREE.Line(geo, mat);
      line.position.z = scopeZOffsets[i];
      scopeLines.push(line);
      scopeGroup.add(line);
    });

    // Primary thick glowing 3D points accent on front wave
    const dotsPos = new Float32Array(scopeSamples * 3);
    const dotsGeo = new THREE.BufferGeometry();
    dotsGeo.setAttribute('position', new THREE.BufferAttribute(dotsPos, 3));
    const dotsMat = new THREE.PointsMaterial({ color: 0xfbbf24, size: 0.065 });
    const dots = new THREE.Points(dotsGeo, dotsMat);
    dots.position.z = scopeZOffsets[0];
    scopeGroup.add(dots);

    scopeGroup.visible = false;
    scene.add(scopeGroup);

    // Pre-warm shaders on GPU devices
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting on pointer clicks (ignore drags)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const handlePointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6) return; // User was orbiting camera
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      if (stateRef.current.activeTab === 'pcb') {
        const hits = raycaster.intersectObjects(pcbClickables, false);
        if (hits.length > 0) {
          const st = hits[0].object.userData.pcbStage;
          if (typeof st === 'number') onSelectPcbRef.current(st);
        }
      } else if (stateRef.current.activeTab === 'cctv') {
        const hits = raycaster.intersectObjects(cctvClickables, false);
        if (hits.length > 0) {
          const ci = hits[0].object.userData.cameraIndex;
          if (typeof ci === 'number') onSelectCamRef.current(ci);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    // Resize observer
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(200, Math.floor(entry.contentRect.width));
        const h = Math.max(180, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    ro.observe(container);

    // Smooth camera reset on tab change
    let lastTab: LabTab = stateRef.current.activeTab;
    let camTransitionActive = false;
    const targetCamPos = new THREE.Vector3(4.9, 3.2, 5.4);
    const targetOrbit = new THREE.Vector3(0, 0.65, 0);

    controls.addEventListener('start', () => {
      camTransitionActive = false;
    });

    // Animation loop (paced via afterDraw on software WebGL)
    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let scopePhase = 0;
    let flowPhase = 0;
    let currentRotorVel = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function updateScopeLines(dt: number, s: LabSceneState) {
      if (s.scopeRunning) {
        scopePhase += dt * (1.8 + s.frequency / 20);
      }
      const cycles = Math.max(1, Math.min(7, s.frequency / 14));
      const amp = (s.vpp / 20) * 0.92;

      scopeLines.forEach((line, lIdx) => {
        const attr = line.geometry.getAttribute('position') as THREE.BufferAttribute;
        const phaseOffset = lIdx * 0.55;
        const ampScale = lIdx === 0 ? 1 : lIdx === 1 ? 0.72 : 0.45;
        for (let i = 0; i < scopeSamples; i++) {
          const t = i / (scopeSamples - 1);
          const x = -2.45 + t * 4.9;
          const ang = 2 * Math.PI * cycles * t + scopePhase + phaseOffset;
          let yNorm = 0;
          if (s.waveform === 'sine') yNorm = Math.sin(ang);
          else if (s.waveform === 'square') yNorm = Math.sin(ang) >= 0 ? 0.92 : -0.92;
          else yNorm = (2 / Math.PI) * Math.asin(Math.sin(ang));
          const y = 1.15 + yNorm * amp * ampScale;
          attr.setXYZ(i, x, y, 0);
          if (lIdx === 0) {
            (dots.geometry.getAttribute('position') as THREE.BufferAttribute).setXYZ(i, x, y, 0);
          }
        }
        attr.needsUpdate = true;
      });
      (dots.geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    }

    function tick(now: number) {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const s = stateRef.current;

      // Sync active group visibility & target framing
      if (s.activeTab !== lastTab) {
        lastTab = s.activeTab;
        camTransitionActive = true;
        if (s.activeTab === 'turbine') {
          targetCamPos.set(4.6, 2.75, 5.1);
          targetOrbit.set(0, 1.0, 0);
        } else if (s.activeTab === 'pcb') {
          targetCamPos.set(0.3, 4.1, 4.15);
          targetOrbit.set(0, 0.35, 0);
        } else if (s.activeTab === 'cctv') {
          targetCamPos.set(0, 4.6, 4.8);
          targetOrbit.set(0, 0.65, 0);
        } else {
          targetCamPos.set(0.9, 2.1, 5.4);
          targetOrbit.set(0, 1.15, 0);
        }
      }

      turbineGroup.visible = s.activeTab === 'turbine';
      pcbGroup.visible = s.activeTab === 'pcb';
      cctvGroup.visible = s.activeTab === 'cctv';
      scopeGroup.visible = s.activeTab === 'scope';

      // Smooth sky / fog theme transitions
      const desiredBg = s.activeTab === 'cctv' && s.irMode ? _colorBgIr : s.isDark ? _colorBgDark : _colorBgLight;
      (scene.background as THREE.Color).lerp(desiredBg, 1 - Math.exp(-8 * dt));
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.copy(scene.background as THREE.Color);
      }

      // Smooth camera transition when switching tab
      if (camTransitionActive) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamPos.x, 6, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamPos.y, 6, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamPos.z, 6, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, targetOrbit.x, 6, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, targetOrbit.y, 6, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, targetOrbit.z, 6, dt);
        if (camera.position.distanceTo(targetCamPos) < 0.03) {
          camTransitionActive = false;
        }
      }

      // Update active module animation
      if (s.activeTab === 'turbine') {
        const targetVel = s.turbineRunning ? 1.5 + (s.turbineSpeed / 100) * 14 : 0;
        currentRotorVel = THREE.MathUtils.damp(currentRotorVel, targetVel, 4, dt);
        rotorAssembly.rotation.x += currentRotorVel * dt;

        flowPhase += (currentRotorVel / 10) * 0.48 * dt;
        particleMat.opacity = THREE.MathUtils.damp(particleMat.opacity, s.turbineRunning ? 0.8 : 0.08, 6, dt);
        for (let i = 0; i < particleCount; i++) {
          const pd = particleData[i];
          const progress = (pd.offset + flowPhase) % 1;
          const x = -2.4 + progress * 4.8;
          const swirl = pd.angle + progress * (s.turbineRunning ? 5.2 : 0.5);
          _tempVec.set(x, 1.25 + Math.cos(swirl) * pd.radius, Math.sin(swirl) * pd.radius);
          _tempMatrix.compose(_tempVec, _tempQuat.identity(), _tempScale.set(1, 1, 1));
          airflowMesh.setMatrixAt(i, _tempMatrix);
        }
        airflowMesh.instanceMatrix.needsUpdate = true;
      } else if (s.activeTab === 'pcb') {
        // Move brass probe smoothly above selected stage
        const targetX = pcbStageAnchors[s.pcbStage] ?? pcbStageAnchors[2];
        probeGroup.position.x = THREE.MathUtils.damp(probeGroup.position.x, targetX, 8, dt);
        probeGroup.position.y = 1.15 + Math.sin(now * 0.004) * 0.06;

        const isSelectedFault = s.pcbFaultStage === s.pcbStage;
        probeBodyMat.color.copy(isSelectedFault ? _colorRed : _colorTeal);
        probeBodyMat.emissive.copy(isSelectedFault ? _colorRed : _colorTeal);

        pcbStageMaterials.forEach((mat, i) => {
          const isFault = s.pcbFaultStage === i;
          const isActive = s.pcbStage === i;
          if (isFault) {
            mat.emissive.copy(_colorRed);
            mat.emissiveIntensity = 0.55 + Math.sin(now * 0.01) * 0.25;
          } else if (isActive) {
            mat.emissive.copy(_colorTeal);
            mat.emissiveIntensity = 0.35;
          } else {
            mat.emissive.setHex(0x000000);
            mat.emissiveIntensity = 0;
          }
        });

        const hasFault = s.pcbFaultStage !== null;
        ledMat.color.copy(hasFault ? _colorRed : _colorTeal);
        ledMat.emissive.copy(hasFault ? _colorRed : _colorTeal);
      } else if (s.activeTab === 'cctv') {
        rackLedMat.color.copy(s.irMode ? _colorGreen : _colorBlue);
        rackLedMat.emissive.copy(s.irMode ? _colorGreen : _colorBlue);

        camCoords.forEach((_, idx) => {
          const isSelected = idx === s.activeCamera;
          const isOffline = s.offlineCameras.includes(idx);
          const coneMat = camConeMats[idx];
          const cableMat = camCableMats[idx];
          const headMat = camHeadMats[idx];

          if (isOffline) {
            coneMat.opacity = THREE.MathUtils.damp(coneMat.opacity, 0, 8, dt);
            cableMat.color.copy(_colorRed);
            headMat.emissive.copy(_colorRed);
            headMat.emissiveIntensity = isSelected ? 0.4 : 0.15;
          } else {
            const activeCol = s.irMode ? _colorGreen : _colorBlue;
            coneMat.color.copy(activeCol);
            coneMat.opacity = THREE.MathUtils.damp(coneMat.opacity, isSelected ? (s.irMode ? 0.32 : 0.24) : 0.06, 8, dt);
            cableMat.color.copy(isSelected ? activeCol : _colorSteel);
            headMat.emissive.copy(isSelected ? activeCol : _colorAmber);
            headMat.emissiveIntensity = isSelected ? 0.35 : 0;
          }
        });
      } else {
        updateScopeLines(dt, s);
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(() => tick(performance.now()));
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();
      pcbTex.dispose();
      floorTex.dispose();
      envTex.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="h-full w-full cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D engineering scene"
    />
  );
}
