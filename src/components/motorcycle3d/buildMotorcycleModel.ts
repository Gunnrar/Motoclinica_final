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
 * Recursively tags an Object3D hierarchy with a partId identifier in userData.
 * Enables interactive raycast part selection in the 3D showroom.
 */
function tagPart<T extends THREE.Object3D>(obj: T, partId: string): T {
  obj.userData = { ...obj.userData, partId };
  obj.traverse((child) => {
    child.userData = { ...child.userData, partId };
  });
  return obj;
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
  // MOTORCYCLE BODYWORK & EXPOSED ARCHITECTURE
  // ==========================================
  const FRONT_X = 1.05;
  const REAR_X = -1.05;
  const AXLE_Y = 0.54;

  // ==========================================
  // 1. FRONT WHEEL & BRAKE ASSEMBLY
  // ==========================================
  const frontWheel = tagPart(buildAlloyWheel(true, materials), 'front_wheel');
  frontWheel.position.set(FRONT_X, AXLE_Y, 0);
  scooterGroup.add(frontWheel);

  const frontAxleBolt = tagPart(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.42, 12),
      materials.chromeMat
    ),
    'front_wheel'
  );
  frontAxleBolt.rotation.x = Math.PI / 2;
  frontAxleBolt.position.set(FRONT_X, AXLE_Y, 0);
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
  discGroup.position.set(FRONT_X, AXLE_Y, -0.09);
  scooterGroup.add(tagPart(discGroup, 'front_brake'));

  // Nissin Hydraulic Caliper
  const caliper = tagPart(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.16, 0.09),
      materials.caliperMat
    ),
    'front_brake'
  );
  caliper.position.set(FRONT_X + 0.10, AXLE_Y + 0.13, -0.11);
  caliper.rotation.z = -0.42;
  scooterGroup.add(caliper);

  // Front Mudguard Fender (motorcycle-style hugger)
  const frontFenderMotorcycle = tagPart(
    new THREE.Mesh(
      new THREE.TorusGeometry(0.475, 0.045, 12, 48, Math.PI * 0.82),
      materials.bodyPaintMat
    ),
    'front_wheel'
  );
  frontFenderMotorcycle.position.set(FRONT_X, AXLE_Y, 0);
  frontFenderMotorcycle.rotation.z = -0.09;
  frontFenderMotorcycle.scale.set(1, 1, 0.72);
  frontFenderMotorcycle.castShadow = true;
  scooterGroup.add(frontFenderMotorcycle);
  paintedMeshes.push(frontFenderMotorcycle);

  // ==========================================
  // 2. REAR WHEEL & REAR BRAKE
  // ==========================================
  const rearWheel = tagPart(buildAlloyWheel(false, materials), 'rear_wheel');
  rearWheel.position.set(REAR_X, AXLE_Y, 0);
  scooterGroup.add(rearWheel);

  const rearAxleBolt = tagPart(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, 0.54, 12),
      materials.chromeMat
    ),
    'rear_wheel'
  );
  rearAxleBolt.rotation.x = Math.PI / 2;
  rearAxleBolt.position.set(REAR_X, AXLE_Y, 0);
  scooterGroup.add(rearAxleBolt);

  const rearHub = tagPart(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.115, 0.28, 24),
      materials.brakeRotorMat
    ),
    'rear_wheel'
  );
  rearHub.rotation.x = Math.PI / 2;
  rearHub.position.set(REAR_X, AXLE_Y, -0.13);
  rearHub.castShadow = true;
  scooterGroup.add(rearHub);

  // ==========================================
  // 3. FRONT TELESCOPIC FORKS
  // ==========================================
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
  scooterGroup.add(tagPart(forkGroup, 'front_fork'));

  const tripleClampMoto = tagPart(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.075, 0.42),
      materials.brushedAlloyMat
    ),
    'front_fork'
  );
  tripleClampMoto.position.set(FRONT_X - 0.03, 1.27, 0);
  tripleClampMoto.castShadow = true;
  scooterGroup.add(tripleClampMoto);

  const steeringStem = tagPart(
    addCylinderBetween(
      new THREE.Vector3(FRONT_X - 0.03, 1.18, 0),
      new THREE.Vector3(FRONT_X - 0.12, 1.48, 0),
      0.035,
      materials.darkTrimMat
    ),
    'front_fork'
  );
  scooterGroup.add(steeringStem);

  // ==========================================
  // 4. FUEL TANK
  // ==========================================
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
  const tank = tagPart(makeSidePanel(tankProfile, 0.54, 0, materials.bodyPaintMat, 0.075), 'fuel_tank');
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
  const tankLower = tagPart(makeSidePanel(tankLowerProfile, 0.57, 0, materials.darkTrimMat, 0.025), 'fuel_tank');
  scooterGroup.add(tankLower);

  const tankSpine = tagPart(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.30, 0.025, 0.50),
      materials.brushedAlloyMat
    ),
    'fuel_tank'
  );
  tankSpine.position.set(0.04, 1.405, 0);
  tankSpine.rotation.z = -0.08;
  scooterGroup.add(tankSpine);

  const fuelCap = tagPart(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, 0.025, 24),
      materials.brushedAlloyMat
    ),
    'fuel_tank'
  );
  fuelCap.rotation.x = Math.PI / 2;
  fuelCap.position.set(0.04, 1.42, 0.01);
  scooterGroup.add(fuelCap);

  // ==========================================
  // 5. EXPOSED FRAME (TRELLIS)
  // ==========================================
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
  scooterGroup.add(tagPart(frameGroup, 'trellis_frame'));

  // Subframe
  scooterGroup.add(
    tagPart(
      addCylinderBetween(
        new THREE.Vector3(-0.25, 0.88, 0.14),
        new THREE.Vector3(-0.88, 0.96, 0.14),
        0.026,
        materials.brushedAlloyMat,
        12
      ),
      'trellis_frame'
    )
  );
  scooterGroup.add(
    tagPart(
      addCylinderBetween(
        new THREE.Vector3(-0.88, 0.96, 0.14),
        new THREE.Vector3(-1.00, 0.72, 0.14),
        0.026,
        materials.brushedAlloyMat,
        12
      ),
      'trellis_frame'
    )
  );
  scooterGroup.add(
    tagPart(
      addCylinderBetween(
        new THREE.Vector3(-0.25, 0.88, -0.14),
        new THREE.Vector3(-0.88, 0.96, -0.14),
        0.026,
        materials.brushedAlloyMat,
        12
      ),
      'trellis_frame'
    )
  );
  scooterGroup.add(
    tagPart(
      addCylinderBetween(
        new THREE.Vector3(-0.88, 0.96, -0.14),
        new THREE.Vector3(-1.00, 0.72, -0.14),
        0.026,
        materials.brushedAlloyMat,
        12
      ),
      'trellis_frame'
    )
  );

  // ==========================================
  // 6. ENGINE
  // ==========================================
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

  const sparkPlug = tagPart(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.13, 12),
      materials.chromeMat
    ),
    'spark_plug'
  );
  sparkPlug.position.set(0.20, 1.21, 0);
  sparkPlug.rotation.z = -0.20;
  engineGroup.add(sparkPlug);
  scooterGroup.add(tagPart(engineGroup, 'engine_block'));

  // ==========================================
  // 7. EXHAUST SYSTEM
  // ==========================================
  const intake = tagPart(
    addCylinderBetween(
      new THREE.Vector3(0.06, 1.03, 0.18),
      new THREE.Vector3(-0.20, 0.99, 0.18),
      0.07,
      materials.darkTrimMat,
      16
    ),
    'engine_block'
  );
  scooterGroup.add(intake);

  const exhaustHeader = tagPart(
    addCylinderBetween(
      new THREE.Vector3(0.16, 0.83, -0.20),
      new THREE.Vector3(0.38, 0.62, -0.22),
      0.045,
      materials.chromeMat,
      16
    ),
    'exhaust_system'
  );
  scooterGroup.add(exhaustHeader);

  const exhaustMid = tagPart(
    addCylinderBetween(
      new THREE.Vector3(0.38, 0.62, -0.22),
      new THREE.Vector3(-0.42, 0.53, -0.23),
      0.052,
      materials.chromeMat,
      16
    ),
    'exhaust_system'
  );
  scooterGroup.add(exhaustMid);

  const muffler = tagPart(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.075, 0.52, 24),
      materials.mufflerMat
    ),
    'exhaust_system'
  );
  muffler.rotation.z = Math.PI / 2;
  muffler.position.set(-0.67, 0.60, -0.23);
  muffler.rotation.y = 0.08;
  muffler.castShadow = true;
  scooterGroup.add(muffler);

  const heatShield = tagPart(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.035, 0.13),
      materials.brushedAlloyMat
    ),
    'exhaust_system'
  );
  heatShield.position.set(-0.67, 0.69, -0.31);
  heatShield.rotation.z = 0.08;
  scooterGroup.add(heatShield);

  const exhaustTip = tagPart(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.035, 20),
      materials.chromeMat
    ),
    'exhaust_system'
  );
  exhaustTip.rotation.z = Math.PI / 2;
  exhaustTip.position.set(-0.95, 0.62, -0.23);
  scooterGroup.add(exhaustTip);

  // ==========================================
  // 8. SWINGARM & CHAIN DRIVE
  // ==========================================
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
  scooterGroup.add(tagPart(swingarmGroup, 'drive_assembly'));

  const frontSprocket = tagPart(
    new THREE.Mesh(
      new THREE.TorusGeometry(0.09, 0.012, 8, 24),
      materials.brushedAlloyMat
    ),
    'drive_assembly'
  );
  frontSprocket.position.set(-0.20, 0.57, 0.27);
  scooterGroup.add(frontSprocket);

  const rearSprocket = tagPart(
    new THREE.Mesh(
      new THREE.TorusGeometry(0.145, 0.012, 8, 28),
      materials.brushedAlloyMat
    ),
    'drive_assembly'
  );
  rearSprocket.position.set(REAR_X, AXLE_Y, 0.25);
  scooterGroup.add(rearSprocket);

  const chain = tagPart(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.88, 0.028, 0.018),
      materials.darkTrimMat
    ),
    'drive_assembly'
  );
  chain.position.set(-0.62, 0.59, 0.27);
  chain.rotation.z = -0.035;
  scooterGroup.add(chain);

  // ==========================================
  // 9. REAR SHOCK ABSORBER
  // ==========================================
  const rearShock = tagPart(
    addCylinderBetween(
      new THREE.Vector3(-0.48, 0.67, 0.12),
      new THREE.Vector3(-0.70, 1.04, 0.12),
      0.035,
      materials.chromeMat,
      16
    ),
    'rear_shock'
  );
  scooterGroup.add(rearShock);

  for (let i = 0; i < 9; i++) {
    const spring = tagPart(
      new THREE.Mesh(
        new THREE.TorusGeometry(0.075, 0.009, 8, 20),
        materials.bodyPaintMat
      ),
      'rear_shock'
    );
    spring.position.set(-0.48 - i * 0.024, 0.70 + i * 0.038, 0.12);
    spring.rotation.x = Math.PI / 2;
    scooterGroup.add(spring);
    paintedMeshes.push(spring);
  }

  // ==========================================
  // 10. SEAT & REAR COWL
  // ==========================================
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
  const seat = tagPart(makeSidePanel(seatProfile, 0.46, 0, materials.seatLeatherMat, 0.065), 'seat_cowl');
  scooterGroup.add(seat);

  const rearCowlProfile: Array<[number, number]> = [
    [-0.83, 0.94],
    [-1.05, 0.99],
    [-1.31, 0.98],
    [-1.42, 0.90],
    [-1.30, 0.83],
    [-1.02, 0.86]
  ];
  const rearCowl = tagPart(makeSidePanel(rearCowlProfile, 0.50, 0, materials.bodyPaintMat, 0.045), 'seat_cowl');
  scooterGroup.add(rearCowl);
  paintedMeshes.push(rearCowl);

  const tailLight = tagPart(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.16, 0.30),
      materials.taillightRedMat
    ),
    'seat_cowl'
  );
  tailLight.position.set(-1.38, 0.90, 0);
  tailLight.castShadow = true;
  scooterGroup.add(tailLight);

  for (const z of [-0.27, 0.27]) {
    const signal = tagPart(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 16, 12),
        materials.amberSignalMat
      ),
      'seat_cowl'
    );
    signal.position.set(-1.29, 0.84, z);
    scooterGroup.add(signal);
  }

  const rearFender = tagPart(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.045, 0.46),
      materials.darkTrimMat
    ),
    'seat_cowl'
  );
  rearFender.position.set(-1.16, 0.74, 0);
  rearFender.rotation.z = -0.18;
  scooterGroup.add(rearFender);

  const plateHolder = tagPart(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.035, 0.30, 0.24),
      materials.darkTrimMat
    ),
    'seat_cowl'
  );
  plateHolder.position.set(-1.43, 0.66, 0);
  plateHolder.rotation.z = -0.20;
  scooterGroup.add(plateHolder);

  // ==========================================
  // 11. FRONT HEADLIGHT, COWL & INDICATORS
  // ==========================================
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
  scooterGroup.add(tagPart(headlightGroup, 'headlight'));

  // Front Cowl Fairing
  const frontCowlProfile: Array<[number, number]> = [
    [0.78, 1.17],
    [0.96, 1.33],
    [1.16, 1.38],
    [1.24, 1.25],
    [1.13, 1.10],
    [0.94, 1.06]
  ];
  const frontCowl = tagPart(makeSidePanel(frontCowlProfile, 0.42, 0, materials.bodyPaintMat, 0.045), 'headlight');
  scooterGroup.add(frontCowl);
  paintedMeshes.push(frontCowl);

  // Smoked Windscreen
  const windscreenMoto = tagPart(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.20, 0.32, 0.34),
      materials.smokedWindscreenMat
    ),
    'headlight'
  );
  windscreenMoto.position.set(0.99, 1.50, 0);
  windscreenMoto.rotation.z = -0.18;
  scooterGroup.add(windscreenMoto);

  // Front Turn Indicators
  for (const z of [-0.30, 0.30]) {
    const indicator = tagPart(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 16, 12),
        materials.amberSignalMat
      ),
      'headlight'
    );
    indicator.position.set(1.15, 1.20, z);
    scooterGroup.add(indicator);
  }

  // ==========================================
  // 12. HANDLEBARS & CONTROLS
  // ==========================================
  const handlebar = tagPart(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.90, 16),
      materials.chromeMat
    ),
    'handlebars_controls'
  );
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0.90, 1.49, 0);
  scooterGroup.add(handlebar);

  for (const z of [-0.50, 0.50]) {
    const grip = tagPart(
      new THREE.Mesh(
        new THREE.CylinderGeometry(0.040, 0.040, 0.22, 16),
        materials.darkTrimMat
      ),
      'handlebars_controls'
    );
    grip.rotation.x = Math.PI / 2;
    grip.position.set(0.90, 1.49, z);
    scooterGroup.add(grip);

    const mirrorStem = tagPart(
      addCylinderBetween(
        new THREE.Vector3(0.86, 1.53, z * 0.82),
        new THREE.Vector3(0.78, 1.72, z),
        0.014,
        materials.chromeMat,
        10
      ),
      'handlebars_controls'
    );
    scooterGroup.add(mirrorStem);

    const mirror = tagPart(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.105, 18, 12),
        materials.darkTrimMat
      ),
      'handlebars_controls'
    );
    mirror.scale.set(0.55, 0.72, 0.32);
    mirror.position.set(0.75, 1.75, z);
    scooterGroup.add(mirror);
  }

  // Brake & Clutch Levers
  const leverL = tagPart(new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.026, 0.18), materials.brushedAlloyMat), 'handlebars_controls');
  leverL.position.set(0.95, 1.49, 0.45);
  leverL.rotation.y = 0.2;
  scooterGroup.add(leverL);

  const leverR = tagPart(new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.026, 0.18), materials.brushedAlloyMat), 'handlebars_controls');
  leverR.position.set(0.95, 1.49, -0.45);
  leverR.rotation.y = -0.2;
  scooterGroup.add(leverR);

  // Instrument Cluster
  const instrument = tagPart(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.10, 0.28),
      materials.darkTrimMat
    ),
    'handlebars_controls'
  );
  instrument.position.set(0.80, 1.56, 0);
  instrument.rotation.z = -0.12;
  scooterGroup.add(instrument);

  const display = tagPart(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.015, 0.065, 0.20),
      materials.clearLensMat
    ),
    'handlebars_controls'
  );
  display.position.set(0.90, 1.56, 0);
  display.rotation.z = -0.12;
  scooterGroup.add(display);

  // ==========================================
  // 13. FOOT PEGS, STANDS & BADGING
  // ==========================================
  for (const z of [-0.30, 0.30]) {
    const peg = tagPart(
      new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 0.16, 16),
        materials.darkTrimMat
      ),
      'trellis_frame'
    );
    peg.rotation.x = Math.PI / 2;
    peg.position.set(-0.12, 0.52, z);
    scooterGroup.add(peg);
  }

  const brakePedal = tagPart(
    addCylinderBetween(
      new THREE.Vector3(-0.05, 0.56, -0.26),
      new THREE.Vector3(0.18, 0.52, -0.36),
      0.016,
      materials.brushedAlloyMat,
      10
    ),
    'trellis_frame'
  );
  scooterGroup.add(brakePedal);

  const sideStand = tagPart(
    addCylinderBetween(
      new THREE.Vector3(-0.50, 0.55, 0.18),
      new THREE.Vector3(-0.67, 0.12, 0.25),
      0.018,
      materials.brushedAlloyMat,
      10
    ),
    'trellis_frame'
  );
  scooterGroup.add(sideStand);

  const standFoot = tagPart(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.025, 0.07),
      materials.darkTrimMat
    ),
    'trellis_frame'
  );
  standFoot.position.set(-0.69, 0.105, 0.25);
  scooterGroup.add(standFoot);

  const badge = tagPart(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.10, 0.26),
      materials.brushedAlloyMat
    ),
    'fuel_tank'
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
