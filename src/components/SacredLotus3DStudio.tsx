import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  Sparkles,
} from 'lucide-react';
import type { CompassDirection, StallSettings } from '../types';
import {
  calculateChildNumerology,
  COMPASS_DIRECTIONS,
  VASTU_ENTRANCES,
} from '../lib/numerologyVastu';
import { LotusLogo } from './LotusLogo';

interface SacredLotus3DStudioProps {
  settings: StallSettings;
  onExit: () => void;
}

type StudioMode = 'vastu' | 'lotus';
type CameraPreset = 'orbit' | 'top' | 'closeup';

const DIRECTION_ANGLES: Record<CompassDirection, number> = {
  N: 0,
  NE: -Math.PI / 4,
  E: -Math.PI / 2,
  SE: (-3 * Math.PI) / 4,
  S: Math.PI,
  SW: (3 * Math.PI) / 4,
  W: Math.PI / 2,
  NW: Math.PI / 4,
};

const NUMBER_BLOOM_COLORS: Record<number, { hex: string; bloom: number }> = {
  1: { hex: '#C9A84C', bloom: 0.72 },
  2: { hex: '#D8CFC0', bloom: 0.56 },
  3: { hex: '#7B4FC4', bloom: 0.85 },
  4: { hex: '#5B8291', bloom: 0.62 },
  5: { hex: '#3D8B68', bloom: 0.78 },
  6: { hex: '#C27D82', bloom: 0.68 },
  7: { hex: '#6A44A8', bloom: 0.64 },
  8: { hex: '#3D4E91', bloom: 0.74 },
  9: { hex: '#C66A4B', bloom: 0.82 },
};

// Module-scope scratch objects to guarantee zero GC in render loop
const _scratchVec = new THREE.Vector3();
const _scratchTarget = new THREE.Vector3();
const _scratchColor = new THREE.Color();
const _dummy = new THREE.Object3D();

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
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

function createWoodCanvasTexture(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;
  ctx.fillStyle = '#5D3E28';
  ctx.fillRect(0, 0, size, size);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 180; i++) {
    const y = (i / 180) * size;
    const wave = Math.sin(i * 0.25) * 8;
    const shade = 72 + Math.floor(Math.sin(i * 0.6) * 18);
    ctx.strokeStyle = `rgba(${shade + 35}, ${shade}, ${Math.max(20, shade - 25)}, 0.45)`;
    ctx.lineWidth = 2 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(size * 0.33, y + wave, size * 0.66, y - wave, size, y);
    ctx.stroke();

    const g = 110 + Math.floor(Math.sin(i * 0.6) * 35);
    bCtx.strokeStyle = `rgb(${g},${g},${g})`;
    bCtx.lineWidth = 2;
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.bezierCurveTo(size * 0.33, y + wave, size * 0.66, y - wave, size, y);
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;

  return { map, bump };
}

function createCompassDialTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  // Deep Midnight Violet enamel dial face
  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, size * 0.49);
  grad.addColorStop(0, '#2F1758');
  grad.addColorStop(0.65, '#1D1736');
  grad.addColorStop(1, '#131024');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Concentric antique gold engraved rings
  [478, 456, 368, 250, 145].forEach((r, idx) => {
    ctx.strokeStyle = idx < 2 ? '#C9A84C' : 'rgba(201, 168, 76, 0.45)';
    ctx.lineWidth = idx === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 72 degree ticks
  for (let i = 0; i < 72; i++) {
    const angle = (i * Math.PI * 2) / 72;
    const isMajor = i % 9 === 0;
    const r0 = isMajor ? 426 : 440;
    const r1 = 454;
    ctx.strokeStyle = isMajor ? '#E3C670' : 'rgba(201, 168, 76, 0.5)';
    ctx.lineWidth = isMajor ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(angle) * r0, cy - Math.cos(angle) * r0);
    ctx.lineTo(cx + Math.sin(angle) * r1, cy - Math.cos(angle) * r1);
    ctx.stroke();
  }

  // Subtle 8-point sacred star spokes
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    ctx.strokeStyle = 'rgba(201, 168, 76, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(angle) * 145, cy - Math.cos(angle) * 145);
    ctx.lineTo(cx + Math.sin(angle) * 368, cy - Math.cos(angle) * 368);
    ctx.stroke();
  }

  // Cardinal & intercardinal labels
  const labels: { text: string; angle: number; major: boolean }[] = [
    { text: 'N', angle: 0, major: true },
    { text: 'NE', angle: Math.PI / 4, major: false },
    { text: 'E', angle: Math.PI / 2, major: true },
    { text: 'SE', angle: (3 * Math.PI) / 4, major: false },
    { text: 'S', angle: Math.PI, major: true },
    { text: 'SW', angle: (5 * Math.PI) / 4, major: false },
    { text: 'W', angle: (3 * Math.PI) / 2, major: true },
    { text: 'NW', angle: (7 * Math.PI) / 4, major: false },
  ];

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const item of labels) {
    const r = 400;
    const x = cx + Math.sin(item.angle) * r;
    const y = cy - Math.cos(item.angle) * r;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(item.angle);
    ctx.fillStyle = item.major ? '#F5EFE6' : '#C9A84C';
    ctx.font = item.major
      ? '700 44px "Cormorant Garamond", Georgia, serif'
      : '500 28px "Jost", sans-serif';
    ctx.fillText(item.text, 0, 0);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.5
  );
  grad.addColorStop(0, 'rgba(6, 5, 16, 0.78)');
  grad.addColorStop(0.55, 'rgba(6, 5, 16, 0.35)');
  grad.addColorStop(1, 'rgba(6, 5, 16, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPetalGeometry(length: number, width: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(width * 0.72, length * 0.28, width * 0.55, length * 0.76, 0, length);
  shape.bezierCurveTo(-width * 0.55, length * 0.76, -width * 0.72, length * 0.28, 0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.45,
    bevelSize: width * 0.06,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

export const SacredLotus3DStudio: React.FC<SacredLotus3DStudioProps> = ({
  settings,
  onExit,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const [mode, setMode] = useState<StudioMode>('vastu');
  const [direction, setDirection] = useState<CompassDirection>('NE');
  const [childName, setChildName] = useState('');
  const [selectedNumber, setSelectedNumber] = useState<number>(3);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('orbit');

  // Shared mutable state ref read inside the 60fps loop without re-creating WebGL
  const stateRef = useRef({
    mode: 'vastu' as StudioMode,
    targetNeedleAngle: DIRECTION_ANGLES.NE,
    targetLotusHex: '#7B4FC4',
    targetBloom: 0.72,
    cameraPreset: 'orbit' as CameraPreset,
    transitioningCamera: false,
  });

  const activeNumber = useMemo(() => {
    if (childName.trim()) {
      return calculateChildNumerology(childName).number;
    }
    return selectedNumber;
  }, [childName, selectedNumber]);

  const activeNumerology = useMemo(
    () =>
      calculateChildNumerology(
        childName.trim() || ['A', 'B', 'C', 'D', 'E', 'U', 'O', 'F', 'AAI'][activeNumber - 1] || 'C'
      ),
    [childName, activeNumber]
  );

  const activeVastu = VASTU_ENTRANCES[direction];

  useEffect(() => {
    stateRef.current.mode = mode;
    stateRef.current.targetNeedleAngle = DIRECTION_ANGLES[direction];
    const bloomCfg =
      mode === 'lotus'
        ? NUMBER_BLOOM_COLORS[activeNumber] || NUMBER_BLOOM_COLORS[3]
        : { hex: activeVastu.accentColorHex, bloom: 0.58 };
    stateRef.current.targetLotusHex = bloomCfg.hex;
    stateRef.current.targetBloom = bloomCfg.bloom;
  }, [mode, direction, activeNumber, activeVastu]);

  const applyCameraPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    stateRef.current.cameraPreset = preset;
    stateRef.current.transitioningCamera = true;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const onContextRestored = () => {
      setWebglUnavailable(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#151226');
    scene.fog = new THREE.FogExp2('#151226', 0.048);

    // Mandatory studio environment reflections via RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      42,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 4.1, 5.9);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.85, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.6;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.addEventListener('start', () => {
      stateRef.current.transitioningCamera = false;
    });

    // 3-Point Studio Lighting Rig (warm key + cool hemisphere fill + golden rim)
    const hemiLight = new THREE.HemisphereLight('#D4C4FF', '#2C1E3D', 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFE7BE', 2.2);
    keyLight.position.set(4.5, 7.5, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -4.2;
    keyLight.shadow.camera.right = 4.2;
    keyLight.shadow.camera.top = 4.2;
    keyLight.shadow.camera.bottom = -4.2;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#9E74EB', 1.15);
    rimLight.position.set(-4.8, 3.6, -4.5);
    scene.add(rimLight);

    // Track disposable resources
    const disposables: { dispose: () => void }[] = [envTarget];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // Sanctuary ground disk (y = 0)
    const floorGeo = track(new THREE.CircleGeometry(18, 64));
    const floorMat = track(
      new THREE.MeshStandardMaterial({
        color: '#19152D',
        roughness: 0.88,
        metalness: 0.08,
      })
    );
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Contact shadow plane (y = 0.015)
    const contactShadowTex = track(createContactShadowTexture());
    const shadowGeo = track(new THREE.PlaneGeometry(5.6, 5.6));
    const shadowMat = track(
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.65,
      })
    );
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.015;
    scene.add(shadowPlane);

    // Composite Hero Group (bottom-center flush on ground y = 0)
    const sanctuaryGroup = new THREE.Group();
    scene.add(sanctuaryGroup);

    // 1. Stepped Sandalwood Pedestal (LatheGeometry)
    const woodTextures = createWoodCanvasTexture();
    track(woodTextures.map);
    track(woodTextures.bump);

    const pedestalPoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(2.35, 0.0),
      new THREE.Vector2(2.35, 0.14),
      new THREE.Vector2(2.18, 0.22),
      new THREE.Vector2(2.12, 0.34),
      new THREE.Vector2(1.96, 0.42),
      new THREE.Vector2(0.0, 0.42),
    ];
    const pedestalGeo = track(new THREE.LatheGeometry(pedestalPoints, 64));
    const pedestalMat = track(
      new THREE.MeshStandardMaterial({
        map: woodTextures.map,
        bumpMap: woodTextures.bump,
        bumpScale: 0.015,
        roughness: 0.72,
        metalness: 0.06,
      })
    );
    const pedestalMesh = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestalMesh.castShadow = true;
    pedestalMesh.receiveShadow = true;
    sanctuaryGroup.add(pedestalMesh);

    // 2. Spun Antique-Gold Compass Housing Bezel (LatheGeometry)
    const goldMat = track(
      new THREE.MeshPhysicalMaterial({
        color: '#D4B259',
        metalness: 0.92,
        roughness: 0.18,
        clearcoat: 0.4,
      })
    );

    const bezelPoints = [
      new THREE.Vector2(1.76, 0.42),
      new THREE.Vector2(2.02, 0.42),
      new THREE.Vector2(2.04, 0.56),
      new THREE.Vector2(1.92, 0.64),
      new THREE.Vector2(1.78, 0.60),
      new THREE.Vector2(1.76, 0.44),
    ];
    const bezelGeo = track(new THREE.LatheGeometry(bezelPoints, 64));
    const bezelMesh = new THREE.Mesh(bezelGeo, goldMat);
    bezelMesh.castShadow = true;
    bezelMesh.receiveShadow = true;
    sanctuaryGroup.add(bezelMesh);

    // 3. Engraved Compass Rose Dial (Procedural CanvasTexture + polygonOffset)
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const dialTex = track(createCompassDialTexture(maxAniso));
    const dialGeo = track(new THREE.CircleGeometry(1.79, 64));
    const dialMat = track(
      new THREE.MeshStandardMaterial({
        map: dialTex,
        roughness: 0.34,
        metalness: 0.25,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const dialMesh = new THREE.Mesh(dialGeo, dialMat);
    dialMesh.rotation.x = -Math.PI / 2;
    dialMesh.position.y = 0.46;
    dialMesh.receiveShadow = true;
    sanctuaryGroup.add(dialMesh);

    // 4. Rotating 2-Part Sculpted Brass & Violet Compass Needle
    const needleGroup = new THREE.Group();
    needleGroup.position.y = 0.55;
    sanctuaryGroup.add(needleGroup);

    const northShape = new THREE.Shape();
    northShape.moveTo(0, 1.56);
    northShape.lineTo(0.14, 0);
    northShape.lineTo(-0.14, 0);
    northShape.closePath();

    const northNeedleGeo = track(
      new THREE.ExtrudeGeometry(northShape, {
        depth: 0.04,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.012,
        bevelSegments: 2,
      })
    );
    northNeedleGeo.rotateX(-Math.PI / 2);
    const northNeedleMesh = new THREE.Mesh(northNeedleGeo, goldMat);
    northNeedleMesh.castShadow = true;
    needleGroup.add(northNeedleMesh);

    const southShape = new THREE.Shape();
    southShape.moveTo(0, -1.12);
    southShape.lineTo(0.11, 0);
    southShape.lineTo(-0.11, 0);
    southShape.closePath();
    const southNeedleGeo = track(
      new THREE.ExtrudeGeometry(southShape, {
        depth: 0.035,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.01,
        bevelSegments: 2,
      })
    );
    southNeedleGeo.rotateX(-Math.PI / 2);
    const southNeedleMat = track(
      new THREE.MeshStandardMaterial({
        color: '#46267A',
        metalness: 0.55,
        roughness: 0.35,
      })
    );
    const southNeedleMesh = new THREE.Mesh(southNeedleGeo, southNeedleMat);
    southNeedleMesh.castShadow = true;
    needleGroup.add(southNeedleMesh);

    // Central brass hub plinth supporting the 3D lotus
    const hubPoints = [
      new THREE.Vector2(0.0, 0.46),
      new THREE.Vector2(0.46, 0.46),
      new THREE.Vector2(0.42, 0.66),
      new THREE.Vector2(0.32, 0.78),
      new THREE.Vector2(0.0, 0.78),
    ];
    const hubGeo = track(new THREE.LatheGeometry(hubPoints, 32));
    const hubMesh = new THREE.Mesh(hubGeo, goldMat);
    hubMesh.castShadow = true;
    sanctuaryGroup.add(hubMesh);

    // 5. 16-Petal Sculpted 3D Sacred Lotus Assembly (8 Outer + 8 Inner rotated 22.5°)
    const lotusGroup = new THREE.Group();
    lotusGroup.position.y = 0.78;
    sanctuaryGroup.add(lotusGroup);

    const outerPetalGeo = track(createPetalGeometry(1.18, 0.44, 0.045));
    const innerPetalGeo = track(createPetalGeometry(0.86, 0.34, 0.04));

    const outerPetalMat = track(
      new THREE.MeshPhysicalMaterial({
        color: '#7B4FC4',
        roughness: 0.34,
        metalness: 0.14,
        clearcoat: 0.55,
        clearcoatRoughness: 0.25,
      })
    );

    const innerPetalMat = track(
      new THREE.MeshPhysicalMaterial({
        color: '#2F1758',
        emissive: '#221040',
        emissiveIntensity: 0.35,
        roughness: 0.24,
        metalness: 0.28,
        clearcoat: 0.7,
      })
    );

    const outerPivots: THREE.Group[] = [];
    const innerPivots: THREE.Group[] = [];

    for (let i = 0; i < 8; i++) {
      const yaw = (i * Math.PI) / 4;
      const pivot = new THREE.Group();
      pivot.rotation.y = yaw;
      const mesh = new THREE.Mesh(outerPetalGeo, outerPetalMat);
      mesh.position.set(0, 0.02, 0.14);
      mesh.rotation.x = 0.95;
      mesh.castShadow = true;
      pivot.add(mesh);
      lotusGroup.add(pivot);
      outerPivots.push(pivot);
    }

    for (let i = 0; i < 8; i++) {
      const yaw = (i * Math.PI) / 4 + Math.PI / 8;
      const pivot = new THREE.Group();
      pivot.rotation.y = yaw;
      const mesh = new THREE.Mesh(innerPetalGeo, innerPetalMat);
      mesh.position.set(0, 0.06, 0.09);
      mesh.rotation.x = 0.55;
      mesh.castShadow = true;
      pivot.add(mesh);
      lotusGroup.add(pivot);
      innerPivots.push(pivot);
    }

    // 6. Central Floating Golden Bindu + Dual Sacred Halo Rings
    const binduGeo = track(new THREE.OctahedronGeometry(0.2, 2));
    const binduMesh = new THREE.Mesh(binduGeo, goldMat);
    binduMesh.position.y = 0.52;
    binduMesh.castShadow = true;
    lotusGroup.add(binduMesh);

    const ringGeo1 = track(new THREE.TorusGeometry(1.42, 0.018, 12, 72));
    const ringMesh1 = new THREE.Mesh(ringGeo1, goldMat);
    ringMesh1.position.y = 0.56;
    ringMesh1.rotation.x = Math.PI / 2 + 0.16;
    lotusGroup.add(ringMesh1);

    const ringGeo2 = track(new THREE.TorusGeometry(1.56, 0.012, 12, 72));
    const ringMesh2 = new THREE.Mesh(ringGeo2, goldMat);
    ringMesh2.position.y = 0.56;
    ringMesh2.rotation.x = Math.PI / 2 - 0.18;
    lotusGroup.add(ringMesh2);

    // 7. InstancedMesh of 48 Floating Golden Sanctuary Motes
    const moteCount = 48;
    const moteGeo = track(new THREE.OctahedronGeometry(0.028, 0));
    const moteMat = track(
      new THREE.MeshStandardMaterial({
        color: '#E7CB78',
        emissive: '#C9A84C',
        emissiveIntensity: 0.7,
        roughness: 0.25,
        metalness: 0.85,
      })
    );
    const motes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    motes.frustumCulled = false;
    const moteSeeds = Array.from({ length: moteCount }, (_, i) => ({
      angle: (i / moteCount) * Math.PI * 2,
      radius: 1.7 + (i % 5) * 0.28,
      baseY: 0.55 + (i % 7) * 0.22,
      speed: 0.12 + (i % 4) * 0.04,
      phase: i * 0.7,
    }));
    scene.add(motes);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Resize listener
    const handleResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Continuous 60fps loop (hardware GPU) / fence-synced paced loop (software WebGL)
    let disposed = false;
    let frameId = 0;
    let currentNeedleAngle = DIRECTION_ANGLES.NE;
    let currentBloom = 0.65;
    let lastTime = performance.now();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const elapsed = now * 0.001;

      const s = stateRef.current;

      // Damped shortest-arc needle rotation
      let diff = s.targetNeedleAngle - currentNeedleAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      currentNeedleAngle += diff * (1 - Math.exp(-6.5 * dt));
      needleGroup.rotation.y = currentNeedleAngle;

      // Damped lotus bloom & harmonious color shift
      currentBloom += (s.targetBloom - currentBloom) * (1 - Math.exp(-4.2 * dt));
      _scratchColor.set(s.targetLotusHex);
      outerPetalMat.color.lerp(_scratchColor, 1 - Math.exp(-4.5 * dt));

      const outerTilt = 0.62 + currentBloom * 0.56;
      const innerTilt = 0.28 + currentBloom * 0.42;
      for (let i = 0; i < outerPivots.length; i++) {
        const outerMesh = outerPivots[i].children[0];
        if (outerMesh) outerMesh.rotation.x = outerTilt + Math.sin(elapsed * 1.1 + i) * 0.025;
      }
      for (let i = 0; i < innerPivots.length; i++) {
        const innerMesh = innerPivots[i].children[0];
        if (innerMesh) innerMesh.rotation.x = innerTilt + Math.cos(elapsed * 1.3 + i) * 0.02;
      }

      // Gentle ambient rotation & bindu float
      lotusGroup.rotation.y += dt * (s.mode === 'lotus' ? 0.22 : 0.09);
      binduMesh.position.y = 0.52 + Math.sin(elapsed * 1.8) * 0.06;
      binduMesh.rotation.y += dt * 0.5;
      ringMesh1.rotation.z = elapsed * 0.18;
      ringMesh2.rotation.z = -elapsed * 0.14;

      // Update instanced golden motes without allocating objects
      for (let i = 0; i < moteCount; i++) {
        const seed = moteSeeds[i];
        const a = seed.angle + elapsed * seed.speed;
        _dummy.position.set(
          Math.cos(a) * seed.radius,
          seed.baseY + Math.sin(elapsed * 1.1 + seed.phase) * 0.14,
          Math.sin(a) * seed.radius
        );
        _dummy.rotation.set(elapsed + seed.phase, elapsed * 0.7, 0);
        const sc = 0.75 + Math.sin(elapsed * 2 + seed.phase) * 0.25;
        _dummy.scale.setScalar(sc);
        _dummy.updateMatrix();
        motes.setMatrixAt(i, _dummy.matrix);
      }
      motes.instanceMatrix.needsUpdate = true;

      // Damped camera preset transitions (canceled automatically on manual drag)
      if (s.transitioningCamera) {
        if (s.cameraPreset === 'top') {
          _scratchVec.set(0.01, 6.2, 1.3);
          _scratchTarget.set(0, 0.5, 0);
        } else if (s.cameraPreset === 'closeup') {
          _scratchVec.set(2.3, 2.35, 2.6);
          _scratchTarget.set(0, 1.05, 0);
        } else {
          _scratchVec.set(0, 4.1, 5.9);
          _scratchTarget.set(0, 0.85, 0);
        }
        const dampAlpha = 1 - Math.exp(-5.0 * dt);
        camera.position.lerp(_scratchVec, dampAlpha);
        controls.target.lerp(_scratchTarget, dampAlpha);
        if (
          camera.position.distanceToSquared(_scratchVec) < 0.002 &&
          controls.target.distanceToSquared(_scratchTarget) < 0.002
        ) {
          s.transitioningCamera = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#151226] text-[#F5EFE6]">
      {/* Dedicated Full-Bleed WebGL Canvas Container */}
      <div ref={mountRef} className="h-full w-full" />

      {/* Graceful fallback if WebGL is unavailable */}
      {webglUnavailable && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#151226] p-6 text-center">
          <LotusLogo size={88} logoDataUrl={settings.logoDataUrl} />
          <h2 className="mt-4 font-display text-3xl font-bold text-[#F5EFE6]">
            3D View Paused on This Device
          </h2>
          <p className="mt-2 max-w-sm text-sm text-[#F5EFE6]/75">
            WebGL graphics are currently unavailable in this browser session. Return to the main page to use all interactive checks.
          </p>
          <button
            type="button"
            onClick={onExit}
            className="mt-5 min-h-[46px] rounded-xl bg-[#C9A84C] px-5 py-2.5 text-sm font-semibold text-[#1A1A2E]"
          >
            Back to Guru Krupa
          </button>
        </div>
      )}

      {/* Compact Top-Left Spec Bar (solid rgba surface, no backdrop-filter over WebGL) */}
      <div className="pointer-events-auto fixed top-4 left-4 z-10 flex items-center gap-3 rounded-2xl border border-[#C9A84C]/35 bg-[#1A1A2E]/90 px-3.5 py-2">
        <button
          type="button"
          onClick={onExit}
          aria-label="Exit 3D Studio"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2F1758] text-[#F5EFE6] hover:bg-[#7B4FC4] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="pr-1">
          <p className="font-display text-lg font-bold leading-tight text-[#F5EFE6]">
            Guru Krupa 3D Sanctuary
          </p>
          <p className="text-[11px] text-[#C9A84C]">
            {mode === 'vastu'
              ? `${activeVastu.fullLabel} · ${activeVastu.energySignature}`
              : `Lucky Number ${activeNumber} · ${activeNumerology.archetypeTitle}`}
          </p>
        </div>
      </div>

      {/* Unified Collapsible Bottom Control Dock (Zero Side-Panel Occlusion, <= 15% footprint) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-3 z-10 flex flex-col items-center px-3">
        <button
          type="button"
          onClick={() => setDockCollapsed((c) => !c)}
          className="pointer-events-auto mb-1.5 inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#C9A84C]/40 bg-[#1A1A2E]/92 px-3.5 text-xs font-medium text-[#F5EFE6] whitespace-nowrap"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5 text-[#C9A84C]" />
              Show Controls
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5 text-[#C9A84C]" />
              Hide Controls
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto w-full max-w-[900px] rounded-2xl border border-[#C9A84C]/35 bg-[#1A1A2E]/94 px-4 py-3 text-[#F5EFE6] shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              {/* Mode Switcher */}
              <div className="flex items-center gap-1 rounded-xl bg-[#2F1758]/80 p-1">
                <button
                  type="button"
                  onClick={() => setMode('vastu')}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium whitespace-nowrap ${
                    mode === 'vastu'
                      ? 'bg-[#C9A84C] text-[#1A1A2E]'
                      : 'text-[#F5EFE6]/80 hover:text-[#F5EFE6]'
                  }`}
                >
                  <Compass className="h-3.5 w-3.5" />
                  3D Vastu Compass
                </button>
                <button
                  type="button"
                  onClick={() => setMode('lotus')}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium whitespace-nowrap ${
                    mode === 'lotus'
                      ? 'bg-[#C9A84C] text-[#1A1A2E]'
                      : 'text-[#F5EFE6]/80 hover:text-[#F5EFE6]'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  3D Lucky Lotus
                </button>
              </div>

              {/* Dynamic Interactive Controls */}
              {mode === 'vastu' ? (
                <div className="flex items-center gap-1 overflow-x-auto">
                  {COMPASS_DIRECTIONS.map((dir) => (
                    <button
                      key={dir}
                      type="button"
                      onClick={() => setDirection(dir)}
                      className={`min-h-[36px] min-w-[36px] rounded-lg px-2 text-xs font-semibold tabular-nums transition-colors ${
                        direction === dir
                          ? 'bg-[#F5EFE6] text-[#1A1A2E]'
                          : 'bg-[#2F1758]/70 text-[#F5EFE6]/85 hover:bg-[#7B4FC4]'
                      }`}
                    >
                      {dir}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-1.5">
                  <input
                    type="text"
                    maxLength={40}
                    placeholder="Child name..."
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    className="h-9 w-32 rounded-lg border border-[#C9A84C]/35 bg-[#151226] px-2.5 text-xs text-[#F5EFE6] placeholder:text-[#F5EFE6]/45 focus:outline-none focus:border-[#C9A84C]"
                  />
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => {
                          setChildName('');
                          setSelectedNumber(num);
                        }}
                        className={`h-9 w-8 rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                          activeNumber === num
                            ? 'bg-[#C9A84C] text-[#1A1A2E]'
                            : 'bg-[#2F1758]/70 text-[#F5EFE6]/85 hover:bg-[#7B4FC4]'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Camera Presets */}
              <div className="hidden sm:flex items-center gap-1">
                <Eye className="h-3.5 w-3.5 text-[#C9A84C] mr-1" />
                {(
                  [
                    { id: 'orbit', label: 'Orbit' },
                    { id: 'top', label: 'Top' },
                    { id: 'closeup', label: 'Lotus' },
                  ] as const
                ).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyCameraPreset(preset.id)}
                    className={`min-h-[34px] rounded-lg px-2.5 text-xs whitespace-nowrap ${
                      cameraPreset === preset.id
                        ? 'bg-[#7B4FC4] text-[#F5EFE6]'
                        : 'text-[#F5EFE6]/70 hover:text-[#F5EFE6]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quiet 1-Line Positive Insight Strip */}
            <div className="mt-2 border-t border-[#C9A84C]/20 pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#F5EFE6]/85">
              <span>
                {mode === 'vastu'
                  ? `${activeVastu.traits.join(' · ')} — ${activeVastu.gentleEnhancementTip}`
                  : `${activeNumerology.traits.join(' · ')} — Color: ${activeNumerology.luckyColorName} · Best Day: ${activeNumerology.luckyDay}`}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
