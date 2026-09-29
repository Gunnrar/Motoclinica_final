import * as THREE from 'three';
import { ShowroomMaterials } from './createMaterials';
import { buildAlloyWheel } from './buildAlloyWheel';
import { makeSidePanel, addCylinderBetween } from './geometryHelpers';

export interface MotorcycleModelBuildResult {
  scooterGroup: THREE.Group;
  paintedMeshes: THREE.Mesh[];
  headlightHaloMesh: THREE.Mesh;
  headlightCoreMesh: THREE.Mesh;
  headlightBeamLight: THREE.SpotLight;
}

/**
 * Builds the complete 3D motorcycle model assembly with realistic chassis,
 * fuel tank, engine, swingarm, forks, wheels, cockpit, and lighting.
 */
export function buildMotorcycleModel(
  materials: ShowroomMaterials,
  headlightOn: boolean
): MotorcycleModelBuildResult {
  const scooterGroup = new THREE.Group();
  const paintedMeshes: THREE.Mesh[] = [];

  // ==========================================
  // 1. FRONT WHEEL, TELESCOPIC FORK & HYDRAULIC DISC BRAKE
  // ==========================================
  const frontWheel = buildAlloyWheel(true, materials);
  frontWheel.position.set(1.48, 0.54, 0);
  scooterGroup.add(frontWheel);

  const frontAxleBolt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.42, 12),
    materials.chromeMat
  );
  frontAxleBolt.rotation.x = Math.PI / 2;
  frontAxleBolt.position.set(1.48, 0.54, 0);
  scooterGroup.add(frontAxleBolt);

  // Front 190mm Drilled Rotor
  const discGroup = new THREE.Group();
  const rotorPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.016, 32), 
    materials.brakeRotorMat
  );
  rotorPlate.rotation.x = Math.PI / 2;
  discGroup.add(rotorPlate);

  for (let b = 0; b < 4; b++) {
    const bAngle = (b * Math.PI * 2) / 4;
    const bolt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.022, 6), 
      materials.chromeMat
    );
    bolt.position.set(Math.cos(bAngle) * 0.13, Math.sin(bAngle) * 0.13, 0.01);
    bolt.rotation.x = Math.PI / 2;
    discGroup.add(bolt);
  }
  discGroup.position.set(1.48, 0.54, -0.09);
  scooterGroup.add(discGroup);

  // Nissin Hydraulic Caliper
  const caliper = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.16, 0.09), 
    materials.caliperMat
  );
  caliper.position.set(1.58, 0.67, -0.11);
  caliper.rotation.z = -0.42;
  scooterGroup.add(caliper);

  // Telescopic Front Fork Assembly
  const forkAssembly = new THREE.Group();
  const forkAngle = -0.42;

  const forkTubeL = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.35, 16), materials.chromeMat);
  forkTubeL.position.set(0, 0, 0.18);
  const forkTubeR = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.35, 16), materials.chromeMat);
  forkTubeR.position.set(0, 0, -0.18);

  const forkSliderL = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.62, 16), materials.alloyRimMat);
  forkSliderL.position.set(0, -0.38, 0.18);
  const forkSliderR = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.62, 16), materials.alloyRimMat);
  forkSliderR.position.set(0, -0.38, -0.18);

  const tripleClamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.44), materials.darkTrimMat);
  tripleClamp.position.set(0, 0.56, 0);

  forkAssembly.add(forkTubeL);
  forkAssembly.add(forkTubeR);
  forkAssembly.add(forkSliderL);
  forkAssembly.add(forkSliderR);
  forkAssembly.add(tripleClamp);
  forkAssembly.rotation.z = forkAngle;
  forkAssembly.position.set(1.28, 0.94, 0);
  scooterGroup.add(forkAssembly);

  // Front Mudguard Fender
  const frontFenderGroup = new THREE.Group();
  frontFenderGroup.position.set(1.48, 0.54, 0);

  const frontFenderGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.19, 48, 1, true, Math.PI * 0.62, Math.PI * 0.74);
  const frontFender = new THREE.Mesh(frontFenderGeo, materials.bodyPaintMat);
  frontFender.rotation.x = Math.PI / 2;
  frontFender.castShadow = true;
  frontFenderGroup.add(frontFender);
  paintedMeshes.push(frontFender);

  const fenderBeadGeo = new THREE.TorusGeometry(0.56, 0.012, 16, 48, Math.PI * 0.74);
  const fenderBeadL = new THREE.Mesh(fenderBeadGeo, materials.bodyPaintMat);
  fenderBeadL.position.z = 0.095;
  fenderBeadL.rotation.z = Math.PI * 0.62;
  frontFenderGroup.add(fenderBeadL);
  paintedMeshes.push(fenderBeadL);

  const fenderBeadR = new THREE.Mesh(fenderBeadGeo, materials.bodyPaintMat);
  fenderBeadR.position.z = -0.095;
  fenderBeadR.rotation.z = Math.PI * 0.62;
  frontFenderGroup.add(fenderBeadR);
  paintedMeshes.push(fenderBeadR);

  const fenderMountL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.02), materials.darkTrimMat);
  fenderMountL.position.set(-0.06, 0.32, 0.12);
  fenderMountL.rotation.z = -0.42;
  frontFenderGroup.add(fenderMountL);

  const fenderMountR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.02), materials.darkTrimMat);
  fenderMountR.position.set(-0.06, 0.32, -0.12);
  fenderMountR.rotation.z = -0.42;
  frontFenderGroup.add(fenderMountR);
  scooterGroup.add(frontFenderGroup);

  // ==========================================
  // 2. COCKPIT, HANDLEBARS & SMALL SMOKED WINDSCREEN
  // ==========================================
  const barGroup = new THREE.Group();

  const barStem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.38, 16), materials.darkTrimMat);
  barStem.position.set(0, 0.16, 0);
  barGroup.add(barStem);

  const barCross = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.22, 20), materials.darkTrimMat);
  barCross.rotation.x = Math.PI / 2;
  barCross.position.set(-0.03, 0.32, 0);
  barGroup.add(barCross);

  const gripGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.22, 16);
  const gripL = new THREE.Mesh(gripGeo, materials.tireRubberMat);
  gripL.rotation.x = Math.PI / 2;
  gripL.position.set(-0.03, 0.32, 0.54);
  const gripR = new THREE.Mesh(gripGeo, materials.tireRubberMat);
  gripR.rotation.x = Math.PI / 2;
  gripR.position.set(-0.03, 0.32, -0.54);
  barGroup.add(gripL);
  barGroup.add(gripR);

  const barEndGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.04, 16);
  const barEndL = new THREE.Mesh(barEndGeo, materials.chromeMat);
  barEndL.rotation.x = Math.PI / 2;
  barEndL.position.set(-0.03, 0.32, 0.67);
  const barEndR = new THREE.Mesh(barEndGeo, materials.chromeMat);
  barEndR.rotation.x = Math.PI / 2;
  barEndR.position.set(-0.03, 0.32, -0.67);
  barGroup.add(barEndL);
  barGroup.add(barEndR);

  const leverL = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.026, 0.18), materials.brushedAlloyMat);
  leverL.position.set(0.05, 0.32, 0.45);
  leverL.rotation.y = 0.2;
  const leverR = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.026, 0.18), materials.brushedAlloyMat);
  leverR.position.set(0.05, 0.32, -0.45);
  leverR.rotation.y = -0.2;
  barGroup.add(leverL);
  barGroup.add(leverR);

  const cowlCenterGeo = new THREE.CylinderGeometry(0.18, 0.22, 0.48, 24);
  const cowlMesh = new THREE.Mesh(cowlCenterGeo, materials.bodyPaintMat);
  cowlMesh.rotation.z = Math.PI / 2;
  cowlMesh.position.set(-0.02, 0.33, 0);
  cowlMesh.scale.set(0.68, 1.0, 0.72);
  barGroup.add(cowlMesh);
  paintedMeshes.push(cowlMesh);

  const cowlTrim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.23, 0.44, 24),
    materials.darkTrimMat
  );
  cowlTrim.rotation.z = Math.PI / 2;
  cowlTrim.position.set(-0.02, 0.29, 0);
  cowlTrim.scale.set(0.65, 0.95, 0.68);
  barGroup.add(cowlTrim);

  const dashLcd = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.015, 0.22), 
    new THREE.MeshBasicMaterial({ color: 0x0284c7 })
  );
  dashLcd.position.set(-0.05, 0.43, 0);
  dashLcd.rotation.x = 0.35;
  barGroup.add(dashLcd);

  const windscreenGeo = new THREE.CylinderGeometry(0.32, 0.36, 0.26, 32, 1, true, -Math.PI * 0.38, Math.PI * 0.76);
  const windscreen = new THREE.Mesh(windscreenGeo, materials.smokedWindscreenMat);
  windscreen.rotation.x = Math.PI / 2;
  windscreen.rotation.y = 0.42;
  windscreen.position.set(0.05, 0.48, 0);
  windscreen.castShadow = true;
  barGroup.add(windscreen);

  const screenTrimGeo = new THREE.TorusGeometry(0.36, 0.008, 12, 32, Math.PI * 0.76);
  const screenTrim = new THREE.Mesh(screenTrimGeo, materials.darkTrimMat);
  screenTrim.rotation.y = -Math.PI / 2 + 0.42;
  screenTrim.position.set(0.05, 0.58, 0);
  barGroup.add(screenTrim);

  const buildMirror = (isLeft: boolean) => {
    const mGroup = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.32, 16), materials.chromeMat);
    stem.rotation.z = isLeft ? -0.34 : 0.34;
    stem.position.set(0, 0.14, 0);
    mGroup.add(stem);

    const pivot = new THREE.Mesh(new THREE.SphereGeometry(0.018, 16, 12), materials.chromeMat);
    pivot.position.set(isLeft ? -0.05 : 0.05, 0.28, 0);
    mGroup.add(pivot);

    const housingGeo = new THREE.SphereGeometry(0.095, 24, 16);
    const housing = new THREE.Mesh(housingGeo, materials.darkTrimMat);
    housing.scale.set(0.42, 0.82, 1.18);
    housing.position.set(isLeft ? -0.05 : 0.05, 0.30, isLeft ? 0.06 : -0.06);
    housing.rotation.y = isLeft ? 0.2 : -0.2;
    housing.castShadow = true;
    mGroup.add(housing);

    const glassGeo = new THREE.CylinderGeometry(0.082, 0.082, 0.008, 24);
    const glass = new THREE.Mesh(glassGeo, materials.chromeMat);
    glass.rotation.z = Math.PI / 2;
    glass.scale.set(1.0, 1.0, 0.65);
    glass.position.set((isLeft ? -0.05 : 0.05) - 0.025, 0.30, isLeft ? 0.06 : -0.06);
    mGroup.add(glass);

    return mGroup;
  };
  const mirrorL = buildMirror(true);
  mirrorL.position.set(0, 0.36, 0.48);
  const mirrorR = buildMirror(false);
  mirrorR.position.set(0, 0.36, -0.48);
  barGroup.add(mirrorL);
  barGroup.add(mirrorR);

  barGroup.position.set(0.96, 1.54, 0);
  scooterGroup.add(barGroup);

  // ==========================================
  // 3. SMOOTH FRONT FAIRING & ROUND LED HEADLIGHT
  // ==========================================
  const noseGroup = new THREE.Group();

  const nacelleGeo = new THREE.SphereGeometry(0.44, 36, 28, 0, Math.PI * 2, 0, Math.PI * 0.72);
  const nacelleMesh = new THREE.Mesh(nacelleGeo, materials.bodyPaintMat);
  nacelleMesh.scale.set(1.15, 0.80, 0.75);
  nacelleMesh.rotation.z = -Math.PI / 2 + 0.32;
  nacelleMesh.position.set(1.08, 1.18, 0);
  nacelleMesh.castShadow = true;
  noseGroup.add(nacelleMesh);
  paintedMeshes.push(nacelleMesh);

  const apronGeo = new THREE.CylinderGeometry(0.32, 0.45, 0.85, 32, 1, false, -Math.PI * 0.42, Math.PI * 0.84);
  const apronL = new THREE.Mesh(apronGeo, materials.bodyPaintMat);
  apronL.rotation.z = -0.32;
  apronL.position.set(0.92, 1.05, 0.16);
  apronL.scale.set(0.75, 1.0, 0.82);
  apronL.castShadow = true;
  noseGroup.add(apronL);
  paintedMeshes.push(apronL);

  const apronR = new THREE.Mesh(apronGeo, materials.bodyPaintMat);
  apronR.rotation.z = -0.32;
  apronR.position.set(0.92, 1.05, -0.16);
  apronR.scale.set(0.75, 1.0, 0.82);
  apronR.castShadow = true;
  noseGroup.add(apronR);
  paintedMeshes.push(apronR);

  const intakeGeo = new THREE.CylinderGeometry(0.08, 0.12, 0.28, 20);
  const intakeMesh = new THREE.Mesh(intakeGeo, materials.darkTrimMat);
  intakeMesh.rotation.z = Math.PI / 2;
  intakeMesh.position.set(1.26, 0.94, 0);
  intakeMesh.scale.set(0.5, 1.0, 0.8);
  noseGroup.add(intakeMesh);

  // Round Headlight Group
  const roundHeadlightGroup = new THREE.Group();
  roundHeadlightGroup.position.set(1.26, 1.14, 0);

  const bezelGeo = new THREE.TorusGeometry(0.165, 0.020, 20, 36);
  const bezelMesh = new THREE.Mesh(bezelGeo, materials.chromeMat);
  bezelMesh.rotation.y = Math.PI / 2;
  roundHeadlightGroup.add(bezelMesh);

  const reflectorGeo = new THREE.CylinderGeometry(0.155, 0.08, 0.08, 32, 1, true);
  const reflectorMesh = new THREE.Mesh(reflectorGeo, materials.chromeMat);
  reflectorMesh.rotation.z = Math.PI / 2;
  reflectorMesh.position.set(-0.02, 0, 0);
  roundHeadlightGroup.add(reflectorMesh);

  const haloGeo = new THREE.TorusGeometry(0.135, 0.013, 16, 36);
  const haloMesh = new THREE.Mesh(haloGeo, materials.haloRingMat);
  haloMesh.rotation.y = Math.PI / 2;
  roundHeadlightGroup.add(haloMesh);

  const coreGeo = new THREE.SphereGeometry(0.065, 24, 16);
  const coreMesh = new THREE.Mesh(coreGeo, materials.roundLedCoreMat);
  coreMesh.position.set(0.02, 0, 0);
  roundHeadlightGroup.add(coreMesh);

  const lensDomeGeo = new THREE.SphereGeometry(0.162, 32, 24, 0, Math.PI * 2, 0, Math.PI / 2);
  const lensDome = new THREE.Mesh(lensDomeGeo, materials.clearLensMat);
  lensDome.rotation.z = -Math.PI / 2;
  lensDome.position.set(0.02, 0, 0);
  roundHeadlightGroup.add(lensDome);

  const headlightBeam = new THREE.SpotLight(0xf0f9ff, headlightOn ? 4.5 : 0, 14, Math.PI / 5, 0.35, 1.2);
  headlightBeam.position.set(1.28, 1.14, 0);
  const beamTarget = new THREE.Object3D();
  beamTarget.position.set(8.0, 0.2, 0);
  scooterGroup.add(beamTarget);
  headlightBeam.target = beamTarget;
  headlightBeam.castShadow = true;
  scooterGroup.add(headlightBeam);

  noseGroup.add(roundHeadlightGroup);

  const turnGeo = new THREE.CylinderGeometry(0.035, 0.045, 0.16, 16);
  const turnL = new THREE.Mesh(turnGeo, materials.amberSignalMat);
  turnL.rotation.z = -0.35;
  turnL.rotation.x = 0.45;
  turnL.position.set(1.10, 1.24, 0.28);
  const turnR = new THREE.Mesh(turnGeo, materials.amberSignalMat);
  turnR.rotation.z = -0.35;
  turnR.rotation.x = -0.45;
  turnR.position.set(1.10, 1.24, -0.28);
  noseGroup.add(turnL);
  noseGroup.add(turnR);

  const legShieldGeo = new THREE.CylinderGeometry(0.28, 0.32, 0.88, 24, 1, false, 0, Math.PI);
  const legShield = new THREE.Mesh(legShieldGeo, materials.darkTrimMat);
  legShield.rotation.z = -0.32;
  legShield.rotation.y = Math.PI / 2;
  legShield.position.set(0.68, 1.08, 0);
  legShield.scale.set(0.85, 1.0, 0.95);
  noseGroup.add(legShield);

  const ignition = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.035, 16), materials.chromeMat);
  ignition.position.set(0.65, 1.18, -0.16);
  ignition.rotation.z = Math.PI / 2.5;
  noseGroup.add(ignition);

  const bagHook = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.007, 8, 16, Math.PI), materials.darkTrimMat);
  bagHook.position.set(0.63, 1.04, 0);
  bagHook.rotation.z = Math.PI / 2;
  noseGroup.add(bagHook);

  scooterGroup.add(noseGroup);

  // ==========================================
  // 4. STEP-THROUGH FRAME & COMPLETELY FLAT FLOORBOARD
  // ==========================================
  const floorGroup = new THREE.Group();

  const floorDeckGeo = new THREE.BoxGeometry(0.98, 0.07, 0.66);
  const floorDeck = new THREE.Mesh(floorDeckGeo, materials.floorboardMat);
  floorDeck.position.set(0.15, 0.52, 0);
  floorDeck.receiveShadow = true;
  floorGroup.add(floorDeck);

  for (let r = -2; r <= 2; r++) {
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.012, 0.54),
      new THREE.MeshBasicMaterial({ color: 0x05070a })
    );
    rib.position.set(0.08 + r * 0.16, 0.56, 0);
    floorGroup.add(rib);
  }

  const stepThroughPanel = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.32), materials.darkTrimMat);
  stepThroughPanel.position.set(0.12, 0.64, 0);
  floorGroup.add(stepThroughPanel);

  const lowerSkirtL = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.05), materials.darkTrimMat);
  lowerSkirtL.position.set(0.15, 0.47, 0.32);
  const lowerSkirtR = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.05), materials.darkTrimMat);
  lowerSkirtR.position.set(0.15, 0.47, -0.32);
  floorGroup.add(lowerSkirtL);
  floorGroup.add(lowerSkirtR);

  const standMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.7 });
  const centerStandL = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.44, 8), standMat);
  centerStandL.position.set(-0.1, 0.22, 0.25);
  centerStandL.rotation.z = 0.2;
  const centerStandR = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.44, 8), standMat);
  centerStandR.position.set(-0.1, 0.22, -0.25);
  centerStandR.rotation.z = 0.2;
  floorGroup.add(centerStandL);
  floorGroup.add(centerStandR);

  scooterGroup.add(floorGroup);

  // ==========================================
  // 5. MOTORCYCLE BODYWORK & EXPOSED ARCHITECTURE
  // ==========================================
  const FRONT_X = 1.05;
  const REAR_X = -1.05;
  const AXLE_Y = 0.54;

  frontWheel.position.set(FRONT_X, AXLE_Y, 0);
  frontAxleBolt.position.set(FRONT_X, AXLE_Y, 0);

  const frontFenderMotorcycle = new THREE.Mesh(
    new THREE.TorusGeometry(0.475, 0.045, 12, 48, Math.PI * 0.82),
    materials.bodyPaintMat
  );
  frontFenderMotorcycle.position.set(FRONT_X, AXLE_Y, 0);
  frontFenderMotorcycle.rotation.z = -0.09;
  frontFenderMotorcycle.scale.set(1, 1, 0.72);
  frontFenderMotorcycle.castShadow = true;
  scooterGroup.add(frontFenderMotorcycle);
  paintedMeshes.push(frontFenderMotorcycle);

  // Rear Wheel & Rear Brake
  const rearWheel = buildAlloyWheel(false, materials);
  rearWheel.position.set(REAR_X, AXLE_Y, 0);
  scooterGroup.add(rearWheel);

  const rearAxleBolt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.54, 12),
    materials.chromeMat
  );
  rearAxleBolt.rotation.x = Math.PI / 2;
  rearAxleBolt.position.set(REAR_X, AXLE_Y, 0);
  scooterGroup.add(rearAxleBolt);

  const rearHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.115, 0.28, 24),
    materials.brakeRotorMat
  );
  rearHub.rotation.x = Math.PI / 2;
  rearHub.position.set(REAR_X, AXLE_Y, -0.13);
  rearHub.castShadow = true;
  scooterGroup.add(rearHub);

  // Front Forks
  const forkGroup = new THREE.Group();
  const forkTopY = 1.27;
  const forkBottomY = 0.66;

  for (const z of [-0.14, 0.14]) {
    const upper = addCylinderBetween(
      new THREE.Vector3(FRONT_X - 0.04, forkTopY, z),
      new THREE.Vector3(FRONT_X - 0.02, forkBottomY, z),
      0.047,
      materials.chromeMat,
      20
    );
    forkGroup.add(upper);

    const lower = addCylinderBetween(
      new THREE.Vector3(FRONT_X - 0.02, forkBottomY, z),
      new THREE.Vector3(FRONT_X + 0.01, AXLE_Y, z),
      0.065,
      materials.darkTrimMat,
      20
    );
    forkGroup.add(lower);
  }
  scooterGroup.add(forkGroup);

  const tripleClampMoto = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.075, 0.42),
    materials.brushedAlloyMat
  );
  tripleClampMoto.position.set(FRONT_X - 0.03, 1.27, 0);
  tripleClampMoto.castShadow = true;
  scooterGroup.add(tripleClampMoto);

  const steeringStem = addCylinderBetween(
    new THREE.Vector3(FRONT_X - 0.03, 1.18, 0),
    new THREE.Vector3(FRONT_X - 0.12, 1.48, 0),
    0.035,
    materials.darkTrimMat
  );
  scooterGroup.add(steeringStem);

  // Fuel Tank
  const tankProfile: Array<[number, number]> = [
    [0.64, 1.08],
    [0.49, 1.27],
    [0.18, 1.39],
    [-0.20, 1.38],
    [-0.47, 1.27],
    [-0.55, 1.13],
    [-0.37, 1.04],
    [0.18, 1.00],
    [0.55, 1.02]
  ];
  const tank = makeSidePanel(tankProfile, 0.54, 0, materials.bodyPaintMat, 0.075);
  scooterGroup.add(tank);
  paintedMeshes.push(tank);

  const tankLowerProfile: Array<[number, number]> = [
    [0.52, 1.04],
    [0.22, 0.96],
    [-0.22, 0.96],
    [-0.47, 1.08],
    [-0.38, 1.17],
    [0.18, 1.14]
  ];
  const tankLower = makeSidePanel(tankLowerProfile, 0.57, 0, materials.darkTrimMat, 0.025);
  scooterGroup.add(tankLower);

  const tankSpine = new THREE.Mesh(
    new THREE.BoxGeometry(0.30, 0.025, 0.50),
    materials.brushedAlloyMat
  );
  tankSpine.position.set(0.04, 1.405, 0);
  tankSpine.rotation.z = -0.08;
  scooterGroup.add(tankSpine);

  const fuelCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.025, 24),
    materials.brushedAlloyMat
  );
  fuelCap.rotation.x = Math.PI / 2;
  fuelCap.position.set(0.04, 1.42, 0.01);
  scooterGroup.add(fuelCap);

  // Exposed Frame
  const frameGroup = new THREE.Group();
  const frameNodes = [
    [0.45, 1.08, 0.15], [-0.22, 0.98, 0.15],
    [-0.62, 0.75, 0.15], [-0.22, 0.60, 0.15],
    [0.36, 0.70, 0.15], [0.48, 1.17, 0.15],
    [0.45, 1.08, -0.15], [-0.22, 0.98, -0.15],
    [-0.62, 0.75, -0.15], [-0.22, 0.60, -0.15],
    [0.36, 0.70, -0.15], [0.48, 1.17, -0.15]
  ] as const;

  const framePairs: Array<[number, number]> = [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5],
    [5, 0], [6, 7], [7, 8], [8, 9], [9, 10],
    [10, 11], [11, 6], [0, 6], [1, 7], [2, 8],
    [3, 9], [4, 10], [5, 11]
  ];

  framePairs.forEach(([a, b]) => {
    const p1 = new THREE.Vector3(...frameNodes[a]);
    const p2 = new THREE.Vector3(...frameNodes[b]);
    frameGroup.add(addCylinderBetween(p1, p2, 0.028, materials.brushedAlloyMat, 12));
  });
  scooterGroup.add(frameGroup);

  // Subframe
  scooterGroup.add(
    addCylinderBetween(
      new THREE.Vector3(-0.25, 0.88, 0.14),
      new THREE.Vector3(-0.88, 0.96, 0.14),
      0.026,
      materials.brushedAlloyMat,
      12
    )
  );
  scooterGroup.add(
    addCylinderBetween(
      new THREE.Vector3(-0.88, 0.96, 0.14),
      new THREE.Vector3(-1.00, 0.72, 0.14),
      0.026,
      materials.brushedAlloyMat,
      12
    )
  );
  scooterGroup.add(
    addCylinderBetween(
      new THREE.Vector3(-0.25, 0.88, -0.14),
      new THREE.Vector3(-0.88, 0.96, -0.14),
      0.026,
      materials.brushedAlloyMat,
      12
    )
  );

  // Engine
  const engineGroup = new THREE.Group();
  const engineBlock = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.48, 0.44),
    materials.darkTrimMat
  );
  engineBlock.position.set(-0.03, 0.69, 0);
  engineBlock.rotation.z = -0.10;
  engineBlock.castShadow = true;
  engineGroup.add(engineBlock);

  const crankcase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.48, 28),
    materials.brushedAlloyMat
  );
  crankcase.rotation.x = Math.PI / 2;
  crankcase.position.set(-0.08, 0.58, 0);
  engineGroup.add(crankcase);

  const cylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.19, 0.40, 24),
    materials.darkTrimMat
  );
  cylinder.position.set(0.15, 0.90, 0);
  cylinder.rotation.z = -0.10;
  cylinder.castShadow = true;
  engineGroup.add(cylinder);

  for (let i = 0; i < 6; i++) {
    const fin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.195 - i * 0.004, 0.195 - i * 0.004, 0.018, 24),
      materials.brushedAlloyMat
    );
    fin.position.set(0.15 - i * 0.007, 0.76 + i * 0.055, 0);
    fin.rotation.z = -0.10;
    engineGroup.add(fin);
  }

  const cylinderHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.18, 0.42),
    materials.brushedAlloyMat
  );
  cylinderHead.position.set(0.13, 1.10, 0);
  cylinderHead.rotation.z = -0.10;
  engineGroup.add(cylinderHead);

  const sparkPlug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.13, 12),
    materials.chromeMat
  );
  sparkPlug.position.set(0.20, 1.21, 0);
  sparkPlug.rotation.z = -0.20;
  engineGroup.add(sparkPlug);
  scooterGroup.add(engineGroup);

  // Exhaust
  const intake = addCylinderBetween(
    new THREE.Vector3(0.06, 1.03, 0.18),
    new THREE.Vector3(-0.20, 0.99, 0.18),
    0.07,
    materials.darkTrimMat,
    16
  );
  scooterGroup.add(intake);

  const exhaustHeader = addCylinderBetween(
    new THREE.Vector3(0.16, 0.83, -0.20),
    new THREE.Vector3(0.38, 0.62, -0.22),
    0.045,
    materials.chromeMat,
    16
  );
  scooterGroup.add(exhaustHeader);

  const exhaustMid = addCylinderBetween(
    new THREE.Vector3(0.38, 0.62, -0.22),
    new THREE.Vector3(-0.42, 0.53, -0.23),
    0.052,
    materials.chromeMat,
    16
  );
  scooterGroup.add(exhaustMid);

  const muffler = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.075, 0.52, 24),
    materials.mufflerMat
  );
  muffler.rotation.z = Math.PI / 2;
  muffler.position.set(-0.67, 0.60, -0.23);
  muffler.rotation.y = 0.08;
  muffler.castShadow = true;
  scooterGroup.add(muffler);

  const heatShield = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.035, 0.13),
    materials.brushedAlloyMat
  );
  heatShield.position.set(-0.67, 0.69, -0.31);
  heatShield.rotation.z = 0.08;
  scooterGroup.add(heatShield);

  const exhaustTip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.035, 20),
    materials.chromeMat
  );
  exhaustTip.rotation.z = Math.PI / 2;
  exhaustTip.position.set(-0.95, 0.62, -0.23);
  scooterGroup.add(exhaustTip);

  // Swingarm & Chain
  const swingarmGroup = new THREE.Group();
  const swingarmL = new THREE.Mesh(
    new THREE.BoxGeometry(1.00, 0.075, 0.055),
    materials.darkTrimMat
  );
  swingarmL.position.set(-0.53, 0.60, 0.14);
  swingarmL.rotation.z = -0.035;
  swingarmGroup.add(swingarmL);

  const swingarmR = swingarmL.clone();
  swingarmR.position.z = -0.14;
  swingarmGroup.add(swingarmR);

  const swingPivot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.42, 20),
    materials.brushedAlloyMat
  );
  swingPivot.rotation.x = Math.PI / 2;
  swingPivot.position.set(-0.32, 0.60, 0);
  swingarmGroup.add(swingPivot);
  scooterGroup.add(swingarmGroup);

  const frontSprocket = new THREE.Mesh(
    new THREE.TorusGeometry(0.09, 0.012, 8, 24),
    materials.brushedAlloyMat
  );
  frontSprocket.position.set(-0.20, 0.57, 0.27);
  scooterGroup.add(frontSprocket);

  const rearSprocket = new THREE.Mesh(
    new THREE.TorusGeometry(0.145, 0.012, 8, 28),
    materials.brushedAlloyMat
  );
  rearSprocket.position.set(REAR_X, AXLE_Y, 0.25);
  scooterGroup.add(rearSprocket);

  const chain = new THREE.Mesh(
    new THREE.BoxGeometry(0.88, 0.028, 0.018),
    materials.darkTrimMat
  );
  chain.position.set(-0.62, 0.59, 0.27);
  chain.rotation.z = -0.035;
  scooterGroup.add(chain);

  // Rear Shock Absorber
  const rearShock = addCylinderBetween(
    new THREE.Vector3(-0.48, 0.67, 0.12),
    new THREE.Vector3(-0.70, 1.04, 0.12),
    0.035,
    materials.chromeMat,
    16
  );
  scooterGroup.add(rearShock);

  for (let i = 0; i < 9; i++) {
    const spring = new THREE.Mesh(
      new THREE.TorusGeometry(0.075, 0.009, 8, 20),
      materials.bodyPaintMat
    );
    spring.position.set(-0.48 - i * 0.024, 0.70 + i * 0.038, 0.12);
    spring.rotation.x = Math.PI / 2;
    scooterGroup.add(spring);
    paintedMeshes.push(spring);
  }

  // Seat & Cowl
  const seatProfile: Array<[number, number]> = [
    [-0.12, 1.02],
    [-0.35, 1.05],
    [-0.60, 1.05],
    [-0.86, 1.10],
    [-1.12, 1.08],
    [-1.22, 1.00],
    [-1.13, 0.94],
    [-0.88, 0.92],
    [-0.55, 0.92],
    [-0.22, 0.94]
  ];
  const seat = makeSidePanel(seatProfile, 0.46, 0, materials.seatLeatherMat, 0.065);
  scooterGroup.add(seat);

  const rearCowlProfile: Array<[number, number]> = [
    [-0.83, 0.94],
    [-1.05, 0.99],
    [-1.31, 0.98],
    [-1.42, 0.90],
    [-1.30, 0.83],
    [-1.02, 0.86]
  ];
  const rearCowl = makeSidePanel(rearCowlProfile, 0.50, 0, materials.bodyPaintMat, 0.045);
  scooterGroup.add(rearCowl);
  paintedMeshes.push(rearCowl);

  const tailLight = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, 0.16, 0.30),
    materials.taillightRedMat
  );
  tailLight.position.set(-1.38, 0.90, 0);
  tailLight.castShadow = true;
  scooterGroup.add(tailLight);

  for (const z of [-0.27, 0.27]) {
    const signal = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 16, 12),
      materials.amberSignalMat
    );
    signal.position.set(-1.29, 0.84, z);
    scooterGroup.add(signal);
  }

  const rearFender = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.045, 0.46),
    materials.darkTrimMat
  );
  rearFender.position.set(-1.16, 0.74, 0);
  rearFender.rotation.z = -0.18;
  scooterGroup.add(rearFender);

  const plateHolder = new THREE.Mesh(
    new THREE.BoxGeometry(0.035, 0.30, 0.24),
    materials.darkTrimMat
  );
  plateHolder.position.set(-1.43, 0.66, 0);
  plateHolder.rotation.z = -0.20;
  scooterGroup.add(plateHolder);

  // Front Headlight, Cowl & Indicators
  const headlightGroup = new THREE.Group();
  const headlightCowl = new THREE.Mesh(
    new THREE.SphereGeometry(0.25, 28, 20),
    materials.bodyPaintMat
  );
  headlightCowl.scale.set(0.62, 0.78, 1.18);
  headlightCowl.position.set(FRONT_X + 0.05, 1.34, 0);
  headlightCowl.castShadow = true;
  headlightGroup.add(headlightCowl);
  paintedMeshes.push(headlightCowl);

  const headlightOuter = new THREE.Mesh(
    new THREE.TorusGeometry(0.155, 0.028, 16, 40),
    materials.haloRingMat
  );
  headlightOuter.position.set(FRONT_X + 0.27, 1.34, 0);
  headlightOuter.rotation.y = Math.PI / 2;
  headlightGroup.add(headlightOuter);

  const headlightCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 24, 18),
    materials.roundLedCoreMat
  );
  headlightCore.position.set(FRONT_X + 0.275, 1.34, 0);
  headlightCore.scale.set(0.55, 1, 1);
  headlightGroup.add(headlightCore);

  const lens = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 24, 18),
    materials.clearLensMat
  );
  lens.position.set(FRONT_X + 0.30, 1.34, 0);
  lens.scale.set(0.35, 1, 1);
  headlightGroup.add(lens);

  const headlightBeamLight = new THREE.SpotLight(
    0xffffff,
    headlightOn ? 4.5 : 0,
    8,
    Math.PI / 7,
    0.55,
    1.2
  );
  headlightBeamLight.position.set(FRONT_X + 0.38, 1.34, 0);
  headlightBeamLight.target.position.set(FRONT_X + 4.0, 0.30, 0);
  headlightGroup.add(headlightBeamLight);
  headlightGroup.add(headlightBeamLight.target);
  scooterGroup.add(headlightGroup);

  const frontCowlProfile: Array<[number, number]> = [
    [0.78, 1.17],
    [0.96, 1.33],
    [1.16, 1.38],
    [1.24, 1.25],
    [1.13, 1.10],
    [0.94, 1.06]
  ];
  const frontCowl = makeSidePanel(frontCowlProfile, 0.42, 0, materials.bodyPaintMat, 0.045);
  scooterGroup.add(frontCowl);
  paintedMeshes.push(frontCowl);

  const windscreenMoto = new THREE.Mesh(
    new THREE.BoxGeometry(0.20, 0.32, 0.34),
    materials.smokedWindscreenMat
  );
  windscreenMoto.position.set(0.99, 1.50, 0);
  windscreenMoto.rotation.z = -0.18;
  scooterGroup.add(windscreenMoto);

  for (const z of [-0.30, 0.30]) {
    const indicator = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 16, 12),
      materials.amberSignalMat
    );
    indicator.position.set(1.15, 1.20, z);
    scooterGroup.add(indicator);
  }

  // Handlebars & Controls
  const handlebar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.90, 16),
    materials.chromeMat
  );
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0.90, 1.49, 0);
  scooterGroup.add(handlebar);

  for (const z of [-0.50, 0.50]) {
    const grip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.040, 0.040, 0.22, 16),
      materials.darkTrimMat
    );
    grip.rotation.x = Math.PI / 2;
    grip.position.set(0.90, 1.49, z);
    scooterGroup.add(grip);

    const mirrorStem = addCylinderBetween(
      new THREE.Vector3(0.86, 1.53, z * 0.82),
      new THREE.Vector3(0.78, 1.72, z),
      0.014,
      materials.chromeMat,
      10
    );
    scooterGroup.add(mirrorStem);

    const mirror = new THREE.Mesh(
      new THREE.SphereGeometry(0.105, 18, 12),
      materials.darkTrimMat
    );
    mirror.scale.set(0.55, 0.72, 0.32);
    mirror.position.set(0.75, 1.75, z);
    scooterGroup.add(mirror);
  }

  const instrument = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.10, 0.28),
    materials.darkTrimMat
  );
  instrument.position.set(0.80, 1.56, 0);
  instrument.rotation.z = -0.12;
  scooterGroup.add(instrument);

  const display = new THREE.Mesh(
    new THREE.BoxGeometry(0.015, 0.065, 0.20),
    materials.clearLensMat
  );
  display.position.set(0.90, 1.56, 0);
  display.rotation.z = -0.12;
  scooterGroup.add(display);

  // Foot Pegs, Stands & Badging
  for (const z of [-0.30, 0.30]) {
    const peg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.16, 16),
      materials.darkTrimMat
    );
    peg.rotation.x = Math.PI / 2;
    peg.position.set(-0.12, 0.52, z);
    scooterGroup.add(peg);
  }

  const brakePedal = addCylinderBetween(
    new THREE.Vector3(-0.05, 0.56, -0.26),
    new THREE.Vector3(0.18, 0.52, -0.36),
    0.016,
    materials.brushedAlloyMat,
    10
  );
  scooterGroup.add(brakePedal);

  const sideStand = addCylinderBetween(
    new THREE.Vector3(-0.50, 0.55, 0.18),
    new THREE.Vector3(-0.67, 0.12, 0.25),
    0.018,
    materials.brushedAlloyMat,
    10
  );
  scooterGroup.add(sideStand);

  const standFoot = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.025, 0.07),
    materials.darkTrimMat
  );
  standFoot.position.set(-0.69, 0.105, 0.25);
  scooterGroup.add(standFoot);

  const badge = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.10, 0.26),
    materials.brushedAlloyMat
  );
  badge.position.set(-0.28, 1.18, 0.29);
  badge.rotation.z = -0.12;
  scooterGroup.add(badge);

  scooterGroup.position.y = 0;

  return {
    scooterGroup,
    paintedMeshes,
    headlightHaloMesh: headlightOuter,
    headlightCoreMesh: headlightCore,
    headlightBeamLight
  };
}
