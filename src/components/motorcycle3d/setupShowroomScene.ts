import * as THREE from 'three';

export interface ShowroomSceneContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  contactShadow: THREE.Mesh;
}

export function setupShowroomScene(
  container: HTMLDivElement,
  initialCamPos: THREE.Vector3,
  initialCamLook: THREE.Vector3
): ShowroomSceneContext {
  const width = container.clientWidth || 800;
  const height = container.clientHeight || 540;

  // 1. Scene setup with modern automotive showroom backdrop
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0c1017);
  scene.fog = new THREE.FogExp2(0x0c1017, 0.038);

  // 2. Camera setup
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
  camera.position.copy(initialCamPos);
  camera.lookAt(initialCamLook);

  // 3. WebGL Renderer with High-Precision ACES Filmic Tone Mapping
  const renderer = new THREE.WebGLRenderer({ 
    antialias: true, 
    alpha: true, 
    powerPreference: 'high-performance' 
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  // 4. Showroom Lighting Rig
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
  scene.add(ambientLight);

  // Main Overhead Softbox Light
  const overheadLight = new THREE.DirectionalLight(0xfffdfa, 2.0);
  overheadLight.position.set(2, 8, 4);
  overheadLight.castShadow = true;
  overheadLight.shadow.mapSize.width = 2048;
  overheadLight.shadow.mapSize.height = 2048;
  overheadLight.shadow.camera.near = 0.5;
  overheadLight.shadow.camera.far = 25;
  overheadLight.shadow.camera.left = -5;
  overheadLight.shadow.camera.right = 5;
  overheadLight.shadow.camera.top = 5;
  overheadLight.shadow.camera.bottom = -5;
  overheadLight.shadow.bias = -0.0003;
  scene.add(overheadLight);

  // Side Profile Rim Light
  const rightRimLight = new THREE.DirectionalLight(0xf8fafc, 1.6);
  rightRimLight.position.set(0, 3, -6);
  scene.add(rightRimLight);

  const leftRimLight = new THREE.DirectionalLight(0xf8fafc, 1.4);
  leftRimLight.position.set(0, 3, 6);
  scene.add(leftRimLight);

  // Warm underfloor accent bounce
  const groundBounce = new THREE.DirectionalLight(0xd97706, 0.5);
  groundBounce.position.set(0, -2, 0);
  scene.add(groundBounce);

  // 5. Showroom Floor & Contact Shadow
  const floorGeo = new THREE.PlaneGeometry(36, 36);
  const floorMat = new THREE.MeshStandardMaterial({ 
    color: 0x070a10, 
    roughness: 0.55, 
    metalness: 0.35 
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = 0;
  floorMesh.receiveShadow = true;
  scene.add(floorMesh);

  // Polished circular showroom pedestal ring
  const pedestalRing = new THREE.Mesh(
    new THREE.RingGeometry(2.6, 2.68, 64),
    new THREE.MeshBasicMaterial({ color: 0x334155, side: THREE.DoubleSide })
  );
  pedestalRing.rotation.x = -Math.PI / 2;
  pedestalRing.position.y = 0.005;
  scene.add(pedestalRing);

  const innerDottedRing = new THREE.Mesh(
    new THREE.RingGeometry(1.6, 1.63, 48),
    new THREE.MeshBasicMaterial({ color: 0x1e293b, side: THREE.DoubleSide })
  );
  innerDottedRing.rotation.x = -Math.PI / 2;
  innerDottedRing.position.y = 0.006;
  scene.add(innerDottedRing);

  // Soft contact shadow disc under tires & chassis
  const shadowDiscGeo = new THREE.CircleGeometry(1.9, 32);
  const shadowDiscMat = new THREE.MeshBasicMaterial({ 
    color: 0x020408, 
    transparent: true, 
    opacity: 0.7 
  });
  const contactShadow = new THREE.Mesh(shadowDiscGeo, shadowDiscMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.set(0, 0.003, 0);
  contactShadow.scale.set(1.45, 0.48, 1);
  scene.add(contactShadow);

  return {
    scene,
    camera,
    renderer,
    contactShadow
  };
}
