import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Play,
  Pause,
  RotateCcw,
  Thermometer,
  Droplets,
  Camera,
  FlaskConical,
  Info,
} from 'lucide-react';
import type { LabConfig } from '../types/curriculum';
import { getReadableOnColor, type LabBgMode } from '../types/theme';

export interface LabVisualSettings {
  bgMode: LabBgMode;
  lightIntensity: number;
  glow: number;
  glassOpacity: number;
  solutionColor: string | null;
  precipitateColor: string | null;
  primaryColor: string;
}

interface ChemistryLab3DProps {
  lab: LabConfig;
  lessonTitle: string;
  grade: number;
  visualSettings: LabVisualSettings;
}

const _vec3 = new THREE.Vector3();
const _targetGoal = new THREE.Vector3(0, 1.45, 0);
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _color = new THREE.Color();
const _colorB = new THREE.Color();

function createGraduationTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = 'bold 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';

  for (let i = 1; i <= 5; i++) {
    const y = 460 - i * 74;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(105, y);
    ctx.stroke();
    ctx.fillText(`${i * 50} mL`, 116, y + 6);

    if (i < 5) {
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(40, y - 37);
      ctx.lineTo(76, y - 37);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 122);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.36)');
  grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.14)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

function createLabBenchMaterial(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildGlassBeaker(radius: number, height: number, gradTex: THREE.CanvasTexture, isSoftwareGl: boolean) {
  const group = new THREE.Group();

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xeff6ff,
    transparent: true,
    opacity: isSoftwareGl ? 0.3 : 0.24,
    roughness: 0.08,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // Outer wall
  const wallGeo = new THREE.CylinderGeometry(radius, radius * 0.96, height, 40, 1, true);
  const wall = new THREE.Mesh(wallGeo, glassMat);
  wall.position.y = height / 2;
  wall.renderOrder = 3;
  group.add(wall);

  // Bottom glass base
  const baseGeo = new THREE.CylinderGeometry(radius * 0.96, radius * 0.94, 0.09, 40);
  const base = new THREE.Mesh(baseGeo, new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    transparent: true,
    opacity: 0.48,
    roughness: 0.1,
    metalness: 0.05,
  }));
  base.position.y = 0.045;
  group.add(base);

  // Flared top rim
  const rimGeo = new THREE.TorusGeometry(radius, 0.045, 16, 48);
  const rim = new THREE.Mesh(rimGeo, new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.12,
    metalness: 0.15,
    transparent: true,
    opacity: 0.72,
  }));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = height;
  rim.renderOrder = 4;
  group.add(rim);

  // Measurement scale decal cylinder
  const decalGeo = new THREE.CylinderGeometry(radius + 0.008, radius * 0.96 + 0.008, height * 0.85, 32, 1, true, -0.6, 1.2);
  const decalMat = new THREE.MeshBasicMaterial({
    map: gradTex,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const decal = new THREE.Mesh(decalGeo, decalMat);
  decal.position.y = height * 0.46;
  decal.renderOrder = 5;
  group.add(decal);

  return group;
}

function buildThermometer(): { group: THREE.Group; mercuryMesh: THREE.Mesh } {
  const group = new THREE.Group();
  const tubeMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    transparent: true,
    opacity: 0.45,
    roughness: 0.08,
    depthWrite: false,
  });
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.8, 16), tubeMat);
  tube.position.y = 1.45;
  tube.renderOrder = 4;
  group.add(tube);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 20, 20),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.2, metalness: 0.2, emissive: 0x7f1d1d, emissiveIntensity: 0.3 })
  );
  bulb.position.y = 0.08;
  group.add(bulb);

  const mercuryGeo = new THREE.CylinderGeometry(0.032, 0.032, 1, 14);
  mercuryGeo.translate(0, 0.5, 0);
  const mercuryMesh = new THREE.Mesh(
    mercuryGeo,
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.25, emissive: 0x991b1b, emissiveIntensity: 0.35 })
  );
  mercuryMesh.position.y = 0.12;
  mercuryMesh.scale.y = 0.8;
  group.add(mercuryMesh);

  // Metal top cap
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.12, 16),
    new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.85, roughness: 0.28 })
  );
  cap.position.y = 2.86;
  group.add(cap);

  return { group, mercuryMesh };
}

function buildRetortStand(): THREE.Group {
  const stand = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.5 });
  const rodMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.92 });
  const clampMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.38, metalness: 0.45 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 1.9), baseMat);
  base.position.set(0, 0.08, 0);
  base.receiveShadow = true;
  base.castShadow = true;
  stand.add(base);

  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 4.4, 20), rodMat);
  rod.position.set(-0.95, 2.28, -0.35);
  rod.castShadow = true;
  stand.add(rod);

  const boss = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), clampMat);
  boss.position.set(-0.95, 3.05, -0.35);
  stand.add(boss);

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.05, 16), rodMat);
  arm.rotation.z = Math.PI / 2;
  arm.position.set(-0.42, 3.05, -0.35);
  stand.add(arm);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.045, 12, 36), rodMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0.08, 3.05, 0);
  stand.add(ring);

  return stand;
}

export const ChemistryLab3D: React.FC<ChemistryLab3DProps> = ({
  lab,
  lessonTitle,
  grade,
  visualSettings,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [temp, setTemp] = useState(lab.defaultTemp);
  const [conc, setConc] = useState(lab.defaultConc);
  const [dockOpen, setDockOpen] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [progress, setProgress] = useState(0);

  // Refs synced to animation loop so WebGL never tears down on UI updates
  const simRef = useRef({
    isPlaying: false,
    temp: lab.defaultTemp,
    conc: lab.defaultConc,
    progress: 0,
    resetCamera: false,
    cameraPreset: 'iso' as 'iso' | 'front' | 'top',
  });

  const visualRef = useRef<LabVisualSettings>(visualSettings);
  useEffect(() => {
    visualRef.current = visualSettings;
  }, [visualSettings]);

  useEffect(() => {
    setTemp(lab.defaultTemp);
    setConc(lab.defaultConc);
    setIsPlaying(false);
    setProgress(0);
    simRef.current = {
      isPlaying: false,
      temp: lab.defaultTemp,
      conc: lab.defaultConc,
      progress: 0,
      resetCamera: false,
      cameraPreset: 'iso',
    };
  }, [lab]);

  useEffect(() => {
    simRef.current.isPlaying = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    simRef.current.temp = temp;
  }, [temp]);

  useEffect(() => {
    simRef.current.conc = conc;
  }, [conc]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 460;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xedf4fb);
    scene.fog = new THREE.Fog(0xedf4fb, 11, 28);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(4.8, 3.6, 5.8);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Studio RoomEnvironment reflection map
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // 3-point warm/cool studio lighting rig
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x94a3b8, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.55);
    keyLight.position.set(5, 8, 6);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -5;
      keyLight.shadow.camera.right = 5;
      keyLight.shadow.camera.top = 5;
      keyLight.shadow.camera.bottom = -5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.75);
    rimLight.position.set(-5, 4, -5);
    scene.add(rimLight);

    // Lab Bench surface + contact shadow grounding
    const benchTex = createLabBenchMaterial();
    benchTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const benchMat = new THREE.MeshStandardMaterial({
      map: benchTex,
      roughness: 0.72,
      metalness: 0.05,
    });
    const bench = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.8, 0.25, 64), benchMat);
    bench.position.y = -0.125;
    bench.receiveShadow = true;
    scene.add(bench);

    const shadowTex = createContactShadowTexture();
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 5.6),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.01;
    scene.add(contactShadow);

    const gradTex = createGraduationTexture();
    gradTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 2.6;
    controls.maxDistance = 12.5;
    controls.target.set(0, 1.45, 0);

    let cancelAutoCamera = false;
    controls.addEventListener('start', () => {
      cancelAutoCamera = true;
    });

    // Dynamic Scene Builder per lab.sceneType
    const hero = new THREE.Group();
    scene.add(hero);

    let animUpdater: (elapsed: number, dt: number) => void = () => {};
    const disposables: (THREE.BufferGeometry | THREE.Material | THREE.Texture)[] = [benchTex, shadowTex, gradTex, envTex];

    const startColor = new THREE.Color(lab.solutionColorHex);
    const endColor = new THREE.Color(lab.reactedColorHex);

    if (lab.sceneType === 'atom') {
      // Multi-shell Bohr Atom Model
      const nucleus = new THREE.Group();
      nucleus.position.y = 1.9;
      hero.add(nucleus);

      const protonCount = lab.atomProtons ?? 8;
      const pMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.25, metalness: 0.25, emissive: 0x7f1d1d, emissiveIntensity: 0.22 });
      const nMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.42, metalness: 0.35 });
      const nucleonGeo = new THREE.SphereGeometry(0.18, 18, 18);

      for (let i = 0; i < protonCount * 2; i++) {
        const mesh = new THREE.Mesh(nucleonGeo, i % 2 === 0 ? pMat : nMat);
        const phi = Math.acos(1 - (2 * (i + 0.5)) / (protonCount * 2));
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const r = 0.26 + (i % 3) * 0.06;
        mesh.position.set(r * Math.sin(phi) * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta), r * Math.cos(phi));
        nucleus.add(mesh);
      }

      // Pedestal base
      const ped = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95, 1.15, 0.16, 36),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.65 })
      );
      ped.position.y = 0.08;
      hero.add(ped);
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.08, 1.15, 16),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.9 })
      );
      stem.position.y = 0.68;
      hero.add(stem);

      const shells = [
        { radius: 1.25, count: Math.min(2, protonCount), tiltX: 0.25, tiltZ: 0.1, speed: 1.8 },
        { radius: 2.05, count: Math.max(0, Math.min(8, protonCount - 2)), tiltX: -0.35, tiltZ: 0.45, speed: 1.1 },
      ];
      if (protonCount > 10) {
        shells.push({ radius: 2.65, count: Math.max(1, protonCount - 10), tiltX: 0.75, tiltZ: -0.3, speed: 0.7 });
      }

      const ringMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3, metalness: 0.8 });
      const eMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.18, metalness: 0.2, emissive: 0x0369a1, emissiveIntensity: 0.85 });
      const eGeo = new THREE.SphereGeometry(0.11, 16, 16);
      const electronNodes: { mesh: THREE.Mesh; radius: number; angle: number; speed: number }[] = [];

      shells.forEach((sh) => {
        if (sh.count <= 0) return;
        const shGroup = new THREE.Group();
        shGroup.rotation.set(sh.tiltX, 0, sh.tiltZ);
        nucleus.add(shGroup);

        const torus = new THREE.Mesh(new THREE.TorusGeometry(sh.radius, 0.018, 12, 72), ringMat);
        torus.rotation.x = Math.PI / 2;
        shGroup.add(torus);

        for (let i = 0; i < sh.count; i++) {
          const e = new THREE.Mesh(eGeo, eMat);
          shGroup.add(e);
          electronNodes.push({
            mesh: e,
            radius: sh.radius,
            angle: (Math.PI * 2 * i) / sh.count,
            speed: sh.speed,
          });
        }
      });

      animUpdater = (_elapsed, dt) => {
        const energyFactor = simRef.current.isPlaying ? 0.6 + (simRef.current.temp / 100) * 2.2 : 0.35;
        nucleus.rotation.y += dt * 0.25 * energyFactor;
        for (const node of electronNodes) {
          node.angle += dt * node.speed * energyFactor;
          node.mesh.position.set(Math.cos(node.angle) * node.radius, 0, Math.sin(node.angle) * node.radius);
        }
      };
    } else if (lab.sceneType === 'periodic') {
      // 3D Periodic Landscape
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(5.8, 0.16, 3.0),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.45 })
      );
      plinth.position.y = 0.08;
      plinth.receiveShadow = true;
      hero.add(plinth);

      const cols = 8;
      const rows = 4;
      const boxGeo = new THREE.BoxGeometry(0.48, 1, 0.48);
      boxGeo.translate(0, 0.5, 0);
      const blocks: { mesh: THREE.Mesh; baseH: number; groupType: number; idx: number }[] = [];

      let idx = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          idx++;
          const groupType = c < 5 ? 0 : c < 7 ? 1 : 2; // 0: metal, 1: nonmetal, 2: noble gas
          const colHex = groupType === 0 ? 0x0284c7 : groupType === 1 ? 0xf59e0b : 0x7c3aed;
          const mat = new THREE.MeshStandardMaterial({
            color: colHex,
            roughness: groupType === 0 ? 0.25 : 0.48,
            metalness: groupType === 0 ? 0.72 : 0.15,
            emissive: colHex,
            emissiveIntensity: 0.05,
          });
          const mesh = new THREE.Mesh(boxGeo, mat);
          const baseH = 0.35 + (idx / 32) * 1.9;
          mesh.position.set((c - (cols - 1) / 2) * 0.64, 0.16, (r - (rows - 1) / 2) * 0.64);
          mesh.scale.y = baseH;
          mesh.castShadow = true;
          hero.add(mesh);
          blocks.push({ mesh, baseH, groupType, idx });
        }
      }

      animUpdater = (elapsed) => {
        const heightScale = 0.45 + (simRef.current.conc / 100) * 0.9;
        const glow = simRef.current.isPlaying ? 0.1 + (simRef.current.temp / 100) * 0.45 : 0.05;
        for (const b of blocks) {
          const wave = simRef.current.isPlaying ? Math.sin(elapsed * 2.5 + b.idx * 0.35) * 0.14 : 0;
          b.mesh.scale.y = Math.max(0.2, b.baseH * heightScale + wave);
          (b.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = glow;
        }
      };
    } else if (lab.sceneType === 'bond') {
      // Ionic Bond Na -> Cl electron transfer animation
      const naGroup = new THREE.Group();
      const clGroup = new THREE.Group();
      hero.add(naGroup);
      hero.add(clGroup);

      const naCore = new THREE.Mesh(
        new THREE.SphereGeometry(0.45, 24, 24),
        new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.26, metalness: 0.72 })
      );
      naGroup.add(naCore);

      const clCore = new THREE.Mesh(
        new THREE.SphereGeometry(0.54, 24, 24),
        new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.38, metalness: 0.28 })
      );
      clGroup.add(clCore);

      const ringMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35, metalness: 0.75 });
      const naRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.018, 12, 48), ringMat);
      const naRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.018, 12, 48), ringMat);
      naGroup.add(naRing1, naRing2);

      const clRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.018, 12, 48), ringMat);
      const clRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.018, 12, 48), ringMat);
      clGroup.add(clRing1, clRing2);

      const eGeo = new THREE.SphereGeometry(0.09, 16, 16);
      const eTransferMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0284c7, emissiveIntensity: 0.9, roughness: 0.15 });
      const transferE = new THREE.Mesh(eGeo, eTransferMat);
      hero.add(transferE);

      const base = new THREE.Mesh(
        new THREE.BoxGeometry(5.2, 0.16, 1.8),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.45 })
      );
      base.position.y = 0.08;
      hero.add(base);

      naGroup.position.set(-1.75, 1.85, 0);
      clGroup.position.set(1.75, 1.85, 0);

      animUpdater = (elapsed, dt) => {
        if (simRef.current.isPlaying) {
          simRef.current.progress = Math.min(1, simRef.current.progress + dt * 0.28);
        }
        const t = simRef.current.progress;
        const speed = 0.6 + (simRef.current.temp / 100) * 1.8;
        const sep = THREE.MathUtils.lerp(2.1, 1.02, t) * (0.85 + (simRef.current.conc / 100) * 0.3);
        naGroup.position.x = -sep;
        clGroup.position.x = sep;
        naGroup.rotation.y += dt * speed * 0.6;
        clGroup.rotation.y -= dt * speed * 0.5;

        // Transferring electron hops along arc from Na shell to Cl shell
        const x = THREE.MathUtils.lerp(-sep + 1.15, sep - 0.95, t);
        const y = 1.85 + Math.sin(t * Math.PI) * 0.95 + Math.sin(elapsed * 4) * 0.05;
        const z = Math.sin(t * Math.PI * 2) * 0.28;
        transferE.position.set(x, y, z);
      };
    } else if (lab.sceneType === 'states') {
      // Containment vessel with phase-transitioning particles (Solid -> Liquid -> Gas)
      const beaker = buildGlassBeaker(1.55, 2.7, gradTex, isSoftwareGl);
      hero.add(beaker);

      const burner = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 0.78, 0.22, 32),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.7 })
      );
      burner.position.y = -0.02;
      hero.add(burner);

      const count = 48;
      const pGeo = new THREE.SphereGeometry(0.145, 16, 16);
      const pMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.22, metalness: 0.15 });
      const inst = new THREE.InstancedMesh(pGeo, pMat, count);
      inst.frustumCulled = false;
      hero.add(inst);

      const basePos: THREE.Vector3[] = [];
      const curPos: THREE.Vector3[] = [];
      const vel: THREE.Vector3[] = [];
      let idx = 0;
      for (let iy = 0; iy < 3; iy++) {
        for (let ix = -1.5; ix <= 1.5; ix += 1) {
          for (let iz = -1.5; iz <= 1.5; iz += 1) {
            if (idx >= count) break;
            const p = new THREE.Vector3(ix * 0.36, 0.28 + iy * 0.36, iz * 0.36);
            basePos.push(p.clone());
            curPos.push(p.clone());
            vel.push(new THREE.Vector3((Math.random() - 0.5) * 2.2, (Math.random() - 0.5) * 2.2, (Math.random() - 0.5) * 2.2));
            idx++;
          }
        }
      }

      const therm = buildThermometer();
      therm.group.position.set(1.95, 0.05, 0);
      hero.add(therm.group);

      animUpdater = (elapsed, dt) => {
        const T = simRef.current.temp; // -20 to 120
        const phase = THREE.MathUtils.clamp((T + 10) / 115, 0, 1); // 0 solid, 0.5 liquid, 1 gas
        therm.mercuryMesh.scale.y = 0.25 + phase * 2.15;

        _color.set(0x1d4ed8).lerp(_colorB.set(0xbae6fd), phase);
        pMat.color.copy(_color);

        const activeScale = 0.72 + (simRef.current.conc / 100) * 0.35;
        for (let i = 0; i < count; i++) {
          if (phase < 0.25) {
            // Solid lattice vibration
            const amp = 0.02 + phase * 0.1;
            curPos[i].set(
              basePos[i].x + Math.sin(elapsed * 8 + i) * amp,
              basePos[i].y + Math.cos(elapsed * 7 + i * 1.3) * amp,
              basePos[i].z + Math.sin(elapsed * 9 + i * 0.7) * amp
            );
          } else {
            // Liquid or Gas free motion
            const speed = phase < 0.7 ? 0.8 + phase * 1.4 : 2.2 + phase * 2.5;
            curPos[i].addScaledVector(vel[i], dt * speed * (simRef.current.isPlaying ? 1.2 : 0.45));
            const maxY = phase < 0.7 ? 1.35 : 2.48;
            const maxR = 1.22;
            const distXZ = Math.hypot(curPos[i].x, curPos[i].z);
            if (distXZ > maxR) {
              const nx = curPos[i].x / distXZ;
              const nz = curPos[i].z / distXZ;
              curPos[i].x = nx * maxR;
              curPos[i].z = nz * maxR;
              vel[i].x = -vel[i].x;
              vel[i].z = -vel[i].z;
            }
            if (curPos[i].y < 0.24) {
              curPos[i].y = 0.24;
              vel[i].y = Math.abs(vel[i].y);
            }
            if (curPos[i].y > maxY) {
              curPos[i].y = maxY;
              vel[i].y = -Math.abs(vel[i].y);
            }
          }
          _scale.setScalar(activeScale);
          _mat4.compose(curPos[i], _quat, _scale);
          inst.setMatrixAt(i, _mat4);
        }
        inst.instanceMatrix.needsUpdate = true;
      };
    } else if (lab.sceneType === 'mixture') {
      // Filtration stand with funnel, filter paper, conical flask, and falling filtrate drops
      const stand = buildRetortStand();
      hero.add(stand);

      const funnel = new THREE.Mesh(
        new THREE.ConeGeometry(0.68, 0.95, 32, 1, true),
        new THREE.MeshPhysicalMaterial({ color: 0xeff6ff, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })
      );
      funnel.rotation.x = Math.PI;
      funnel.position.set(0.08, 3.0, 0);
      funnel.renderOrder = 3;
      hero.add(funnel);

      const paper = new THREE.Mesh(
        new THREE.ConeGeometry(0.6, 0.8, 32, 1, true),
        new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.92, side: THREE.DoubleSide })
      );
      paper.rotation.x = Math.PI;
      paper.position.set(0.08, 3.02, 0);
      hero.add(paper);

      // Residue grains in funnel
      const residue = new THREE.InstancedMesh(
        new THREE.DodecahedronGeometry(0.06, 0),
        new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.9 }),
        24
      );
      residue.frustumCulled = false;
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const r = 0.08 + (i % 4) * 0.09;
        _vec3.set(0.08 + Math.cos(a) * r, 2.86 + (i % 3) * 0.09, Math.sin(a) * r);
        _scale.setScalar(0.8 + (i % 3) * 0.25);
        _mat4.compose(_vec3, _quat, _scale);
        residue.setMatrixAt(i, _mat4);
      }
      hero.add(residue);

      const beaker = buildGlassBeaker(0.88, 1.55, gradTex, isSoftwareGl);
      beaker.position.set(0.08, 0.16, 0);
      hero.add(beaker);

      const liquidGeo = new THREE.CylinderGeometry(0.82, 0.8, 1, 32);
      liquidGeo.translate(0, 0.5, 0);
      const liquidMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65, roughness: 0.12 });
      const liquid = new THREE.Mesh(liquidGeo, liquidMat);
      liquid.position.set(0.08, 0.24, 0);
      liquid.scale.y = 0.25;
      hero.add(liquid);

      const drops: THREE.Mesh[] = [];
      const dropGeo = new THREE.SphereGeometry(0.055, 12, 12);
      for (let i = 0; i < 6; i++) {
        const d = new THREE.Mesh(dropGeo, liquidMat);
        d.position.set(0.08, 2.45 - i * 0.32, 0);
        hero.add(d);
        drops.push(d);
      }

      animUpdater = (_elapsed, dt) => {
        const rate = simRef.current.isPlaying ? 0.8 + (simRef.current.temp / 100) * 1.8 : 0.2;
        if (simRef.current.isPlaying) {
          simRef.current.progress = Math.min(1, simRef.current.progress + dt * 0.14 * rate);
        }
        liquid.scale.y = 0.25 + simRef.current.progress * 0.82;
        drops.forEach((d) => {
          d.position.y -= dt * 1.45 * rate;
          if (d.position.y < 0.35 + liquid.scale.y) d.position.y = 2.48;
        });
      };
    } else if (lab.sceneType === 'titration_ph') {
      // Burette on retort stand dripping NaOH into Erlenmeyer/Beaker with swirling pH indicator
      const stand = buildRetortStand();
      hero.add(stand);

      const burette = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 2.1, 24),
        new THREE.MeshPhysicalMaterial({ color: 0xeff6ff, transparent: true, opacity: 0.38, roughness: 0.08, depthWrite: false })
      );
      burette.position.set(0.08, 3.0, 0);
      burette.renderOrder = 3;
      hero.add(burette);

      const bLiq = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 1.5, 20),
        new THREE.MeshStandardMaterial({ color: 0xec4899, transparent: true, opacity: 0.55, roughness: 0.15 })
      );
      bLiq.position.set(0.08, 2.85, 0);
      hero.add(bLiq);

      const stopcock = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.08, 0.08),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.4 })
      );
      stopcock.position.set(0.08, 2.02, 0);
      hero.add(stopcock);

      const beaker = buildGlassBeaker(0.95, 1.65, gradTex, isSoftwareGl);
      beaker.position.set(0.08, 0.16, 0);
      hero.add(beaker);

      const solMat = new THREE.MeshPhysicalMaterial({
        color: startColor.clone(),
        transparent: true,
        opacity: 0.72,
        roughness: 0.12,
        emissive: startColor.clone(),
        emissiveIntensity: 0.12,
      });
      const sol = new THREE.Mesh(new THREE.CylinderGeometry(0.89, 0.87, 0.95, 36), solMat);
      sol.position.set(0.08, 0.7, 0);
      hero.add(sol);

      const stirBar = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.045, 0.4, 8, 16),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 })
      );
      stirBar.rotation.z = Math.PI / 2;
      stirBar.position.set(0.08, 0.28, 0);
      hero.add(stirBar);

      const drop = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.1 })
      );
      drop.position.set(0.08, 1.85, 0);
      hero.add(drop);

      animUpdater = (_elapsed, dt) => {
        const rate = simRef.current.isPlaying ? 0.6 + (simRef.current.temp / 100) * 1.9 : 0;
        if (simRef.current.isPlaying) {
          simRef.current.progress = Math.min(1, simRef.current.progress + dt * 0.16 * rate);
          stirBar.rotation.y += dt * 7;
          drop.position.y -= dt * 2.2 * rate;
          if (drop.position.y < 1.1) drop.position.y = 1.92;
        }
        const p = simRef.current.progress;
        // Acid red (or custom override) -> Neutral green -> Base magenta
        const baseStart = visualRef.current.solutionColor
          ? _color.set(visualRef.current.solutionColor)
          : _color.set(0xef4444);
        if (p < 0.5) {
          baseStart.lerp(_colorB.set(0x22c55e), p * 2);
        } else {
          _color.set(0x22c55e).lerp(_colorB.set(0xec4899), (p - 0.5) * 2);
        }
        solMat.color.copy(_color);
        solMat.emissive.copy(_color);
        solMat.emissiveIntensity = 0.08 + visualRef.current.glow * 0.48;
      };
    } else if (lab.sceneType === 'organic_chain' || lab.sceneType === 'polymer') {
      // 3D Ball-and-Stick Organic Molecule / Polymer Chain
      const molGroup = new THREE.Group();
      molGroup.position.y = 1.85;
      hero.add(molGroup);

      const cMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25, metalness: 0.45 });
      const hMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.15 });
      const bondMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.32, metalness: 0.85 });

      const addBond = (a: THREE.Vector3, b: THREE.Vector3, isDouble = false) => {
        const dir = new THREE.Vector3().subVectors(b, a);
        const len = dir.length();
        const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
        const offsets = isDouble ? [-0.075, 0.075] : [0];
        offsets.forEach((off) => {
          const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, len, 14), bondMat);
          cyl.position.copy(mid);
          cyl.position.y += off;
          cyl.quaternion.copy(q);
          molGroup.add(cyl);
        });
      };

      if (lab.sceneType === 'polymer') {
        const units = 8;
        const cPts: THREE.Vector3[] = [];
        for (let i = 0; i < units; i++) {
          const x = (i - (units - 1) / 2) * 0.72;
          const y = i % 2 === 0 ? 0.24 : -0.24;
          const pt = new THREE.Vector3(x, y, 0);
          cPts.push(pt);
          const cAtom = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 24), cMat);
          cAtom.position.copy(pt);
          cAtom.castShadow = true;
          molGroup.add(cAtom);

          // 2 Hydrogen atoms per carbon
          const hSign = i % 2 === 0 ? 1 : -1;
          for (const zOff of [-0.42, 0.42]) {
            const hPt = new THREE.Vector3(x, y + hSign * 0.42, zOff);
            const hAtom = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 18), hMat);
            hAtom.position.copy(hPt);
            molGroup.add(hAtom);
            addBond(pt, hPt);
          }

          if (i > 0) addBond(cPts[i - 1], pt);
        }
      } else {
        // Ethylene C2H4 planar double bond
        const c1 = new THREE.Vector3(-0.75, 0, 0);
        const c2 = new THREE.Vector3(0.75, 0, 0);
        const m1 = new THREE.Mesh(new THREE.SphereGeometry(0.36, 28, 28), cMat);
        const m2 = new THREE.Mesh(new THREE.SphereGeometry(0.36, 28, 28), cMat);
        m1.position.copy(c1);
        m2.position.copy(c2);
        molGroup.add(m1, m2);
        addBond(c1, c2, true);

        const hCoords = [
          new THREE.Vector3(-1.48, 0.72, 0),
          new THREE.Vector3(-1.48, -0.72, 0),
          new THREE.Vector3(1.48, 0.72, 0),
          new THREE.Vector3(1.48, -0.72, 0),
        ];
        hCoords.forEach((hp, i) => {
          const hm = new THREE.Mesh(new THREE.SphereGeometry(0.22, 22, 22), hMat);
          hm.position.copy(hp);
          molGroup.add(hm);
          addBond(i < 2 ? c1 : c2, hp);
        });
      }

      const plinth = new THREE.Mesh(
        new THREE.CylinderGeometry(2.1, 2.25, 0.14, 48),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45, metalness: 0.15 })
      );
      plinth.position.y = 0.07;
      hero.add(plinth);

      animUpdater = (elapsed, dt) => {
        const speed = simRef.current.isPlaying ? 0.45 + (simRef.current.temp / 100) * 1.4 : 0.25;
        molGroup.rotation.y += dt * speed;
        molGroup.position.y = 1.85 + Math.sin(elapsed * 2) * 0.06;
        const s = 0.85 + (simRef.current.conc / 100) * 0.28;
        molGroup.scale.setScalar(s);
      };
    } else {
      // Beaker Chemical Reaction Scenes: metal_acid, reaction_gas, precipitate, exothermic, combustion
      const beaker = buildGlassBeaker(1.42, 2.45, gradTex, isSoftwareGl);
      hero.add(beaker);

      const therm = buildThermometer();
      therm.group.position.set(1.82, 0.04, 0);
      hero.add(therm.group);

      const solMat = new THREE.MeshPhysicalMaterial({
        color: startColor.clone(),
        transparent: true,
        opacity: 0.68,
        roughness: 0.12,
        emissive: startColor.clone(),
        emissiveIntensity: lab.sceneType === 'combustion' ? 0.35 : 0.08,
      });
      const sol = new THREE.Mesh(new THREE.CylinderGeometry(1.34, 1.31, 1.48, 40), solMat);
      sol.position.y = 0.82;
      hero.add(sol);

      // Solid metal strips or CaO chunks or combustion charcoal on bottom
      if (lab.sceneType === 'metal_acid' || lab.sceneType === 'exothermic' || lab.sceneType === 'combustion') {
        const chunkMat = new THREE.MeshStandardMaterial({
          color: lab.sceneType === 'combustion' ? 0x1c1917 : lab.sceneType === 'exothermic' ? 0xf8fafc : 0x94a3b8,
          roughness: lab.sceneType === 'metal_acid' ? 0.22 : 0.82,
          metalness: lab.sceneType === 'metal_acid' ? 0.88 : 0.1,
        });
        for (let i = 0; i < 6; i++) {
          const ch = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.24), chunkMat);
          const a = (i / 6) * Math.PI * 2;
          ch.position.set(Math.cos(a) * 0.55, 0.18 + (i % 2) * 0.06, Math.sin(a) * 0.55);
          ch.rotation.set(0.2 * i, a, 0.15);
          hero.add(ch);
        }
      }

      // Flame core for combustion
      let flameGroup: THREE.Group | null = null;
      if (lab.sceneType === 'combustion') {
        sol.visible = false;
        flameGroup = new THREE.Group();
        flameGroup.position.y = 0.35;
        const outer = new THREE.Mesh(
          new THREE.ConeGeometry(0.55, 1.65, 24),
          new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.78 })
        );
        outer.position.y = 0.82;
        const inner = new THREE.Mesh(
          new THREE.ConeGeometry(0.28, 1.05, 20),
          new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92 })
        );
        inner.position.y = 0.54;
        flameGroup.add(outer, inner);
        hero.add(flameGroup);
      }

      // Instanced bubbles / steam / precipitate crystals
      const particleCount = 65;
      const pColor = lab.sceneType === 'precipitate' ? (lab.precipitateColorHex ?? '#1d4ed8') : '#ffffff';
      const pGeo =
        lab.sceneType === 'precipitate'
          ? new THREE.OctahedronGeometry(0.085, 0)
          : new THREE.SphereGeometry(0.068, 10, 10);
      const pMat = new THREE.MeshStandardMaterial({
        color: pColor,
        transparent: true,
        opacity: lab.sceneType === 'precipitate' ? 0.95 : 0.72,
        roughness: lab.sceneType === 'precipitate' ? 0.6 : 0.08,
      });
      const particles = new THREE.InstancedMesh(pGeo, pMat, particleCount);
      particles.frustumCulled = false;
      hero.add(particles);

      const pPositions = Array.from({ length: particleCount }, (_, i) => {
        const a = (i * 1.9) % (Math.PI * 2);
        const r = Math.sqrt((i + 1) / particleCount) * 1.05;
        return new THREE.Vector3(
          Math.cos(a) * r,
          lab.sceneType === 'precipitate' ? 1.5 - Math.random() * 1.2 : 0.25 + Math.random() * 1.4,
          Math.sin(a) * r
        );
      });

      animUpdater = (elapsed, dt) => {
        const active = simRef.current.isPlaying;
        const intensity = (simRef.current.conc / 100) * (0.5 + simRef.current.temp / 100);
        if (active) {
          simRef.current.progress = Math.min(1, simRef.current.progress + dt * 0.14 * intensity);
        }

        const overrideSol = visualRef.current.solutionColor;
        if (overrideSol) {
          _color.set(overrideSol).lerp(endColor, simRef.current.progress * 0.5);
        } else {
          _color.copy(startColor).lerp(endColor, simRef.current.progress);
        }
        solMat.color.copy(_color);
        solMat.emissive.copy(_color);
        solMat.emissiveIntensity = (lab.sceneType === 'combustion' ? 0.35 : 0.08) + visualRef.current.glow * 0.45;
        if (lab.sceneType === 'precipitate' && visualRef.current.precipitateColor) {
          pMat.color.set(visualRef.current.precipitateColor);
        }

        // Mercury rises for exothermic reactions
        const tempBoost = lab.isExothermic ? simRef.current.progress * 1.2 : 0;
        therm.mercuryMesh.scale.y = Math.min(2.55, 0.35 + (simRef.current.temp / 100) * 1.05 + tempBoost);

        if (flameGroup) {
          const s = active ? 0.55 + intensity * 0.95 + Math.sin(elapsed * 16) * 0.08 : 0.35;
          flameGroup.scale.set(s, s * (1 + Math.cos(elapsed * 12) * 0.08), s);
        }

        for (let i = 0; i < particleCount; i++) {
          const p = pPositions[i];
          if (lab.sceneType === 'precipitate') {
            if (active && p.y > 0.16 + (i % 4) * 0.055) {
              p.y -= dt * (0.28 + intensity * 0.45);
            }
          } else {
            const speed = active ? 0.8 + intensity * 1.9 : 0.16;
            p.y += dt * speed;
            p.x += Math.sin(elapsed * 3 + i) * dt * 0.12;
            const limitY = lab.sceneType === 'exothermic' || lab.sceneType === 'combustion' ? 3.2 : 1.56;
            if (p.y > limitY) p.y = 0.22 + (i % 3) * 0.06;
          }
          const s = active ? 0.75 + (i % 4) * 0.2 : 0.45;
          _scale.setScalar(s);
          _mat4.compose(p, _quat, _scale);
          particles.setMatrixAt(i, _mat4);
        }
        particles.instanceMatrix.needsUpdate = true;
      };
    }

    // ResizeObserver for crisp responsive sizing
    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    ro.observe(container);

    // Software WebGL safe pacing loop
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();
    let uiThrottle = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (simRef.current.resetCamera && !cancelAutoCamera) {
        const preset = simRef.current.cameraPreset;
        const goal =
          preset === 'top'
            ? _vec3.set(0.01, 7.6, 1.4)
            : preset === 'front'
              ? _vec3.set(0, 2.2, 6.8)
              : _vec3.set(4.8, 3.6, 5.8);
        camera.position.lerp(goal, 0.08);
        controls.target.lerp(_targetGoal, 0.08);
        if (camera.position.distanceTo(goal) < 0.08) simRef.current.resetCamera = false;
      } else {
        cancelAutoCamera = false;
      }

      // Live Visual Studio background, fog, lights, glass transparency & glow sync
      const vs = visualRef.current;
      const targetBgHex = vs.bgMode === 'dark' ? 0x0b1120 : vs.bgMode === 'gradient' ? 0xdbeafe : 0xedf4fb;
      const targetFogHex = targetBgHex;
      if ((scene.background as THREE.Color)?.isColor) {
        (scene.background as THREE.Color).setHex(targetBgHex);
      }
      if (scene.fog) {
        (scene.fog as THREE.Fog).color.setHex(targetFogHex);
      }
      hemi.intensity = (vs.bgMode === 'dark' ? 0.48 : 0.85) * vs.lightIntensity;
      keyLight.intensity = 1.45 * vs.lightIntensity;
      rimLight.intensity = (vs.bgMode === 'dark' ? 1.15 : 0.72) * vs.lightIntensity;
      renderer.toneMappingExposure = 0.85 + vs.lightIntensity * 0.22;

      benchMat.color.setHex(vs.bgMode === 'dark' ? 0x334155 : 0xffffff);
      hero.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mat = (obj as THREE.Mesh).material;
          if (mat instanceof THREE.MeshPhysicalMaterial && mat.depthWrite === false && mat.transparent) {
            mat.opacity = vs.glassOpacity;
          } else if (mat instanceof THREE.MeshStandardMaterial && mat.emissiveIntensity > 0.15) {
            mat.emissiveIntensity = Math.min(2.0, 0.22 + vs.glow * 0.85);
          }
        }
      });

      controls.update();
      animUpdater(elapsed, dt);
      renderer.render(scene, camera);

      uiThrottle += dt;
      if (uiThrottle > 0.2 && simRef.current.isPlaying) {
        uiThrottle = 0;
        setProgress(Math.round(simRef.current.progress * 100));
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
          else m.material.dispose();
        }
      });
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [lab]);

  const handleReset = () => {
    setIsPlaying(false);
    setTemp(lab.defaultTemp);
    setConc(lab.defaultConc);
    setProgress(0);
    simRef.current.isPlaying = false;
    simRef.current.temp = lab.defaultTemp;
    simRef.current.conc = lab.defaultConc;
    simRef.current.progress = 0;
    simRef.current.cameraPreset = 'iso';
    simRef.current.resetCamera = true;
  };

  const setCameraPreset = (preset: 'iso' | 'front' | 'top') => {
    simRef.current.cameraPreset = preset;
    simRef.current.resetCamera = true;
  };

  return (
    <div className="space-y-5">
      {/* Main 3D Viewport Card */}
      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-sky-50/70">
        {/* Compact Top-Left Lab Label (solid surface, no backdrop-blur over WebGL) */}
        <div className="pointer-events-none absolute top-3 left-3 z-10 rounded-lg border border-slate-200/90 bg-white/95 px-3.5 py-2 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-sky-700">
            <FlaskConical className="h-3.5 w-3.5" />
            <span>Phòng thí nghiệm ảo 3D</span>
            <span aria-hidden="true">·</span>
            <span>Lớp {grade}</span>
          </div>
          <h2 className="mt-0.5 text-sm font-semibold text-slate-900">{lab.title}</h2>
        </div>

        {/* Camera Angle Controls Top-Right (solid surface) */}
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1 rounded-lg border border-slate-200/90 bg-white/95 p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setCameraPreset('iso')}
            className="whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-sky-50 hover:text-sky-700"
            title="Góc nhìn nghiêng 3D"
          >
            <Camera className="mr-1 inline h-3 w-3" />
            3D
          </button>
          <button
            type="button"
            onClick={() => setCameraPreset('front')}
            className="whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-sky-50 hover:text-sky-700"
          >
            Chính diện
          </button>
          <button
            type="button"
            onClick={() => setCameraPreset('top')}
            className="whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-sky-50 hover:text-sky-700"
          >
            Trên xuống
          </button>
        </div>

        {/* Isolated WebGL Mount Container */}
        <div
          ref={mountRef}
          className="h-[440px] w-full cursor-grab active:cursor-grabbing md:h-[510px]"
          aria-label={`Mô phỏng 3D ${lab.title}`}
        />

        {contextLost && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-100 p-6 text-center">
            <FlaskConical className="mb-2 h-10 w-10 text-sky-700" />
            <p className="text-sm font-semibold text-slate-800">
              WebGL tạm thời mất ngữ cảnh đồ họa. Vui lòng nhấn đặt lại để khôi phục mô hình 3D.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-3 rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white"
            >
              Khôi phục mô phỏng
            </button>
          </div>
        )}

        {/* Collapsible Unified Bottom Control Dock (zero viewport flank occlusion) */}
        <div className="absolute bottom-3 left-1/2 z-10 w-[min(900px,95%)] -translate-x-1/2">
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setDockOpen((v) => !v)}
              className="flex items-center gap-1.5 rounded-t-lg border border-b-0 border-slate-200 bg-white/95 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
              <span>{dockOpen ? 'Ẩn bảng điều khiển' : 'Hiện bảng điều khiển'}</span>
            </button>
          </div>

          {dockOpen && (
            <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white/95 px-4 py-3 shadow-md md:flex-row md:items-center md:justify-between">
              {/* Primary actions */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-90 ${
                    isPlaying ? 'bg-amber-600 text-white hover:bg-amber-700' : ''
                  }`}
                  style={
                    !isPlaying
                      ? {
                          backgroundColor: visualSettings.primaryColor,
                          color: getReadableOnColor(visualSettings.primaryColor),
                        }
                      : undefined
                  }
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{isPlaying ? 'Tạm dừng' : 'Bắt đầu phản ứng'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Đặt lại</span>
                </button>
              </div>

              {/* Parameter Sliders */}
              <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 md:pl-4">
                <label className="block">
                  <div className="mb-1 flex items-center justify-between text-xs text-slate-700">
                    <span className="flex items-center gap-1 font-medium truncate">
                      <Droplets className="h-3.5 w-3.5 text-sky-600 shrink-0" />
                      {lab.concLabel}
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-sky-800">{conc}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={conc}
                    onChange={(e) => setConc(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-sky-700"
                  />
                </label>
                <label className="block">
                  <div className="mb-1 flex items-center justify-between text-xs text-slate-700">
                    <span className="flex items-center gap-1 font-medium truncate">
                      <Thermometer className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                      {lab.tempLabel}
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-rose-700">
                      {temp}
                      {lab.sceneType === 'states' ? '°C' : ''}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={lab.sceneType === 'states' ? -20 : 10}
                    max={lab.sceneType === 'states' ? 120 : 100}
                    value={temp}
                    onChange={(e) => setTemp(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-rose-600"
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Scientific Readout Grid below viewport */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-sky-700">Phương trình hóa học / Quá trình</p>
          <div
            className="mt-2 rounded-lg border border-sky-100 bg-sky-50/70 px-3 py-3 text-center text-base font-semibold text-slate-900"
            dangerouslySetInnerHTML={{ __html: lab.equationHtml }}
          />
          <p className="mt-3 text-xs leading-relaxed text-slate-600">
            Tiến trình phản ứng hiện tại:{' '}
            <span className="font-mono font-semibold tabular-nums text-slate-900">{progress}%</span> · Kéo chuột để xoay 360°, cuộn để phóng to / thu nhỏ.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-sky-700">Hiện tượng quan sát được</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">{lab.observation}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-sky-700">
            <Info className="h-3.5 w-3.5" />
            <span>Giải thích khoa học</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">{lab.explanation}</p>
          <p className="mt-2 text-xs text-slate-500">Bài học: {lessonTitle}</p>
        </div>
      </div>
    </div>
  );
};
