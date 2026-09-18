import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { 
  RotateCcw, 
  Play, 
  Pause, 
  Eye, 
  Sun, 
  Sparkles, 
  Compass, 
  CheckCircle2, 
  ChevronRight,
  Info,
  Layers,
  Lightbulb,
  Video,
  ExternalLink,
  X
} from 'lucide-react';

export interface ShowroomFeature {
  id: string;
  name: string;
  category: 'Body' | 'Lighting' | 'Chassis' | 'Ergonomics' | 'Performance';
  tagline: string;
  description: string;
  specs: string;
  cameraPreset: 'side_profile_right' | 'side_profile_left' | 'front_three_quarter' | 'rear_three_quarter' | 'front_fascia';
}

export const HONDA_CLICK_FEATURES: ShowroomFeature[] = [
  {
    id: 'round_led_headlight',
    name: 'Round LED Headlight & Front Fairing',
    category: 'Lighting',
    tagline: 'High-intensity circular projector with crystalline LED halo DRL ring',
    description: 'Distinctive round LED projector headlight cleanly recessed into the sculpted front nose fairing. Features an illuminated outer daylight running ring (DRL) and high-power central beam for optimal night-time visibility on Philippine urban roadways.',
    specs: 'Dual-Intensity LED Projector | Circular Halo Ring | Integrated Amber Indicators',
    cameraPreset: 'front_fascia'
  },
  {
    id: 'small_windscreen',
    name: 'Aerodynamic Smoked Windscreen',
    category: 'Body',
    tagline: 'Streamlined acrylic visor mounted above the front headlight cowl',
    description: 'Compact tinted mini-windscreen positioned directly over the handlebar cowling. Deflects headwind buffeting up and over the digital LCD instrument console while preserving the aggressive urban silhouette.',
    specs: 'Smoked Polycarbonate Material | Low-Drag Angle | Vibration-Damped Mounts',
    cameraPreset: 'front_three_quarter'
  },
  {
    id: 'flat_floorboard',
    name: 'Step-Through Frame & Flat Floorboard',
    category: 'Ergonomics',
    tagline: 'Completely flat commuter footdeck with dark textured polymer decking',
    description: 'Signature Honda Click commuter step-through architecture. Provides a completely flat floorboard between the inner leg shield and the seat base, ensuring ample rider foot movement and generous space for grocery bags or cargo.',
    specs: 'Underbone High-Tensile Steel Frame | Anti-Slip Textured Deck | Zero Central Tunnel Hump',
    cameraPreset: 'side_profile_left'
  },
  {
    id: 'continuous_bodywork',
    name: 'Single Continuous Body Panels (Matte Red)',
    category: 'Body',
    tagline: 'Full exterior fairing with dark gray/black lower accent trim',
    description: 'Fully finished exterior with unbroken painted bodywork sweeping from the aerodynamic front apron across the side skirts to the sharp, upswept rear tail. Zero exposed mechanical internals or raw engine cuts — clean showroom perfection.',
    specs: 'Matte Sport Red Finish | Satin Black Lower Skirts | 3D Chrome Click Emblems',
    cameraPreset: 'side_profile_right'
  },
  {
    id: 'contoured_seat',
    name: 'Single Seat with Slight Rear Hump',
    category: 'Ergonomics',
    tagline: 'Ergonomic dual-level rider saddle with passenger elevation step',
    description: 'Single-piece contoured commuter saddle wrapped in textured black leatherette. Features a slight rear pillion hump/step providing lumbar support for the rider while elevating the passenger for better forward road vision.',
    specs: '769mm Seat Height | 18-Liter Under-Seat Storage | Integrated Rear Grab Rail',
    cameraPreset: 'side_profile_right'
  },
  {
    id: 'front_telescopic_fork',
    name: 'Front Telescopic Fork & Disc Brake',
    category: 'Chassis',
    tagline: 'Hydraulic front fork with 14-inch alloy wheel and 190mm drilled rotor',
    description: 'Sturdy front telescopic suspension paired with a 14-inch 5-spoke Y-pattern cast alloy wheel and 190mm drilled stainless steel disc brake. The front mudguard fender is painted in matching matte red, closely hugging the 80/90-14 tire.',
    specs: '26° Rake Angle | Single-Piston Nissin Caliper | 14" Cast Alloy Rim (80/90-14)',
    cameraPreset: 'front_three_quarter'
  },
  {
    id: 'rear_single_shock',
    name: 'Rear Single Shock Absorber',
    category: 'Chassis',
    tagline: 'Authentic Click 125i single coil-over shock absorber on the left side',
    description: 'True to factory Honda Click 125i specification, the rear suspension utilizes a single coil-over shock absorber positioned exclusively on the left swingarm. Features a wound coil spring and hydraulic damper tuned for urban road absorption.',
    specs: 'Left-Side Offset Unit | Single Coil-Over Damper | Enclosed CVT Unit Swingarm',
    cameraPreset: 'side_profile_left'
  },
  {
    id: 'exhaust_muffler',
    name: 'Right-Side Sport Exhaust Muffler',
    category: 'Performance',
    tagline: 'Upswept exhaust silencer with brushed-metal thermal heat shield',
    description: 'Positioned neatly along the right rear swingarm, the sport exhaust system features a curved stainless header pipe entering a satin black silencer canister, shielded by a high-contrast brushed-metal thermal protector guard.',
    specs: 'Stainless Steel Header | Brushed Alloy Heat Shield | Integrated Catalytic Core',
    cameraPreset: 'side_profile_right'
  }
];

interface Motorcycle3DLabProps {
  onOpenFixCard?: (cardId: number) => void;
}

export const Motorcycle3DLab: React.FC<Motorcycle3DLabProps> = ({ onOpenFixCard }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedFeatureId, setSelectedFeatureId] = useState<string>('continuous_bodywork');
  const [isRotating, setIsRotating] = useState<boolean>(false);
  const [headlightOn, setHeadlightOn] = useState<boolean>(true);
  const [bodyColor, setBodyColor] = useState<'matte_red' | 'pearl_white' | 'matte_black'>('matte_red');
  const [cameraPreset, setCameraPreset] = useState<'side_profile_right' | 'side_profile_left' | 'front_three_quarter' | 'rear_three_quarter' | 'front_fascia'>('side_profile_right');
  const [showFeaturePins, setShowFeaturePins] = useState<boolean>(true);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState<boolean>(false);

  // Three.js instances refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const scooterGroupRef = useRef<THREE.Group | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);
  
  // Lighting and Material refs for dynamic interaction
  const headlightBeamLightRef = useRef<THREE.SpotLight | null>(null);
  const headlightHaloMeshRef = useRef<THREE.Mesh | null>(null);
  const headlightCoreMeshRef = useRef<THREE.Mesh | null>(null);
  const paintedMeshesRef = useRef<THREE.Mesh[]>([]);

  // Drag-to-rotate state
  const isDraggingRef = useRef<boolean>(false);
  const previousMousePosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const cameraTargetPosRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0.85, -3.4)); // Default side profile (Right side)
  const cameraLookAtRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0.72, 0));

  const activeFeature = HONDA_CLICK_FEATURES.find(f => f.id === selectedFeatureId) || HONDA_CLICK_FEATURES[3];

  // Camera presets map
  const CAMERA_POSITIONS: { [key: string]: { pos: THREE.Vector3; look: THREE.Vector3 } } = {
    // Exact right side profile view (showing muffler, disc brake, continuous body, flat floorboard)
    side_profile_right: {
      pos: new THREE.Vector3(0.0, 0.82, -3.3),
      look: new THREE.Vector3(0.0, 0.72, 0)
    },
    // Exact left side profile view (showing single shock absorber, enclosed CVT swingarm, flat floorboard)
    side_profile_left: {
      pos: new THREE.Vector3(0.0, 0.82, 3.3),
      look: new THREE.Vector3(0.0, 0.72, 0)
    },
    // Front 3/4 Showroom perspective (showing round headlight, windscreen, front fairing, handlebars)
    front_three_quarter: {
      pos: new THREE.Vector3(2.4, 1.15, -2.4),
      look: new THREE.Vector3(0.3, 0.78, 0)
    },
    // Rear 3/4 Showroom perspective (showing seat hump, rear grab rail, exhaust, rear wheel)
    rear_three_quarter: {
      pos: new THREE.Vector3(-2.5, 1.1, -2.2),
      look: new THREE.Vector3(-0.4, 0.75, 0)
    },
    // Direct frontal fascia view (round LED headlight, windscreen, dual mirrors)
    front_fascia: {
      pos: new THREE.Vector3(2.9, 0.95, 0),
      look: new THREE.Vector3(0.8, 0.9, 0)
    }
  };

  // Change camera position smoothly
  const applyCameraPreset = (preset: 'side_profile_right' | 'side_profile_left' | 'front_three_quarter' | 'rear_three_quarter' | 'front_fascia') => {
    setCameraPreset(preset);
    const target = CAMERA_POSITIONS[preset];
    if (target) {
      cameraTargetPosRef.current.copy(target.pos);
      cameraLookAtRef.current.copy(target.look);
    }
  };

  // Build the complete finished scooter 3D model
  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 540;

    // 1. Scene setup with modern automotive showroom backdrop
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x0c1017);
    scene.fog = new THREE.FogExp2(0x0c1017, 0.038);

    // 2. Camera setup - Side Profile default
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    const initialCam = CAMERA_POSITIONS['side_profile_right'];
    camera.position.copy(initialCam.pos);
    camera.lookAt(initialCam.look);
    cameraRef.current = camera;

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
    rendererRef.current = renderer;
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

    // Side Profile Rim Light (Crisp edge illumination along the body contours)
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

    // Soft contact shadow disc under tires & floorboard
    const shadowDiscGeo = new THREE.CircleGeometry(1.9, 32);
    const shadowDiscMat = new THREE.MeshBasicMaterial({ 
      color: 0x020408, 
      transparent: true, 
      opacity: 0.7 
    });
    const contactShadow = new THREE.Mesh(shadowDiscGeo, shadowDiscMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(-0.1, 0.003, 0);
    contactShadow.scale.set(1.15, 0.5, 1);
    scene.add(contactShadow);

    // Master Scooter Assembly Group
    const scooterGroup = new THREE.Group();
    scene.add(scooterGroup);
    scooterGroupRef.current = scooterGroup;

    // ==========================================
    // HONDA CLICK 125i OEM SHOWROOM MATERIALS
    // ==========================================
    // Solid matte red for main body panels (front fairing, side covers, rear tail section)
    const panelColor = bodyColor === 'matte_red' ? 0xd32f2f : bodyColor === 'pearl_white' ? 0xf8fafc : 0x18181b;
    const bodyPaintMat = new THREE.MeshStandardMaterial({ 
      color: panelColor, 
      roughness: 0.48, // Authentic automotive solid matte red finish
      metalness: 0.10,
    });

    // Matte black or dark gray for frame, floorboard, and mechanical components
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

    // 5-Spoke Cast alloy wheels in dark graphite
    const alloyRimMat = new THREE.MeshStandardMaterial({ 
      color: 0x242833, 
      roughness: 0.38, 
      metalness: 0.82 
    });

    // Glossy black tires with visible tread pattern
    const tireRubberMat = new THREE.MeshStandardMaterial({ 
      color: 0x090a0d, 
      roughness: 0.28, // Glossy black finish as requested
      metalness: 0.16 
    });

    const brushedAlloyMat = new THREE.MeshStandardMaterial({ 
      color: 0x94a3b8, 
      roughness: 0.32, 
      metalness: 0.88 
    });

    // Silver/chrome ONLY on small functional details: exhaust tip, mirror stalks, fork tubes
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
    }); // Nissin anodized caliper

    // Cylindrical exhaust muffler canister (solid matte black)
    const mufflerMat = new THREE.MeshStandardMaterial({ 
      color: 0x14161a, 
      roughness: 0.78, 
      metalness: 0.25 
    });

    // Aerodynamic small smoked windscreen
    const smokedWindscreenMat = new THREE.MeshPhysicalMaterial({ 
      color: 0x0f172a, 
      roughness: 0.12, 
      metalness: 0.08, 
      transparent: true, 
      opacity: 0.78, 
      transmission: 0.72 
    });

    // Clear crystalline curved headlight dome lens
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
    headlightCoreMeshRef.current = new THREE.Mesh(new THREE.BufferGeometry(), roundLedCoreMat);

    const haloRingMat = new THREE.MeshStandardMaterial({ 
      color: 0x38bdf8, 
      emissive: headlightOn ? 0x0284c7 : 0x0f172a, 
      emissiveIntensity: headlightOn ? 2.0 : 0.05, 
      roughness: 0.2 
    });
    headlightHaloMeshRef.current = new THREE.Mesh(new THREE.BufferGeometry(), haloRingMat);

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

    paintedMeshesRef.current = [];

    // ==========================================
    // HELPER: 14-INCH 5-SPOKE ALLOY WHEEL & GLOSSY TREADED TIRE
    // ==========================================
    // Wheels sit vertically in XY plane, rolling forward along X axis with axle along Z axis.
    const buildAlloyWheel = (isFront: boolean) => {
      const wheel = new THREE.Group();
      const tireWidth = isFront ? 0.12 : 0.14;
      const tireRadius = isFront ? 0.42 : 0.41;

      // 1. Glossy Black Treaded Commuter Tire
      const tire = new THREE.Mesh(
        new THREE.TorusGeometry(tireRadius, tireWidth, 32, 64), 
        tireRubberMat
      );
      tire.castShadow = true;
      wheel.add(tire);

      // Tire Sidewall Shoulder Rims (Left & Right)
      const sidewallGeo = new THREE.TorusGeometry(tireRadius - 0.04, 0.025, 16, 48);
      const sidewallL = new THREE.Mesh(sidewallGeo, tireRubberMat);
      sidewallL.position.z = tireWidth * 0.48;
      wheel.add(sidewallL);

      const sidewallR = new THREE.Mesh(sidewallGeo, tireRubberMat);
      sidewallR.position.z = -tireWidth * 0.48;
      wheel.add(sidewallR);

      // Visible Tread Pattern:
      // (a) Deep Center Circumferential Water Channel Groove
      const centerGroove = new THREE.Mesh(
        new THREE.TorusGeometry(tireRadius + tireWidth * 0.97, 0.007, 8, 64),
        new THREE.MeshBasicMaterial({ color: 0x020305 })
      );
      wheel.add(centerGroove);

      // (b) Dual Lateral Circumferential Rain Sipes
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

      // (c) 20 Directional Diagonal Tread Grooves across perimeter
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
        alloyRimMat
      );
      rim.rotation.x = Math.PI / 2;
      wheel.add(rim);

      // Outer Machined Rim Lips (Left & Right)
      const rimLipGeo = new THREE.TorusGeometry(rimRadius, 0.016, 16, 48);
      const rimLipL = new THREE.Mesh(rimLipGeo, alloyRimMat);
      rimLipL.position.z = tireWidth * 0.52;
      wheel.add(rimLipL);

      const rimLipR = new THREE.Mesh(rimLipGeo, alloyRimMat);
      rimLipR.position.z = -tireWidth * 0.52;
      wheel.add(rimLipR);

      // Drop-Center Rim Inner Well
      const innerWell = new THREE.Mesh(
        new THREE.CylinderGeometry(0.27, 0.27, tireWidth * 0.95, 36, 1, true),
        alloyRimMat
      );
      innerWell.rotation.x = Math.PI / 2;
      wheel.add(innerWell);

      // 3. Central Alloy Wheel Hub
      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, tireWidth * 1.35, 24), 
        alloyRimMat
      );
      hub.rotation.x = Math.PI / 2;
      wheel.add(hub);

      // Center Spindle Dust Cap
      const hubCap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, tireWidth * 1.38, 16),
        darkTrimMat
      );
      hubCap.rotation.x = Math.PI / 2;
      wheel.add(hubCap);

      // 4. Authentic 5-Spoke Cast Alloy Spokes in XY Plane
      for (let s = 0; s < 5; s++) {
        const sAngle = (s * Math.PI * 2) / 5;

        // Tapered aerodynamic main spoke
        const spoke = new THREE.Mesh(
          new THREE.BoxGeometry(0.04, 0.26, 0.045), 
          alloyRimMat
        );
        spoke.position.set(Math.cos(sAngle) * 0.20, Math.sin(sAngle) * 0.20, 0);
        spoke.rotation.z = sAngle + Math.PI / 2;
        wheel.add(spoke);

        // Machined Chamfer Rib on Spoke Face
        const spokeRib = new THREE.Mesh(
          new THREE.BoxGeometry(0.016, 0.23, 0.008),
          brushedAlloyMat
        );
        spokeRib.position.set(Math.cos(sAngle) * 0.20, Math.sin(sAngle) * 0.20, (tireWidth * 0.52) * 0.45);
        spokeRib.rotation.z = sAngle + Math.PI / 2;
        wheel.add(spokeRib);

        const spokeRibR = new THREE.Mesh(
          new THREE.BoxGeometry(0.016, 0.23, 0.008),
          brushedAlloyMat
        );
        spokeRibR.position.set(Math.cos(sAngle) * 0.20, Math.sin(sAngle) * 0.20, -(tireWidth * 0.52) * 0.45);
        spokeRibR.rotation.z = sAngle + Math.PI / 2;
        wheel.add(spokeRibR);
      }

      // 5. 90-Degree Brass/Chrome Schrader Air Valve
      const valve = new THREE.Mesh(
        new THREE.CylinderGeometry(0.007, 0.007, 0.045, 8), 
        chromeMat
      );
      valve.position.set(0.24, 0.06, tireWidth * 0.52);
      valve.rotation.z = Math.PI / 3;
      valve.rotation.x = 0.35;
      wheel.add(valve);

      return wheel;
    };

    // ==========================================
    // 1. FRONT WHEEL, TELESCOPIC FORK & HYDRAULIC DISC BRAKE
    // ==========================================
    // Wheelbase ~1,280mm (Click 125i specification)
    // Front wheel center at (1.48, 0.54, 0) -> outer tire radius = 0.42 + 0.12 = 0.54, bottom exactly touches floor at y=0
    const frontWheel = buildAlloyWheel(true);
    frontWheel.position.set(1.48, 0.54, 0);
    scooterGroup.add(frontWheel);

    // Front Wheel Spindle Axle Bolt
    const frontAxleBolt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.42, 12),
      chromeMat
    );
    frontAxleBolt.rotation.x = Math.PI / 2;
    frontAxleBolt.position.set(1.48, 0.54, 0);
    scooterGroup.add(frontAxleBolt);

    // Front 190mm Drilled Rotor (Mounted on Right Side (-Z) of front wheel, in XY plane)
    const discGroup = new THREE.Group();
    const rotorPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.016, 32), 
      brakeRotorMat
    );
    rotorPlate.rotation.x = Math.PI / 2;
    discGroup.add(rotorPlate);

    // Inner rotor mounting bolts
    for (let b = 0; b < 4; b++) {
      const bAngle = (b * Math.PI * 2) / 4;
      const bolt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.022, 6), 
        chromeMat
      );
      bolt.position.set(Math.cos(bAngle) * 0.13, Math.sin(bAngle) * 0.13, 0.01);
      bolt.rotation.x = Math.PI / 2;
      discGroup.add(bolt);
    }
    discGroup.position.set(1.48, 0.54, -0.09);
    scooterGroup.add(discGroup);

    // Nissin Hydraulic Caliper (Single Piston, angled along fork angle, gripping rotor)
    const caliper = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.16, 0.09), 
      caliperMat
    );
    caliper.position.set(1.58, 0.67, -0.11);
    caliper.rotation.z = -0.42;
    scooterGroup.add(caliper);

    // Telescopic Front Fork Assembly (26° Rake Angle)
    const forkAssembly = new THREE.Group();
    const forkAngle = -0.42;

    // Chrome Upper Stanchions
    const forkTubeL = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.35, 16), chromeMat);
    forkTubeL.position.set(0, 0, 0.18);
    const forkTubeR = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.35, 16), chromeMat);
    forkTubeR.position.set(0, 0, -0.18);

    // Dark Alloy Lower Fork Sliders
    const forkSliderL = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.62, 16), alloyRimMat);
    forkSliderL.position.set(0, -0.38, 0.18);
    const forkSliderR = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.62, 16), alloyRimMat);
    forkSliderR.position.set(0, -0.38, -0.18);

    // Triple Tree Steering Clamp
    const tripleClamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.44), darkTrimMat);
    tripleClamp.position.set(0, 0.56, 0);

    forkAssembly.add(forkTubeL);
    forkAssembly.add(forkTubeR);
    forkAssembly.add(forkSliderL);
    forkAssembly.add(forkSliderR);
    forkAssembly.add(tripleClamp);

    forkAssembly.rotation.z = forkAngle;
    forkAssembly.position.set(1.28, 0.94, 0);
    scooterGroup.add(forkAssembly);

    // Front Mudguard Fender (Smooth, curved automotive fender closely hugging front tire arc)
    const frontFenderGroup = new THREE.Group();
    frontFenderGroup.position.set(1.48, 0.54, 0);

    // Smooth curved fender shell
    const frontFenderGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.19, 48, 1, true, Math.PI * 0.62, Math.PI * 0.74);
    const frontFender = new THREE.Mesh(frontFenderGeo, bodyPaintMat);
    frontFender.rotation.x = Math.PI / 2;
    frontFender.castShadow = true;
    frontFenderGroup.add(frontFender);
    paintedMeshesRef.current.push(frontFender);

    // Rolled outer edge bead on fender (Left and Right)
    const fenderBeadGeo = new THREE.TorusGeometry(0.56, 0.012, 16, 48, Math.PI * 0.74);
    const fenderBeadL = new THREE.Mesh(fenderBeadGeo, bodyPaintMat);
    fenderBeadL.position.z = 0.095;
    fenderBeadL.rotation.z = Math.PI * 0.62;
    frontFenderGroup.add(fenderBeadL);
    paintedMeshesRef.current.push(fenderBeadL);

    const fenderBeadR = new THREE.Mesh(fenderBeadGeo, bodyPaintMat);
    fenderBeadR.position.z = -0.095;
    fenderBeadR.rotation.z = Math.PI * 0.62;
    frontFenderGroup.add(fenderBeadR);
    paintedMeshesRef.current.push(fenderBeadR);

    // Fender side mounts connecting to lower fork sliders
    const fenderMountL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.02), darkTrimMat);
    fenderMountL.position.set(-0.06, 0.32, 0.12);
    fenderMountL.rotation.z = -0.42;
    frontFenderGroup.add(fenderMountL);

    const fenderMountR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.02), darkTrimMat);
    fenderMountR.position.set(-0.06, 0.32, -0.12);
    fenderMountR.rotation.z = -0.42;
    frontFenderGroup.add(fenderMountR);

    scooterGroup.add(frontFenderGroup);

    // ==========================================
    // 2. COCKPIT, HANDLEBARS & SMALL SMOKED WINDSCREEN
    // ==========================================
    const barGroup = new THREE.Group();

    // Riser Stem
    const barStem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.38, 16), darkTrimMat);
    barStem.position.set(0, 0.16, 0);
    barGroup.add(barStem);

    // Handlebar Crossbar
    const barCross = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.22, 20), darkTrimMat);
    barCross.rotation.x = Math.PI / 2;
    barCross.position.set(-0.03, 0.32, 0);
    barGroup.add(barCross);

    // Ergonomic Textured Rubber Hand Grips
    const gripGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.22, 16);
    const gripL = new THREE.Mesh(gripGeo, tireRubberMat);
    gripL.rotation.x = Math.PI / 2;
    gripL.position.set(-0.03, 0.32, 0.54);
    const gripR = new THREE.Mesh(gripGeo, tireRubberMat);
    gripR.rotation.x = Math.PI / 2;
    gripR.position.set(-0.03, 0.32, -0.54);
    barGroup.add(gripL);
    barGroup.add(gripR);

    // Chrome Bar-End Weights
    const barEndGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.04, 16);
    const barEndL = new THREE.Mesh(barEndGeo, chromeMat);
    barEndL.rotation.x = Math.PI / 2;
    barEndL.position.set(-0.03, 0.32, 0.67);
    const barEndR = new THREE.Mesh(barEndGeo, chromeMat);
    barEndR.rotation.x = Math.PI / 2;
    barEndR.position.set(-0.03, 0.32, -0.67);
    barGroup.add(barEndL);
    barGroup.add(barEndR);

    // Alloy Brake Levers
    const leverL = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.026, 0.18), brushedAlloyMat);
    leverL.position.set(0.05, 0.32, 0.45);
    leverL.rotation.y = 0.2;
    const leverR = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.026, 0.18), brushedAlloyMat);
    leverR.position.set(0.05, 0.32, -0.45);
    leverR.rotation.y = -0.2;
    barGroup.add(leverL);
    barGroup.add(leverR);

    // Smooth Sculpted Handlebar Cowling in Solid Matte Red
    const cowlCenterGeo = new THREE.CylinderGeometry(0.18, 0.22, 0.48, 24);
    const cowlMesh = new THREE.Mesh(cowlCenterGeo, bodyPaintMat);
    cowlMesh.rotation.z = Math.PI / 2;
    cowlMesh.position.set(-0.02, 0.33, 0);
    cowlMesh.scale.set(0.68, 1.0, 0.72);
    barGroup.add(cowlMesh);
    paintedMeshesRef.current.push(cowlMesh);

    // Lower trim collar in dark gray
    const cowlTrim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.23, 0.44, 24),
      darkTrimMat
    );
    cowlTrim.rotation.z = Math.PI / 2;
    cowlTrim.position.set(-0.02, 0.29, 0);
    cowlTrim.scale.set(0.65, 0.95, 0.68);
    barGroup.add(cowlTrim);

    // Inverted Blue Backlit Digital LCD Speedometer Display
    const dashLcd = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.015, 0.22), 
      new THREE.MeshBasicMaterial({ color: 0x0284c7 })
    );
    dashLcd.position.set(-0.05, 0.43, 0);
    dashLcd.rotation.x = 0.35;
    barGroup.add(dashLcd);

    // --- SMALL CURVED SMOKED WINDSCREEN ABOVE HEADLIGHT ---
    // Smooth curved aerodynamic windscreen with rolled perimeter
    const windscreenGeo = new THREE.CylinderGeometry(0.32, 0.36, 0.26, 32, 1, true, -Math.PI * 0.38, Math.PI * 0.76);
    const windscreen = new THREE.Mesh(windscreenGeo, smokedWindscreenMat);
    windscreen.rotation.x = Math.PI / 2;
    windscreen.rotation.y = 0.42;
    windscreen.position.set(0.05, 0.48, 0);
    windscreen.castShadow = true;
    barGroup.add(windscreen);

    // Sleek Windscreen Edge Trim
    const screenTrimGeo = new THREE.TorusGeometry(0.36, 0.008, 12, 32, Math.PI * 0.76);
    const screenTrim = new THREE.Mesh(screenTrimGeo, darkTrimMat);
    screenTrim.rotation.y = -Math.PI / 2 + 0.42;
    screenTrim.position.set(0.05, 0.58, 0);
    barGroup.add(screenTrim);

    // --- PAIR OF REARVIEW MIRRORS ON HANDLEBARS ---
    // Silver/Chrome stalks with smooth aerodynamic matte black housings and chrome glass
    const buildMirror = (isLeft: boolean) => {
      const mGroup = new THREE.Group();

      // Slender Chrome Stalk
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.32, 16), chromeMat);
      stem.rotation.z = isLeft ? -0.34 : 0.34;
      stem.position.set(0, 0.14, 0);
      mGroup.add(stem);

      // Chrome pivot ball joint
      const pivot = new THREE.Mesh(new THREE.SphereGeometry(0.018, 16, 12), chromeMat);
      pivot.position.set(isLeft ? -0.05 : 0.05, 0.28, 0);
      mGroup.add(pivot);

      // Smooth Teardrop Aerodynamic Mirror Housing (Matte Black)
      const housingGeo = new THREE.SphereGeometry(0.095, 24, 16);
      const housing = new THREE.Mesh(housingGeo, darkTrimMat);
      housing.scale.set(0.42, 0.82, 1.18);
      housing.position.set(isLeft ? -0.05 : 0.05, 0.30, isLeft ? 0.06 : -0.06);
      housing.rotation.y = isLeft ? 0.2 : -0.2;
      housing.castShadow = true;
      mGroup.add(housing);

      // Reflective Chrome Mirror Glass (Inset smoothly into housing)
      const glassGeo = new THREE.CylinderGeometry(0.082, 0.082, 0.008, 24);
      const glass = new THREE.Mesh(glassGeo, chromeMat);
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
    // 3. SMOOTH FRONT FAIRING & ROUND LED HEADLIGHT NACELLE
    // ==========================================
    // Smooth, curved automotive-style body panels (no flat or angular panel faces)
    const noseGroup = new THREE.Group();

    // Central Smooth Aerodynamic Headlight Nacelle (Solid Matte Red)
    // High-resolution curved dome sculpted into a proper headlight nacelle
    const nacelleGeo = new THREE.SphereGeometry(0.44, 36, 28, 0, Math.PI * 2, 0, Math.PI * 0.72);
    const nacelleMesh = new THREE.Mesh(nacelleGeo, bodyPaintMat);
    nacelleMesh.scale.set(1.15, 0.80, 0.75);
    nacelleMesh.rotation.z = -Math.PI / 2 + 0.32;
    nacelleMesh.position.set(1.08, 1.18, 0);
    nacelleMesh.castShadow = true;
    noseGroup.add(nacelleMesh);
    paintedMeshesRef.current.push(nacelleMesh);

    // Smooth Curving Front Apron (Left and Right aerodynamic side flanks)
    const apronGeo = new THREE.CylinderGeometry(0.32, 0.45, 0.85, 32, 1, false, -Math.PI * 0.42, Math.PI * 0.84);
    const apronL = new THREE.Mesh(apronGeo, bodyPaintMat);
    apronL.rotation.z = -0.32;
    apronL.position.set(0.92, 1.05, 0.16);
    apronL.scale.set(0.75, 1.0, 0.82);
    apronL.castShadow = true;
    noseGroup.add(apronL);
    paintedMeshesRef.current.push(apronL);

    const apronR = new THREE.Mesh(apronGeo, bodyPaintMat);
    apronR.rotation.z = -0.32;
    apronR.position.set(0.92, 1.05, -0.16);
    apronR.scale.set(0.75, 1.0, 0.82);
    apronR.castShadow = true;
    noseGroup.add(apronR);
    paintedMeshesRef.current.push(apronR);

    // Dark Gray Aerodynamic Air Intake Vent below headlight
    const intakeGeo = new THREE.CylinderGeometry(0.08, 0.12, 0.28, 20);
    const intakeMesh = new THREE.Mesh(intakeGeo, darkTrimMat);
    intakeMesh.rotation.z = Math.PI / 2;
    intakeMesh.position.set(1.26, 0.94, 0);
    intakeMesh.scale.set(0.5, 1.0, 0.8);
    noseGroup.add(intakeMesh);

    // --- ROUND LED HEADLIGHT IN THE FRONT FAIRING NACELLE ---
    const roundHeadlightGroup = new THREE.Group();
    roundHeadlightGroup.position.set(1.26, 1.14, 0);

    // Outer Silver/Chrome Bezel Ring
    const bezelGeo = new THREE.TorusGeometry(0.165, 0.020, 20, 36);
    const bezelMesh = new THREE.Mesh(bezelGeo, chromeMat);
    bezelMesh.rotation.y = Math.PI / 2;
    roundHeadlightGroup.add(bezelMesh);

    // Deep Chrome Optical Reflector Bowl
    const reflectorGeo = new THREE.CylinderGeometry(0.155, 0.08, 0.08, 32, 1, true);
    const reflectorMesh = new THREE.Mesh(reflectorGeo, chromeMat);
    reflectorMesh.rotation.z = Math.PI / 2;
    reflectorMesh.position.set(-0.02, 0, 0);
    roundHeadlightGroup.add(reflectorMesh);

    // Circular LED Daytime Running Light (DRL) Halo Ring
    const haloGeo = new THREE.TorusGeometry(0.135, 0.013, 16, 36);
    const haloMesh = new THREE.Mesh(haloGeo, haloRingMat);
    haloMesh.rotation.y = Math.PI / 2;
    roundHeadlightGroup.add(haloMesh);
    headlightHaloMeshRef.current = haloMesh;

    // High-Intensity Center Projector LED Core
    const coreGeo = new THREE.SphereGeometry(0.065, 24, 16);
    const coreMesh = new THREE.Mesh(coreGeo, roundLedCoreMat);
    coreMesh.position.set(0.02, 0, 0);
    roundHeadlightGroup.add(coreMesh);
    headlightCoreMeshRef.current = coreMesh;

    // Curved Smooth Clear Glass Lens Dome
    const lensDomeGeo = new THREE.SphereGeometry(0.162, 32, 24, 0, Math.PI * 2, 0, Math.PI / 2);
    const lensDome = new THREE.Mesh(lensDomeGeo, clearLensMat);
    lensDome.rotation.z = -Math.PI / 2;
    lensDome.position.set(0.02, 0, 0);
    roundHeadlightGroup.add(lensDome);

    // Actual Forward Volumetric SpotLight Beam from Headlight
    const headlightBeam = new THREE.SpotLight(0xf0f9ff, headlightOn ? 4.5 : 0, 14, Math.PI / 5, 0.35, 1.2);
    headlightBeam.position.set(1.28, 1.14, 0);
    const beamTarget = new THREE.Object3D();
    beamTarget.position.set(8.0, 0.2, 0);
    scooterGroup.add(beamTarget);
    headlightBeam.target = beamTarget;
    headlightBeam.castShadow = true;
    scooterGroup.add(headlightBeam);
    headlightBeamLightRef.current = headlightBeam;

    noseGroup.add(roundHeadlightGroup);

    // Front Integrated Turn Signals (Smooth Curved Flush Amber Winglets)
    const turnGeo = new THREE.CylinderGeometry(0.035, 0.045, 0.16, 16);
    const turnL = new THREE.Mesh(turnGeo, amberSignalMat);
    turnL.rotation.z = -0.35;
    turnL.rotation.x = 0.45;
    turnL.position.set(1.10, 1.24, 0.28);
    const turnR = new THREE.Mesh(turnGeo, amberSignalMat);
    turnR.rotation.z = -0.35;
    turnR.rotation.x = -0.45;
    turnR.position.set(1.10, 1.24, -0.28);
    noseGroup.add(turnL);
    noseGroup.add(turnR);

    // Inner Leg Shield (Dark Gray/Black Textured Polymer facing rider)
    const legShieldGeo = new THREE.CylinderGeometry(0.28, 0.32, 0.88, 24, 1, false, 0, Math.PI);
    const legShield = new THREE.Mesh(legShieldGeo, darkTrimMat);
    legShield.rotation.z = -0.32;
    legShield.rotation.y = Math.PI / 2;
    legShield.position.set(0.68, 1.08, 0);
    legShield.scale.set(0.85, 1.0, 0.95);
    noseGroup.add(legShield);

    // Key Ignition Switch on right inner leg shield
    const ignition = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.035, 16), chromeMat);
    ignition.position.set(0.65, 1.18, -0.16);
    ignition.rotation.z = Math.PI / 2.5;
    noseGroup.add(ignition);

    // Luggage / Grocery Bag Hook in center inner shield
    const bagHook = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.007, 8, 16, Math.PI), darkTrimMat);
    bagHook.position.set(0.63, 1.04, 0);
    bagHook.rotation.z = Math.PI / 2;
    noseGroup.add(bagHook);

    scooterGroup.add(noseGroup);

    // ==========================================
    // 4. STEP-THROUGH FRAME & COMPLETELY FLAT FLOORBOARD
    // ==========================================
    const floorGroup = new THREE.Group();

    // Generous Flat Floorboard Deck between front shield and seat
    const floorDeckGeo = new THREE.BoxGeometry(0.98, 0.07, 0.66);
    const floorDeck = new THREE.Mesh(floorDeckGeo, floorboardMat);
    floorDeck.position.set(0.15, 0.52, 0);
    floorDeck.receiveShadow = true;
    floorGroup.add(floorDeck);

    // Anti-slip traction rubber ribs on floorboard
    for (let r = -2; r <= 2; r++) {
      const rib = new THREE.Mesh(
        new THREE.BoxGeometry(0.025, 0.012, 0.54),
        new THREE.MeshBasicMaterial({ color: 0x05070a })
      );
      rib.position.set(0.08 + r * 0.16, 0.56, 0);
      floorGroup.add(rib);
    }

    // Step-through clearance under-seat cowl (dark gray transition)
    const stepThroughPanel = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.32), darkTrimMat);
    stepThroughPanel.position.set(0.12, 0.64, 0);
    floorGroup.add(stepThroughPanel);

    // Aerodynamic Dark Gray Lower Skirts protecting underbody
    const lowerSkirtL = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.05), darkTrimMat);
    lowerSkirtL.position.set(0.15, 0.47, 0.32);
    const lowerSkirtR = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.05), darkTrimMat);
    lowerSkirtR.position.set(0.15, 0.47, -0.32);
    floorGroup.add(lowerSkirtL);
    floorGroup.add(lowerSkirtR);

    // Center Stand & Side Stand (Parked stance)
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
    // 5. SMOOTH CONTINUOUS BODYWORK & SCULPTED TAIL
    // ==========================================
    // Replace all flat/angular panel faces with smooth, curved automotive-style body panels
    const bodyGroup = new THREE.Group();

    // Smooth Sweeping Curved Side Body Covers (Left & Right Flanks in Solid Matte Red)
    const sideCoverGeo = new THREE.CylinderGeometry(0.38, 0.48, 1.38, 32, 1, false, -Math.PI * 0.45, Math.PI * 0.90);

    // Left Side Body Cover
    const sideFairingL = new THREE.Mesh(sideCoverGeo, bodyPaintMat);
    sideFairingL.rotation.z = Math.PI / 2 + 0.08;
    sideFairingL.rotation.y = 0.15;
    sideFairingL.position.set(-0.72, 0.88, 0.22);
    sideFairingL.scale.set(0.68, 1.0, 0.82);
    sideFairingL.castShadow = true;
    bodyGroup.add(sideFairingL);
    paintedMeshesRef.current.push(sideFairingL);

    // Right Side Body Cover
    const sideFairingR = new THREE.Mesh(sideCoverGeo, bodyPaintMat);
    sideFairingR.rotation.z = Math.PI / 2 + 0.08;
    sideFairingR.rotation.y = -0.15;
    sideFairingR.position.set(-0.72, 0.88, -0.22);
    sideFairingR.scale.set(0.68, 1.0, 0.82);
    sideFairingR.castShadow = true;
    bodyGroup.add(sideFairingR);
    paintedMeshesRef.current.push(sideFairingR);

    // Lower Transition Fairing Skirts (Dark Trim blending to Floorboard)
    const lowerSkirtGeo = new THREE.CylinderGeometry(0.24, 0.32, 1.15, 24);
    const skirtL = new THREE.Mesh(lowerSkirtGeo, darkTrimMat);
    skirtL.rotation.z = Math.PI / 2;
    skirtL.position.set(-0.62, 0.68, 0.26);
    skirtL.scale.set(0.45, 1.0, 0.7);
    bodyGroup.add(skirtL);

    const skirtR = new THREE.Mesh(lowerSkirtGeo, darkTrimMat);
    skirtR.rotation.z = Math.PI / 2;
    skirtR.position.set(-0.62, 0.68, -0.26);
    skirtR.scale.set(0.45, 1.0, 0.7);
    bodyGroup.add(skirtR);

    // Visible Seam Line where the CVT cover panel is removable (Left side)
    const cvtSeamLine = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.008, 0.015),
      new THREE.MeshBasicMaterial({ color: 0x05070a })
    );
    cvtSeamLine.position.set(-0.78, 0.72, 0.31);
    cvtSeamLine.rotation.z = -0.06;
    bodyGroup.add(cvtSeamLine);

    // 3D Chrome "CLICK" badges on rear side fairings
    const badgeL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 0.012), chromeMat);
    badgeL.position.set(-0.70, 0.94, 0.32);
    badgeL.rotation.z = 0.06;
    const badgeR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 0.012), chromeMat);
    badgeR.position.set(-0.70, 0.94, -0.32);
    badgeR.rotation.z = 0.06;
    bodyGroup.add(badgeL);
    bodyGroup.add(badgeR);

    // Smooth Upswept Rear Tail Section Cowl (Solid Matte Red, Curved Cone/Nacelle)
    const tailFairingGeo = new THREE.CylinderGeometry(0.14, 0.36, 0.94, 32, 1, false);
    const tailFairing = new THREE.Mesh(tailFairingGeo, bodyPaintMat);
    tailFairing.rotation.z = -Math.PI / 2 - 0.24;
    tailFairing.position.set(-1.44, 0.98, 0);
    tailFairing.scale.set(0.85, 1.0, 0.74);
    tailFairing.castShadow = true;
    bodyGroup.add(tailFairing);
    paintedMeshesRef.current.push(tailFairing);

    // Integrated LED Taillight Unit (Smooth V-Shaped Lens)
    const tailLightGeo = new THREE.CylinderGeometry(0.11, 0.16, 0.18, 24);
    const tailLight = new THREE.Mesh(tailLightGeo, taillightRedMat);
    tailLight.rotation.z = -Math.PI / 2 - 0.24;
    tailLight.position.set(-1.88, 1.05, 0);
    tailLight.scale.set(0.7, 1.0, 0.9);
    bodyGroup.add(tailLight);

    // Integrated Clear Rear Turn Signal Lenses flanking taillight
    const rearSignalL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.12, 16), amberSignalMat);
    rearSignalL.rotation.z = -Math.PI / 2 - 0.24;
    rearSignalL.position.set(-1.82, 1.04, 0.14);
    const rearSignalR = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.12, 16), amberSignalMat);
    rearSignalR.rotation.z = -Math.PI / 2 - 0.24;
    rearSignalR.position.set(-1.82, 1.04, -0.14);
    bodyGroup.add(rearSignalL);
    bodyGroup.add(rearSignalR);

    // Rear Mudguard & License Plate Holder in Matte Black
    const rearMudguardGeo = new THREE.CylinderGeometry(0.18, 0.24, 0.44, 24);
    const rearMudguard = new THREE.Mesh(rearMudguardGeo, darkTrimMat);
    rearMudguard.position.set(-1.84, 0.75, 0);
    rearMudguard.rotation.z = -0.42;
    rearMudguard.scale.set(0.65, 1.0, 0.65);
    bodyGroup.add(rearMudguard);

    // Red Safety Reflector on rear mudguard
    const rearReflector = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, 0.012, 16),
      new THREE.MeshBasicMaterial({ color: 0xdc2626 })
    );
    rearReflector.rotation.z = Math.PI / 2;
    rearReflector.position.set(-1.97, 0.65, 0);
    bodyGroup.add(rearReflector);

    // Aerodynamic Satin Black Passenger Grab Rail / Rear Spoiler Winglet
    const grabRailGeo = new THREE.TorusGeometry(0.24, 0.022, 16, 32, Math.PI * 0.92);
    const grabRail = new THREE.Mesh(grabRailGeo, darkTrimMat);
    grabRail.rotation.x = Math.PI / 2;
    grabRail.rotation.z = Math.PI / 2 + 0.05;
    grabRail.position.set(-1.42, 1.15, 0);
    bodyGroup.add(grabRail);

    scooterGroup.add(bodyGroup);

    // ==========================================
    // 6. SMOOTH CONTINUOUS SEAT WITH SLIGHT REAR HUMP
    // ==========================================
    // Smooth the seat into a single continuous curved unit with a slight rear hump, not a flat slab
    const seatGroup = new THREE.Group();

    // 1. Continuous Main Saddle Body (Smooth curved profile)
    // Modeled with a continuous half-cylinder geometry with rounded cap ends
    const saddleLength = 1.34;
    const saddleGeo = new THREE.CylinderGeometry(0.22, 0.24, saddleLength, 36, 1, false, 0, Math.PI);
    const seatMesh = new THREE.Mesh(saddleGeo, seatLeatherMat);
    seatMesh.rotation.z = Math.PI / 2;
    seatMesh.rotation.x = Math.PI; // Round curve facing upward
    seatMesh.position.set(-0.62, 1.06, 0);
    seatMesh.scale.set(0.48, 1.0, 0.88); // Ergonomic sculpted width & height
    seatMesh.castShadow = true;
    seatGroup.add(seatMesh);

    // 2. Front Rider Bucket Dip (Ergonomic contoured section, slightly lower)
    const riderDipGeo = new THREE.SphereGeometry(0.25, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const riderDip = new THREE.Mesh(riderDipGeo, seatLeatherMat);
    riderDip.position.set(-0.35, 1.05, 0);
    riderDip.scale.set(1.4, 0.42, 0.85);
    riderDip.castShadow = true;
    seatGroup.add(riderDip);

    // 3. Smooth Rear Pillion Hump (Continuous elevation in the saddle for passenger)
    const humpGeo = new THREE.SphereGeometry(0.26, 28, 20, 0, Math.PI * 2, 0, Math.PI / 2);
    const pillionHump = new THREE.Mesh(humpGeo, seatLeatherMat);
    pillionHump.position.set(-0.95, 1.11, 0);
    pillionHump.scale.set(1.45, 0.48, 0.88);
    pillionHump.castShadow = true;
    seatGroup.add(pillionHump);

    // 4. Smooth Rounded Nose Tip tapering into Step-Through Frame
    const seatNoseGeo = new THREE.SphereGeometry(0.18, 20, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const seatNose = new THREE.Mesh(seatNoseGeo, seatLeatherMat);
    seatNose.rotation.z = -Math.PI / 2;
    seatNose.position.set(0.04, 0.98, 0);
    seatNose.scale.set(0.55, 0.85, 0.72);
    seatGroup.add(seatNose);

    // 5. Smooth Rounded Tail Cap of the Seat
    const seatTailGeo = new THREE.SphereGeometry(0.20, 20, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const seatTail = new THREE.Mesh(seatTailGeo, seatLeatherMat);
    seatTail.rotation.z = Math.PI / 2;
    seatTail.position.set(-1.28, 1.13, 0);
    seatTail.scale.set(0.48, 0.85, 0.75);
    seatGroup.add(seatTail);

    // 6. Subtle Continuous Red Contrast Double-Stitch Line along the curved saddle edge
    const stitchGeo = new THREE.TorusGeometry(0.23, 0.005, 8, 36, Math.PI);
    const stitchL = new THREE.Mesh(stitchGeo, new THREE.MeshBasicMaterial({ color: 0xdc2626 }));
    stitchL.rotation.z = Math.PI / 2;
    stitchL.position.set(-0.64, 1.11, 0.18);
    stitchL.scale.set(0.5, 2.7, 1.0);
    seatGroup.add(stitchL);

    const stitchR = new THREE.Mesh(stitchGeo, new THREE.MeshBasicMaterial({ color: 0xdc2626 }));
    stitchR.rotation.z = Math.PI / 2;
    stitchR.position.set(-0.64, 1.11, -0.18);
    stitchR.scale.set(0.5, 2.7, 1.0);
    seatGroup.add(stitchR);

    scooterGroup.add(seatGroup);

    // ==========================================
    // 7. REAR WHEEL, LEFT SINGLE SHOCK ABSORBER & ENCLOSED SWINGARM
    // ==========================================
    // Rear 14-Inch Alloy Wheel
    // Rear wheel center at (-1.54, 0.55, 0) -> outer tire radius = 0.41 + 0.14 = 0.55, bottom exactly touches floor at y=0
    const rearWheel = buildAlloyWheel(false);
    rearWheel.position.set(-1.54, 0.55, 0);
    scooterGroup.add(rearWheel);

    // Rear Wheel Spindle Axle Bolt
    const rearAxleBolt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, 0.54, 12),
      chromeMat
    );
    rearAxleBolt.rotation.x = Math.PI / 2;
    rearAxleBolt.position.set(-1.54, 0.55, 0);
    scooterGroup.add(rearAxleBolt);

    // Right-Side Mechanical Drum Brake Hub (Honda Click 125i internal drum brake casing)
    const drumBrakeHub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.21, 0.06, 24),
      alloyRimMat
    );
    drumBrakeHub.rotation.x = Math.PI / 2;
    drumBrakeHub.position.set(-1.54, 0.55, -0.09);
    scooterGroup.add(drumBrakeHub);

    // Drum Brake Torque Arm & Linkage
    const brakeTorqueArm = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.028, 0.016),
      darkTrimMat
    );
    brakeTorqueArm.position.set(-1.36, 0.50, -0.12);
    brakeTorqueArm.rotation.z = -0.15;
    scooterGroup.add(brakeTorqueArm);

    // --- REAR SINGLE SHOCK ABSORBER (LEFT SIDE ONLY) ---
    const singleShockGroup = new THREE.Group();
    
    // Chrome damper shaft
    const shockShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.52, 12), chromeMat);
    singleShockGroup.add(shockShaft);

    // Wound coil spring (Finished in matching Matte Red or Chrome)
    const shockSpring = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.052, 0.38, 12, 1, true), 
      bodyPaintMat
    );
    singleShockGroup.add(shockSpring);
    paintedMeshesRef.current.push(shockSpring);

    // Upper and lower eyelet mounts
    const eyeletTop = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.06, 12), alloyRimMat);
    eyeletTop.position.set(0, 0.25, 0);
    eyeletTop.rotation.x = Math.PI / 2;
    singleShockGroup.add(eyeletTop);

    const eyeletBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.06, 12), alloyRimMat);
    eyeletBottom.position.set(0, -0.25, 0);
    eyeletBottom.rotation.x = Math.PI / 2;
    singleShockGroup.add(eyeletBottom);

    singleShockGroup.rotation.z = 0.38;
    singleShockGroup.position.set(-1.38, 0.78, 0.24); // Connected to left CVT casing and frame
    scooterGroup.add(singleShockGroup);

    // Left Enclosed CVT Swingarm Casing (Finished outer casing, no exposed gears)
    const enclosedCvtCase = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.34, 0.16), darkTrimMat);
    enclosedCvtCase.position.set(-0.95, 0.58, 0.23);
    scooterGroup.add(enclosedCvtCase);

    // OEM Air Cleaner Box mounted directly above left swingarm
    const airBox = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.28, 0.22), darkTrimMat);
    airBox.position.set(-1.0, 0.92, 0.26);
    scooterGroup.add(airBox);

    // Clear airbox oil drain tube
    const airDrain = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.01, 0.14, 8),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.6 })
    );
    airDrain.position.set(-1.24, 0.74, 0.3);
    scooterGroup.add(airDrain);

    // ==========================================
    // 8. RIGHT-SIDE CYLINDRICAL EXHAUST MUFFLER & CHROME TIP
    // ==========================================
    // A cylindrical exhaust muffler on right rear side, matte black with silver/chrome tip
    const exhaustGroup = new THREE.Group();

    // Curved Stainless Header Pipe from engine under floorboard to muffler
    const headerPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.96, 16), brushedAlloyMat);
    headerPipe.rotation.z = Math.PI / 2 - 0.22;
    headerPipe.position.set(-0.06, 0.44, -0.24);
    exhaustGroup.add(headerPipe);

    // Cylindrical Exhaust Muffler Canister (Solid Matte Black)
    const silencerBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.122, 0.122, 1.22, 36),
      mufflerMat
    );
    silencerBody.rotation.z = Math.PI / 2 - 0.15;
    silencerBody.position.set(-0.82, 0.64, -0.32);
    silencerBody.castShadow = true;
    exhaustGroup.add(silencerBody);

    // Front & Rear Weld Seam Rings on Canister
    const weldRingGeo = new THREE.TorusGeometry(0.124, 0.006, 12, 36);
    const weldRingF = new THREE.Mesh(weldRingGeo, mufflerMat);
    weldRingF.rotation.y = Math.PI / 2;
    weldRingF.rotation.x = -0.15;
    weldRingF.position.set(-0.25, 0.55, -0.32);
    exhaustGroup.add(weldRingF);

    const weldRingR = new THREE.Mesh(weldRingGeo, mufflerMat);
    weldRingR.rotation.y = Math.PI / 2;
    weldRingR.rotation.x = -0.15;
    weldRingR.position.set(-1.38, 0.72, -0.32);
    exhaustGroup.add(weldRingR);

    // High-Contrast Brushed-Metal Thermal Heat Shield with Curved Profile
    const heatShieldGeo = new THREE.CylinderGeometry(0.138, 0.138, 0.88, 32, 1, true, -Math.PI * 0.35, Math.PI * 0.70);
    const heatShield = new THREE.Mesh(heatShieldGeo, brushedAlloyMat);
    heatShield.rotation.z = Math.PI / 2 - 0.15;
    heatShield.rotation.x = -Math.PI / 2;
    heatShield.position.set(-0.80, 0.65, -0.33);
    exhaustGroup.add(heatShield);

    // Heat Shield Chrome Mounting Screws
    for (let s = -1; s <= 1; s++) {
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.024, 8), chromeMat);
      screw.rotation.x = Math.PI / 2;
      screw.position.set(-0.80 + s * 0.30, 0.65 - s * 0.045, -0.45);
      exhaustGroup.add(screw);
    }

    // Silver/Chrome Angled Exhaust Tip (Small functional chrome detail)
    const exhaustTip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.095, 0.14, 32), 
      chromeMat
    );
    exhaustTip.rotation.z = Math.PI / 2 - 0.15;
    exhaustTip.position.set(-1.44, 0.73, -0.32);
    exhaustGroup.add(exhaustTip);

    // Inner Dark Exhaust Tailpipe Outlet
    const innerTailpipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.038, 0.15, 20),
      new THREE.MeshBasicMaterial({ color: 0x050608 })
    );
    innerTailpipe.rotation.z = Math.PI / 2 - 0.15;
    innerTailpipe.position.set(-1.45, 0.73, -0.32);
    exhaustGroup.add(innerTailpipe);

    // Right-Side Cast Aluminum Swingarm Brace (Mechanical Dark Trim)
    const rightBrace = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 0.06), brushedAlloyMat);
    rightBrace.position.set(-0.95, 0.58, -0.19);
    exhaustGroup.add(rightBrace);

    scooterGroup.add(exhaustGroup);

    // ==========================================
    // 9. ANIMATION LOOP & INTERACTIVE ORBIT CONTROLS
    // ==========================================
    let rotationAngle = 0;
    const animate = () => {
      animationFrameIdRef.current = requestAnimationFrame(animate);

      // Smooth camera lerp towards target position
      if (cameraRef.current) {
        cameraRef.current.position.lerp(cameraTargetPosRef.current, 0.06);
        cameraRef.current.lookAt(cameraLookAtRef.current);
      }

      // Showroom Turntable Auto-Rotate if active
      if (isRotating && scooterGroupRef.current) {
        rotationAngle += 0.005;
        scooterGroupRef.current.rotation.y = rotationAngle;
      }

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };
    animate();

    // Mouse Drag Rotation on Scooter (Turntable interaction)
    const handleMouseDown = (e: MouseEvent) => {
      isDraggingRef.current = true;
      previousMousePosRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current || !scooterGroupRef.current) return;
      const deltaX = e.clientX - previousMousePosRef.current.x;
      scooterGroupRef.current.rotation.y += deltaX * 0.008;
      previousMousePosRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (!cameraRef.current) return;
      const zoomFactor = e.deltaY * 0.002;
      const currentPos = cameraTargetPosRef.current;
      currentPos.multiplyScalar(1 + zoomFactor);
      // Constrain zoom distance
      const dist = currentPos.length();
      if (dist < 2.0) currentPos.setLength(2.0);
      if (dist > 6.5) currentPos.setLength(6.5);
    };

    container.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    container.addEventListener('wheel', handleWheel, { passive: false });

    // Window Resize handling
    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current || !cameraRef.current) return;
      const newWidth = mountRef.current.clientWidth;
      const newHeight = mountRef.current.clientHeight;
      cameraRef.current.aspect = newWidth / newHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(newWidth, newHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      container.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      container.removeEventListener('wheel', handleWheel);
      window.removeEventListener('resize', handleResize);
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
      renderer.dispose();
    };
  }, [bodyColor]);

  // Handle Dynamic Headlight On/Off
  useEffect(() => {
    if (headlightBeamLightRef.current) {
      headlightBeamLightRef.current.intensity = headlightOn ? 4.5 : 0;
    }
    if (headlightCoreMeshRef.current && headlightCoreMeshRef.current.material instanceof THREE.MeshStandardMaterial) {
      headlightCoreMeshRef.current.material.emissive.setHex(headlightOn ? 0xffffff : 0x334155);
      headlightCoreMeshRef.current.material.emissiveIntensity = headlightOn ? 2.4 : 0.1;
    }
    if (headlightHaloMeshRef.current && headlightHaloMeshRef.current.material instanceof THREE.MeshStandardMaterial) {
      headlightHaloMeshRef.current.material.emissive.setHex(headlightOn ? 0x0284c7 : 0x0f172a);
      headlightHaloMeshRef.current.material.emissiveIntensity = headlightOn ? 1.8 : 0.05;
    }
  }, [headlightOn]);

  return (
    <div className="w-full bg-slate-950 text-slate-100 rounded-xl overflow-hidden border border-slate-800 shadow-2xl">
      {/* Top Showroom Header Bar */}
      <div className="px-5 py-4 bg-slate-900/90 backdrop-blur border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-rose-400 bg-rose-950/80 px-2 py-0.5 rounded border border-rose-800/60">
              Showroom Edition
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Honda Click 125i &bull; Full Exterior Profile
            </span>
          </div>
          <h2 className="text-xl font-extrabold text-white mt-1">
            Complete Finished Scooter Exterior
          </h2>
          <p className="text-xs text-slate-400">
            Side profile showroom model with step-through frame, flat floorboard, round LED headlight, and right-side exhaust muffler.
          </p>
        </div>

        {/* Quick Showroom Controls */}
        <div className="flex items-center flex-wrap gap-2">
          {/* Colorway Switcher */}
          <div className="flex items-center gap-1 bg-slate-950/80 p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setBodyColor('matte_red')}
              className={`w-6 h-6 rounded-full border transition-all ${
                bodyColor === 'matte_red' 
                  ? 'border-white scale-110 shadow-[0_0_8px_rgba(225,29,72,0.8)]' 
                  : 'border-transparent opacity-70 hover:opacity-100'
              }`}
              style={{ backgroundColor: '#dc2626' }}
              title="Showroom Matte Red (OEM Color)"
            />
            <button
              onClick={() => setBodyColor('pearl_white')}
              className={`w-6 h-6 rounded-full border transition-all ${
                bodyColor === 'pearl_white' 
                  ? 'border-white scale-110 shadow-[0_0_8px_rgba(255,255,255,0.8)]' 
                  : 'border-transparent opacity-70 hover:opacity-100'
              }`}
              style={{ backgroundColor: '#f1f5f9' }}
              title="Pearl Blizzard White"
            />
            <button
              onClick={() => setBodyColor('matte_black')}
              className={`w-6 h-6 rounded-full border transition-all ${
                bodyColor === 'matte_black' 
                  ? 'border-white scale-110 shadow-[0_0_8px_rgba(15,23,42,0.8)]' 
                  : 'border-transparent opacity-70 hover:opacity-100'
              }`}
              style={{ backgroundColor: '#18181b' }}
              title="Stealth Matte Black"
            />
          </div>

          {/* Headlight Toggle */}
          <button
            onClick={() => setHeadlightOn(prev => !prev)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors border ${
              headlightOn 
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-[0_0_12px_rgba(245,158,11,0.25)]' 
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            {headlightOn ? 'LED Headlight ON' : 'LED Headlight OFF'}
          </button>

          {/* Turntable Auto-Rotate Toggle */}
          <button
            onClick={() => setIsRotating(prev => !prev)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors border ${
              isRotating 
                ? 'bg-sky-500/20 text-sky-300 border-sky-500/40' 
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
            }`}
          >
            {isRotating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isRotating ? 'Pause Turntable' : 'Spin Turntable'}
          </button>

          {/* Reset to Side Profile */}
          <button
            onClick={() => {
              if (scooterGroupRef.current) scooterGroupRef.current.rotation.y = 0;
              setIsRotating(false);
              applyCameraPreset('side_profile_right');
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Side Profile
          </button>

          {/* Embedded YouTube CVT Video Button */}
          <button
            onClick={() => setIsVideoModalOpen(true)}
            className="px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 bg-rose-600 hover:bg-rose-500 text-white transition-all shadow-md hover:shadow-rose-600/30"
          >
            <Video className="w-3.5 h-3.5" />
            Watch CVT Video
          </button>
        </div>
      </div>

      {/* Main 3D Viewport with Floating Controls */}
      <div className="relative w-full h-[520px] bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 select-none">
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* Camera Preset Quick Pills */}
        <div className="absolute top-4 left-4 flex flex-wrap gap-1.5 z-10">
          <button
            onClick={() => applyCameraPreset('side_profile_right')}
            className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all border ${
              cameraPreset === 'side_profile_right'
                ? 'bg-rose-600 text-white border-rose-500 shadow-md scale-105'
                : 'bg-slate-900/80 text-slate-300 border-slate-700/80 hover:bg-slate-800'
            }`}
          >
            Right Profile (Muffler)
          </button>
          <button
            onClick={() => applyCameraPreset('side_profile_left')}
            className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all border ${
              cameraPreset === 'side_profile_left'
                ? 'bg-rose-600 text-white border-rose-500 shadow-md scale-105'
                : 'bg-slate-900/80 text-slate-300 border-slate-700/80 hover:bg-slate-800'
            }`}
          >
            Left Profile (Single Shock)
          </button>
          <button
            onClick={() => applyCameraPreset('front_three_quarter')}
            className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all border ${
              cameraPreset === 'front_three_quarter'
                ? 'bg-rose-600 text-white border-rose-500 shadow-md scale-105'
                : 'bg-slate-900/80 text-slate-300 border-slate-700/80 hover:bg-slate-800'
            }`}
          >
            Front 3/4 Showroom
          </button>
          <button
            onClick={() => applyCameraPreset('rear_three_quarter')}
            className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all border ${
              cameraPreset === 'rear_three_quarter'
                ? 'bg-rose-600 text-white border-rose-500 shadow-md scale-105'
                : 'bg-slate-900/80 text-slate-300 border-slate-700/80 hover:bg-slate-800'
            }`}
          >
            Rear 3/4 Silhouette
          </button>
          <button
            onClick={() => applyCameraPreset('front_fascia')}
            className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all border ${
              cameraPreset === 'front_fascia'
                ? 'bg-rose-600 text-white border-rose-500 shadow-md scale-105'
                : 'bg-slate-900/80 text-slate-300 border-slate-700/80 hover:bg-slate-800'
            }`}
          >
            Front Headlight Fascia
          </button>
        </div>

        {/* Viewport Floating Watermark / Instructions */}
        <div className="absolute bottom-4 left-4 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-md border border-slate-800 text-[11px] text-slate-400 pointer-events-none flex items-center gap-3">
          <span className="flex items-center gap-1 font-medium">
            <Compass className="w-3.5 h-3.5 text-rose-400" /> Drag to rotate 360°
          </span>
          <span>&bull;</span>
          <span>Scroll wheel to zoom in/out</span>
        </div>

        {/* Specifications Overlay Badge */}
        <div className="absolute top-4 right-4 bg-slate-950/85 backdrop-blur-md border border-slate-800 p-3 rounded-lg max-w-xs text-right hidden sm:block">
          <div className="text-[10px] font-bold uppercase tracking-wider text-rose-400">
            Honda Click 125i Specifications
          </div>
          <div className="text-xs font-bold text-white mt-0.5">
            124.9cc eSP PGM-FI Liquid-Cooled
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            V-Matic Automatic &bull; 14-Inch Alloy Rims &bull; Front Hydraulic Disc &bull; Single Rear Shock
          </div>
        </div>
      </div>

      {/* Exterior Feature Inspection Shelf */}
      <div className="p-6 bg-slate-900 border-t border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-rose-400" />
              Exterior Design & Architecture Highlights
            </h3>
            <p className="text-xs text-slate-400">
              Select any design element to position the camera and examine factory showroom specifications.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 hidden sm:inline-block">
            {HONDA_CLICK_FEATURES.length} Verified Components
          </span>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {HONDA_CLICK_FEATURES.map(feature => {
            const isSelected = selectedFeatureId === feature.id;
            return (
              <button
                key={feature.id}
                onClick={() => {
                  setSelectedFeatureId(feature.id);
                  applyCameraPreset(feature.cameraPreset);
                }}
                className={`text-left p-3 rounded-lg border transition-all ${
                  isSelected 
                    ? 'bg-rose-950/40 border-rose-600 text-white shadow-lg' 
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded border ${
                    isSelected ? 'bg-rose-900 text-rose-200 border-rose-700' : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}>
                    {feature.category}
                  </span>
                  {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
                </div>
                <div className="text-xs font-bold truncate">
                  {feature.name}
                </div>
                <div className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                  {feature.tagline}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Feature Deep-Dive Detail Panel */}
        {activeFeature && (
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800/80 mb-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-rose-400 mr-2">
                  {activeFeature.category} Spotlight
                </span>
                <h4 className="text-base font-extrabold text-white inline-block">
                  {activeFeature.name}
                </h4>
              </div>
              <div className="text-xs text-slate-400 font-mono">
                {activeFeature.specs}
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed mb-4">
              {activeFeature.description}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400 pt-2 border-t border-slate-800/50">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-300">Exterior Finish:</span>
                <span>Fully paneled OEM bodywork &bull; No exposed engine cuts &bull; Showroom condition</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsVideoModalOpen(true)}
                  className="text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Video className="w-3.5 h-3.5" />
                  Watch CVT Cleaning Video
                </button>
                <button
                  onClick={() => applyCameraPreset(activeFeature.cameraPreset)}
                  className="text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1 transition-colors"
                >
                  Focus Camera View &rarr;
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Embedded YouTube CVT Video Teardown Modal */}
      {isVideoModalOpen && (
        <div 
          className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 sm:p-6"
          onClick={() => setIsVideoModalOpen(false)}
        >
          <div 
            className="bg-slate-900 border border-slate-700 w-full max-w-3xl rounded-2xl overflow-hidden shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-rose-600/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
                  <Video className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white leading-tight">
                    CVT Cleaning & Inspection Guide
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Honda Click 125i &bull; Embedded YouTube Video
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href="https://www.youtube.com/watch?v=c5QHteMINFA"
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-slate-400 hover:text-white flex items-center gap-1 bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 rounded-md transition-colors"
                >
                  Open in YouTube <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  onClick={() => setIsVideoModalOpen(false)}
                  className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* 16:9 YouTube Video Embed */}
            <div className="relative w-full bg-black" style={{ paddingBottom: '56.25%' }}>
              <iframe
                className="absolute top-0 left-0 w-full h-full"
                src="https://www.youtube.com/embed/c5QHteMINFA?autoplay=1&rel=0&modestbranding=1"
                title="CVT Cleaning and Maintenance Video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>

            {/* Modal Footer / Navigation to Full Fix Card */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-slate-400">
                Addresses take-off shuddering, belt slip, and roller wear.
              </span>
              {onOpenFixCard && (
                <button
                  onClick={() => {
                    setIsVideoModalOpen(false);
                    onOpenFixCard(1);
                  }}
                  className="bg-rose-600 hover:bg-rose-500 text-white font-semibold px-3 py-1.5 rounded-md flex items-center gap-1 transition-colors"
                >
                  Open Complete Step-by-Step Fix Card &rarr;
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
