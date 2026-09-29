import * as THREE from 'three';
import { ShowroomMaterials } from './createMaterials';

/**
 * Builds a 14-inch 5-spoke cast alloy wheel with glossy treaded tire
 * positioned in the vertical XY plane with axle along Z.
 */
export function buildAlloyWheel(isFront: boolean, materials: ShowroomMaterials): THREE.Group {
  const wheel = new THREE.Group();
  const tireWidth = isFront ? 0.12 : 0.14;
  const tireRadius = isFront ? 0.42 : 0.41;

  // 1. Glossy Black Treaded Commuter Tire
  const tire = new THREE.Mesh(
    new THREE.TorusGeometry(tireRadius, tireWidth, 32, 64), 
    materials.tireRubberMat
  );
  tire.castShadow = true;
  wheel.add(tire);

  // Tire Sidewall Shoulder Rims (Left & Right)
  const sidewallGeo = new THREE.TorusGeometry(tireRadius - 0.04, 0.025, 16, 48);
  const sidewallL = new THREE.Mesh(sidewallGeo, materials.tireRubberMat);
  sidewallL.position.z = tireWidth * 0.48;
  wheel.add(sidewallL);

  const sidewallR = new THREE.Mesh(sidewallGeo, materials.tireRubberMat);
  sidewallR.position.z = -tireWidth * 0.48;
  wheel.add(sidewallR);

  // Visible Tread Pattern:
  // Center Circumferential Water Channel Groove
  const centerGroove = new THREE.Mesh(
    new THREE.TorusGeometry(tireRadius + tireWidth * 0.97, 0.007, 8, 64),
    new THREE.MeshBasicMaterial({ color: 0x020305 })
  );
  wheel.add(centerGroove);

  // Dual Lateral Circumferential Rain Sipes
  const sipeL = new THREE.Mesh(
    new THREE.TorusGeometry(tireRadius + tireWidth * 0.94, 0.004, 8, 64),
    new THREE.MeshBasicMaterial({ color: 0x020305 })
  );
  sipeL.position.z = 0.038;
  wheel.add(sipeL);

  const sipeR = new THREE.Mesh(
    new THREE.TorusGeometry(tireRadius + tireWidth * 0.94, 0.004, 8, 64),
    new THREE.MeshBasicMaterial({ color: 0x020305 })
  );
  sipeR.position.z = -0.038;
  wheel.add(sipeR);

  // 20 Directional Diagonal Tread Grooves across perimeter
  const treadPatternGroup = new THREE.Group();
  const cutGeo = new THREE.BoxGeometry(0.012, 0.045, 0.006);
  const cutMat = new THREE.MeshBasicMaterial({ color: 0x030406 });
  for (let t = 0; t < 20; t++) {
    const tAngle = (t * Math.PI * 2) / 20;
    const cutDist = tireRadius + tireWidth * 0.95;
    const cutL = new THREE.Mesh(cutGeo, cutMat);
    cutL.position.set(Math.cos(tAngle) * cutDist, Math.sin(tAngle) * cutDist, 0.032);
    cutL.rotation.z = tAngle + 0.35;
    treadPatternGroup.add(cutL);

    const cutR = new THREE.Mesh(cutGeo, cutMat);
    cutR.position.set(Math.cos(tAngle + 0.15) * cutDist, Math.sin(tAngle + 0.15) * cutDist, -0.032);
    cutR.rotation.z = tAngle - 0.35;
    treadPatternGroup.add(cutR);
  }
  wheel.add(treadPatternGroup);

  // 2. 14" 5-Spoke Cast Alloy Rim Barrel
  const rimRadius = 0.33;
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(rimRadius, rimRadius, tireWidth * 1.15, 36, 1, true), 
    materials.alloyRimMat
  );
  rim.rotation.x = Math.PI / 2;
  wheel.add(rim);

  // Outer Machined Rim Lips (Left & Right)
  const rimLipGeo = new THREE.TorusGeometry(rimRadius, 0.016, 16, 48);
  const rimLipL = new THREE.Mesh(rimLipGeo, materials.alloyRimMat);
  rimLipL.position.z = tireWidth * 0.52;
  wheel.add(rimLipL);

  const rimLipR = new THREE.Mesh(rimLipGeo, materials.alloyRimMat);
  rimLipR.position.z = -tireWidth * 0.52;
  wheel.add(rimLipR);

  // Drop-Center Rim Inner Well
  const innerWell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.27, 0.27, tireWidth * 0.95, 36, 1, true),
    materials.alloyRimMat
  );
  innerWell.rotation.x = Math.PI / 2;
  wheel.add(innerWell);

  // 3. Central Alloy Wheel Hub
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, tireWidth * 1.35, 24), 
    materials.alloyRimMat
  );
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);

  // Center Spindle Dust Cap
  const hubCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, tireWidth * 1.38, 16),
    materials.darkTrimMat
  );
  hubCap.rotation.x = Math.PI / 2;
  wheel.add(hubCap);

  // 4. Authentic 5-Spoke Cast Alloy Spokes in XY Plane
  for (let s = 0; s < 5; s++) {
    const sAngle = (s * Math.PI * 2) / 5;

    // Tapered aerodynamic main spoke
    const spoke = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.26, 0.045), 
      materials.alloyRimMat
    );
    spoke.position.set(Math.cos(sAngle) * 0.20, Math.sin(sAngle) * 0.20, 0);
    spoke.rotation.z = sAngle + Math.PI / 2;
    wheel.add(spoke);

    // Machined Chamfer Rib on Spoke Face
    const spokeRib = new THREE.Mesh(
      new THREE.BoxGeometry(0.016, 0.23, 0.008),
      materials.brushedAlloyMat
    );
    spokeRib.position.set(Math.cos(sAngle) * 0.20, Math.sin(sAngle) * 0.20, (tireWidth * 0.52) * 0.45);
    spokeRib.rotation.z = sAngle + Math.PI / 2;
    wheel.add(spokeRib);

    const spokeRibR = new THREE.Mesh(
      new THREE.BoxGeometry(0.016, 0.23, 0.008),
      materials.brushedAlloyMat
    );
    spokeRibR.position.set(Math.cos(sAngle) * 0.20, Math.sin(sAngle) * 0.20, -(tireWidth * 0.52) * 0.45);
    spokeRibR.rotation.z = sAngle + Math.PI / 2;
    wheel.add(spokeRibR);
  }

  // 5. 90-Degree Schrader Air Valve
  const valve = new THREE.Mesh(
    new THREE.CylinderGeometry(0.007, 0.007, 0.045, 8), 
    materials.chromeMat
  );
  valve.position.set(0.24, 0.06, tireWidth * 0.52);
  valve.rotation.z = Math.PI / 3;
  valve.rotation.x = 0.35;
  wheel.add(valve);

  return wheel;
}
