import * as THREE from 'three';

export interface ShowroomFeature {
  id: string;
  name: string;
  category: 'Body' | 'Lighting' | 'Chassis' | 'Ergonomics' | 'Performance';
  tagline: string;
  description: string;
  specs: string;
  cameraPreset: CameraPresetKey;
}

export type CameraPresetKey = 
  | 'side_profile_right' 
  | 'side_profile_left' 
  | 'front_three_quarter' 
  | 'rear_three_quarter' 
  | 'front_fascia';

export type BodyColorKey = 'matte_red' | 'pearl_white' | 'matte_black';

export interface CameraTransform {
  pos: THREE.Vector3;
  look: THREE.Vector3;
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
    description: 'Signature commuter step-through architecture. Provides a completely flat floorboard between the inner leg shield and the seat base, ensuring ample rider foot movement and generous space for grocery bags or cargo.',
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
    tagline: 'Single coil-over shock absorber on the left side',
    description: 'The rear suspension utilizes a single coil-over shock absorber positioned on the left swingarm. Features a wound coil spring and hydraulic damper tuned for urban road absorption.',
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

export const CAMERA_POSITIONS: Record<CameraPresetKey, CameraTransform> = {
  side_profile_right: {
    pos: new THREE.Vector3(0.0, 0.82, -3.3),
    look: new THREE.Vector3(0.0, 0.72, 0)
  },
  side_profile_left: {
    pos: new THREE.Vector3(0.0, 0.82, 3.3),
    look: new THREE.Vector3(0.0, 0.72, 0)
  },
  front_three_quarter: {
    pos: new THREE.Vector3(2.4, 1.15, -2.4),
    look: new THREE.Vector3(0.3, 0.78, 0)
  },
  rear_three_quarter: {
    pos: new THREE.Vector3(-2.5, 1.1, -2.2),
    look: new THREE.Vector3(-0.4, 0.75, 0)
  },
  front_fascia: {
    pos: new THREE.Vector3(2.9, 0.95, 0),
    look: new THREE.Vector3(0.8, 0.9, 0)
  }
};
