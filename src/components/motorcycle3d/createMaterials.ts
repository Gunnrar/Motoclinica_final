import * as THREE from 'three';
import { BodyColorKey } from './showroomConstants';

export interface ShowroomMaterials {
  bodyPaintMat: THREE.MeshStandardMaterial;
  darkTrimMat: THREE.MeshStandardMaterial;
  floorboardMat: THREE.MeshStandardMaterial;
  seatLeatherMat: THREE.MeshStandardMaterial;
  alloyRimMat: THREE.MeshStandardMaterial;
  tireRubberMat: THREE.MeshStandardMaterial;
  brushedAlloyMat: THREE.MeshStandardMaterial;
  chromeMat: THREE.MeshStandardMaterial;
  brakeRotorMat: THREE.MeshStandardMaterial;
  caliperMat: THREE.MeshStandardMaterial;
  mufflerMat: THREE.MeshStandardMaterial;
  smokedWindscreenMat: THREE.MeshPhysicalMaterial;
  clearLensMat: THREE.MeshPhysicalMaterial;
  roundLedCoreMat: THREE.MeshStandardMaterial;
  haloRingMat: THREE.MeshStandardMaterial;
  amberSignalMat: THREE.MeshStandardMaterial;
  taillightRedMat: THREE.MeshStandardMaterial;
}

export function createShowroomMaterials(bodyColor: BodyColorKey, headlightOn: boolean): ShowroomMaterials {
  const panelColor = bodyColor === 'matte_red' ? 0xd32f2f : bodyColor === 'pearl_white' ? 0xf8fafc : 0x18181b;

  const bodyPaintMat = new THREE.MeshStandardMaterial({ 
    color: panelColor, 
    roughness: 0.48,
    metalness: 0.10,
  });

  const darkTrimMat = new THREE.MeshStandardMaterial({ 
    color: 0x16181d, 
    roughness: 0.88, 
    metalness: 0.12 
  });

  const floorboardMat = new THREE.MeshStandardMaterial({ 
    color: 0x131519, 
    roughness: 0.94, 
    metalness: 0.06 
  });

  const seatLeatherMat = new THREE.MeshStandardMaterial({ 
    color: 0x111317, 
    roughness: 0.85, 
    metalness: 0.08 
  });

  const alloyRimMat = new THREE.MeshStandardMaterial({ 
    color: 0x242833, 
    roughness: 0.38, 
    metalness: 0.82 
  });

  const tireRubberMat = new THREE.MeshStandardMaterial({ 
    color: 0x090a0d, 
    roughness: 0.28,
    metalness: 0.16 
  });

  const brushedAlloyMat = new THREE.MeshStandardMaterial({ 
    color: 0x94a3b8, 
    roughness: 0.32, 
    metalness: 0.88 
  });

  const chromeMat = new THREE.MeshStandardMaterial({ 
    color: 0xf8fafc, 
    roughness: 0.08, 
    metalness: 0.98 
  });

  const brakeRotorMat = new THREE.MeshStandardMaterial({ 
    color: 0xe2e8f0, 
    roughness: 0.22, 
    metalness: 0.92 
  });

  const caliperMat = new THREE.MeshStandardMaterial({ 
    color: 0xb45309, 
    roughness: 0.35, 
    metalness: 0.65 
  });

  const mufflerMat = new THREE.MeshStandardMaterial({ 
    color: 0x14161a, 
    roughness: 0.78, 
    metalness: 0.25 
  });

  const smokedWindscreenMat = new THREE.MeshPhysicalMaterial({ 
    color: 0x0f172a, 
    roughness: 0.12, 
    metalness: 0.08, 
    transparent: true, 
    opacity: 0.78, 
    transmission: 0.72 
  });

  const clearLensMat = new THREE.MeshPhysicalMaterial({ 
    color: 0xffffff, 
    roughness: 0.05, 
    metalness: 0.02, 
    transparent: true, 
    opacity: 0.42, 
    transmission: 0.92 
  });

  const roundLedCoreMat = new THREE.MeshStandardMaterial({ 
    color: 0xffffff, 
    emissive: headlightOn ? 0xffffff : 0x334155, 
    emissiveIntensity: headlightOn ? 2.5 : 0.1, 
    roughness: 0.1 
  });

  const haloRingMat = new THREE.MeshStandardMaterial({ 
    color: 0x38bdf8, 
    emissive: headlightOn ? 0x0284c7 : 0x0f172a, 
    emissiveIntensity: headlightOn ? 2.0 : 0.05, 
    roughness: 0.2 
  });

  const amberSignalMat = new THREE.MeshStandardMaterial({ 
    color: 0xf59e0b, 
    emissive: 0xd97706, 
    emissiveIntensity: 0.75, 
    roughness: 0.2 
  });

  const taillightRedMat = new THREE.MeshStandardMaterial({ 
    color: 0xef4444, 
    emissive: 0xdc2626, 
    emissiveIntensity: 0.95, 
    roughness: 0.2 
  });

  return {
    bodyPaintMat,
    darkTrimMat,
    floorboardMat,
    seatLeatherMat,
    alloyRimMat,
    tireRubberMat,
    brushedAlloyMat,
    chromeMat,
    brakeRotorMat,
    caliperMat,
    mufflerMat,
    smokedWindscreenMat,
    clearLensMat,
    roundLedCoreMat,
    haloRingMat,
    amberSignalMat,
    taillightRedMat
  };
}
