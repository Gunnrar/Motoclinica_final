import { CameraPresetKey } from './showroomConstants';

export interface MotorcyclePartInfo {
  id: string;
  name: string;
  tagline: string;
  category: 'Chassis & Wheels' | 'Braking System' | 'Powertrain & Engine' | 'Suspension' | 'Lighting & Electrical' | 'Controls & Cockpit' | 'Bodywork & Frame';
  description: string;
  maintenanceTip: string;
  specs: string;
  fixCardId?: number;
  cameraPreset: CameraPresetKey;
  worldPosition: [number, number, number]; // approx center for camera focus or hotspot
}

export const MOTORCYCLE_PARTS_LIBRARY: Record<string, MotorcyclePartInfo> = {
  front_wheel: {
    id: 'front_wheel',
    name: 'Front 14" Alloy Wheel & Tubeless Tire',
    tagline: '5-Spoke Y-pattern cast alloy rim with 80/90-14 tubeless tire',
    category: 'Chassis & Wheels',
    description: 'The lightweight front cast alloy wheel provides exceptional steering responsiveness and structural agility. The 80/90-14 tubeless tire delivers reliable road grip, absorbs pavement irregularities, and resists pinch flats.',
    maintenanceTip: 'Cold inflation pressure: 29 PSI (200 kPa). Inspect tread groove depth indicators every 2,000 km. Replace before tread wears below 1.5mm.',
    specs: '14" x 1.85 Cast Alloy | 80/90-14 40P Tubeless | Center Axle Torque: 59 Nm',
    fixCardId: 1,
    cameraPreset: 'front_three_quarter',
    worldPosition: [1.05, 0.54, 0]
  },
  front_brake: {
    id: 'front_brake',
    name: '190mm Front Disc Rotor & Nissin Caliper',
    tagline: 'Hydraulic single-piston floating caliper with drilled stainless steel rotor',
    category: 'Braking System',
    description: 'Provides responsive front stopping power. The 190mm drilled stainless steel rotor promotes airflow and expels heat, water, and brake dust rapidly to prevent thermal brake fade on downhill descents.',
    maintenanceTip: 'Minimum brake pad lining thickness: 1.5mm. Inspect rotor surface for deep scoring or blue heat glazing. Flush DOT 4 brake fluid every 2 years.',
    specs: '190mm Drilled Rotor | Single-Piston 30mm Nissin Caliper | Caliper Bolt Torque: 30 Nm',
    fixCardId: 6,
    cameraPreset: 'front_three_quarter',
    worldPosition: [1.12, 0.60, -0.10]
  },
  front_fork: {
    id: 'front_fork',
    name: 'Telescopic Front Suspension Forks',
    tagline: 'Dual hydraulic damping stanchions with 89mm stroke',
    category: 'Suspension',
    description: 'Dual telescopic front forks feature internal damping valves and progressive coil springs. They absorb road bumps, maintain front tire contact patch during aggressive cornering, and control dive under hard braking.',
    maintenanceTip: 'Inspect inner chrome stanchions for scratches, pitting, or oil seepage past the dust seals. Replace fork oil (10W fork oil, ~75ml per leg) every 15,000 km.',
    specs: '26mm Stanchion Diameter | 89mm Suspension Stroke | Aluminum Sliders',
    fixCardId: 6,
    cameraPreset: 'front_three_quarter',
    worldPosition: [1.02, 0.95, 0]
  },
  fuel_tank: {
    id: 'fuel_tank',
    name: 'Sculpted Ergonomic Fuel Tank',
    tagline: '5.5-liter capacity sculpted tank with flush alloy filler cap',
    category: 'Bodywork & Frame',
    description: 'Aerodynamic steel fuel reservoir shaped for optimal rider knee contact and mass centralization. Conceals the internal high-pressure submerged EFI fuel pump and fuel gauge sender.',
    maintenanceTip: 'Capacity: 5.5 Liters. Use 91+ RON unleaded fuel. Check fuel cap O-ring seal elasticity to avoid fuel vapor loss and rain ingress.',
    specs: '5.5L Capacity | Submerged 3.0-bar EFI Pump | Aircraft Flush Cap',
    fixCardId: 15,
    cameraPreset: 'side_profile_right',
    worldPosition: [0.15, 1.25, 0]
  },
  engine_block: {
    id: 'engine_block',
    name: '125cc SOHC 4-Stroke Engine Block',
    tagline: 'Single-cylinder 4-stroke with roller rocker arms & electronic fuel injection',
    category: 'Powertrain & Engine',
    description: 'Compact liquid-cooled 124.9cc single-cylinder engine with offset cylinder and low-friction roller rocker arms. Delivers immediate low-end torque for city traffic with excellent thermal efficiency.',
    maintenanceTip: 'Engine oil volume: 0.8L (JASO MB 10W-30 or 10W-40). Check oil dipstick weekly before riding. Change oil every 2,000–3,000 km.',
    specs: '124.9cc SOHC 2-Valve | Bore: 52.4mm x Stroke: 57.9mm | Comp Ratio: 11.0:1 | 11.1 HP',
    fixCardId: 2,
    cameraPreset: 'side_profile_right',
    worldPosition: [0.05, 0.75, 0]
  },
  spark_plug: {
    id: 'spark_plug',
    name: 'High-Performance Spark Plug & Ignition',
    tagline: 'Resistor spark plug (CPR9EA-9 / MR9C-9N) with waterproof cap',
    category: 'Lighting & Electrical',
    description: 'Ignites the compressed air-fuel mixture within the combustion chamber. Clean electrode gap guarantees crisp throttle response, effortless push-button electric start, and clean tailpipe emissions.',
    maintenanceTip: 'Electrode gap: 0.80 – 0.90 mm. Inspect every 4,000 km for electrode erosion or rich fuel soot. Replace every 8,000 km (16mm plug socket, 16 Nm torque).',
    specs: 'NGK CPR9EA-9 / Denso U27EPR9 | Gap: 0.8–0.9mm | Thread: M10 x 1.0',
    fixCardId: 5,
    cameraPreset: 'side_profile_right',
    worldPosition: [0.20, 1.21, 0]
  },
  exhaust_system: {
    id: 'exhaust_system',
    name: 'Tuned Exhaust Header & Chamber Muffler',
    tagline: 'Polished header pipe with multi-chamber silencer & heat shield',
    category: 'Powertrain & Engine',
    description: 'Directs combustion gases away from the rider through internal catalytic honeycomb monoliths and acoustic baffles. Includes a brushed alloy heat shield protecting passengers from hot metal contact.',
    maintenanceTip: 'Inspect header flange nuts (12 Nm) for looseness or black carbon soot leaks. Check muffler bracket mounting rubber dampeners every 6,000 km.',
    specs: 'Catalytic Euro-4 Compliant | Stainless Header | Stamped Steel Chamber Silencer',
    fixCardId: 15,
    cameraPreset: 'side_profile_right',
    worldPosition: [-0.60, 0.62, -0.23]
  },
  drive_assembly: {
    id: 'drive_assembly',
    name: 'Final Drive Assembly & Chain / CVT',
    tagline: 'Precision sprockets, heavy-duty roller chain, and drive casing',
    category: 'Powertrain & Engine',
    description: 'Delivers torque from the countershaft to the rear wheel. Transmits power smoothly during acceleration with minimal driveline lash and high mechanical efficiency.',
    maintenanceTip: 'Drive chain slack: 25–35mm measured midway. Clean with kerosene and lubricate with dedicated chain wax every 500 km or after riding in heavy rain.',
    specs: '428 Pitch Roller Chain | Front 14T / Rear 42T Sprockets | Sealed Final Drive',
    fixCardId: 11,
    cameraPreset: 'side_profile_left',
    worldPosition: [-0.55, 0.58, 0.25]
  },
  rear_shock: {
    id: 'rear_shock',
    name: 'Rear Hydraulic Monoshock Absorber',
    tagline: 'Dual-rate progressive coil spring with nitrogen-assisted oil damping',
    category: 'Suspension',
    description: 'Damps chassis squat under acceleration and smooths rear wheel road impact. Progressive spring winding offers plush compliance over small ripples while resisting bottoming out with heavy pillion loads.',
    maintenanceTip: 'Check top and bottom rubber mounting bushings for cracked dry-rot or lateral play. Wipe damper rod clean of road grit regularly.',
    specs: '310mm Eye-to-Eye Length | Progressive Dual-Rate Spring | Hydraulic Damped',
    fixCardId: 1,
    cameraPreset: 'side_profile_left',
    worldPosition: [-0.58, 0.85, 0.12]
  },
  rear_wheel: {
    id: 'rear_wheel',
    name: 'Rear 14" Alloy Wheel & Drum Hub',
    tagline: '14-inch cast alloy rim with 90/90-14 tire & sealed brake drum',
    category: 'Chassis & Wheels',
    description: 'Supports passenger payload and channels drive torque to the asphalt. The rear hub houses the 130mm mechanical drum brake shoes with an external splined operating arm.',
    maintenanceTip: 'Cold inflation pressure: 33 PSI solo / 36 PSI with pillion passenger. Check rear brake pedal/lever free play (15–20mm). Inspect shoe wear arrow indicator.',
    specs: '14" x 2.15 Cast Rim | 90/90-14 46P Tubeless | 130mm Internal Drum Brake',
    fixCardId: 1,
    cameraPreset: 'rear_three_quarter',
    worldPosition: [-1.05, 0.54, 0]
  },
  seat_cowl: {
    id: 'seat_cowl',
    name: 'Dual-Contour Saddle & Tail Cowl',
    tagline: 'Weatherproof high-density foam seat with aerodynamic rear cowl',
    category: 'Bodywork & Frame',
    description: 'Stepped two-piece profile providing lower lumbar support for the rider and an elevated vantage point for the passenger. Houses the helmet utility box and sealed 12V MF battery underneath.',
    maintenanceTip: 'Clean vinyl surface with mild automotive soap and UV protectant. Keep under-seat latch mechanism and hinge pin lubricated with light lithium grease.',
    specs: '769mm Seat Height | High-Density Molded Polyurethane Foam | 18L Under-Seat Bay',
    fixCardId: 8,
    cameraPreset: 'rear_three_quarter',
    worldPosition: [-0.75, 1.02, 0]
  },
  headlight: {
    id: 'headlight',
    name: 'LED Projector Headlight & Halo DRL',
    tagline: 'High-intensity dual LED projector with circular daytime running halo',
    category: 'Lighting & Electrical',
    description: 'Energy-saving multi-chip LED system producing a wide, crisp cut-off light pattern that illuminates dark provincial roads without blinding oncoming motorists.',
    maintenanceTip: 'Keep outer polycarbonate lens clean from road grime and insect splatter. If headlight beam sits too high or low, adjust via the rear 8mm aiming screw.',
    specs: '12V 15W Low / 25W High Beam LED | 6000K Daylight White | Impact Polycarbonate Lens',
    fixCardId: 8,
    cameraPreset: 'front_fascia',
    worldPosition: [1.32, 1.34, 0]
  },
  handlebars_controls: {
    id: 'handlebars_controls',
    name: 'Handlebars, Controls & Instrument Cluster',
    tagline: 'Ergonomic cockpit with master cylinder sight glass & digital display',
    category: 'Controls & Cockpit',
    description: 'Rider control center featuring aluminum brake levers, rubber vibration dampers, aerodynamic rear-view mirrors, hydraulic master cylinder with inspection sight glass, and full-LCD digital speedometer.',
    maintenanceTip: 'Verify brake fluid level is above the LOWER line through the master cylinder circular sight glass. Check throttle return spring snaps back instantly.',
    specs: '7/8" (22.2mm) Tubular Steel Handlebars | DOT 4 Master Cylinder | Digital LCD Cluster',
    fixCardId: 7,
    cameraPreset: 'front_three_quarter',
    worldPosition: [0.88, 1.55, 0]
  },
  trellis_frame: {
    id: 'trellis_frame',
    name: 'Steel Diamond Trellis Frame',
    tagline: 'High-tensile tubular steel chassis with engine stressed-member mounting',
    category: 'Bodywork & Frame',
    description: 'Triangulated tubular steel diamond frame offering balanced torsional stiffness for sharp cornering agility and high stability over potholes and Philippine road undulations.',
    maintenanceTip: 'Inspect engine mounting bolts (40 Nm) and swingarm pivot nut (54 Nm) during major 10,000 km checkup. Check steering head bearing play.',
    specs: 'High-Tensile Tubular Steel | 26° Rake / 85mm Trail | Dry Weight: 106 kg',
    fixCardId: 15,
    cameraPreset: 'side_profile_right',
    worldPosition: [-0.10, 0.90, 0]
  }
};
