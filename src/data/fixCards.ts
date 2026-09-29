export interface PhotoStep {
  step: number;
  title: string;
  caption: string;
}

export type ScooterSystemTag = 'CVT' | 'engine' | 'electrical' | 'brakes' | 'chassis';

export interface FixCardData {
  id: number;
  title: string;
  description: string;
  system_tag: ScooterSystemTag;
  skill_level: 'beginner' | 'intermediate' | 'advanced';
  tools_needed: string;
  parts_needed: string;
  video_url: string;
  video_channel: string;
  photo_steps: PhotoStep[];
}

export const FIX_CARDS_LIBRARY: FixCardData[] = [
  {
    id: 1,
    title: 'Check tire pressure',
    description: 'Inspect front and rear pneumatic pressure, tread groove depth, and sidewall condition. Proper inflation guarantees predictable lean angle handling, braking grip, and prevents rim denting on potholes.',
    system_tag: 'chassis',
    skill_level: 'beginner',
    tools_needed: 'Digital or analog pencil tire pressure gauge, Portable or floor air pump with Schrader chuck',
    parts_needed: 'Replacement Schrader valve core or dust caps if missing',
    video_url: 'https://www.youtube.com/embed/BKUnQxq3PTE',
    video_channel: 'MotoClinica Scooter Safety Guide',
    photo_steps: [
      { step: 1, title: 'Cold Tire Preparation', caption: 'Measure tire pressure when the tires have been stationary for at least 2 hours to avoid elevated hot readings.' },
      { step: 2, title: 'Unscrew Valve Dust Cap', caption: 'Remove dust caps from front and rear 90-degree or straight scooter Schrader valve stems.' },
      { step: 3, title: 'Press Gauge Firmly Onto Valve', caption: 'Seat pressure gauge squarely to prevent hissing air loss. Front spec: 29 PSI solo (200 kPa); Rear spec: 33 PSI solo / 36 PSI with pillion (225-250 kPa).' },
      { step: 4, title: 'Inspect Tread Depth & Valve Seal', caption: 'Examine center tread wear indicators (TWI) and ensure valve stem core is free of grit before refitting dust caps.' }
    ]
  },
  {
    id: 2,
    title: 'Check engine oil',
    description: 'Verify scooter 4-stroke crankcase lubricant volume, color clarity, and viscosity before daily riding. Operating with low engine oil causes rapid piston seizure and camshaft scoring.',
    system_tag: 'engine',
    skill_level: 'beginner',
    tools_needed: 'Clean white lint-free rag or shop paper towel, Clean gloves',
    parts_needed: 'Top-up 10W-40 4T JASO MB scooter oil (if level is below lower hash mark)',
    video_url: 'https://www.youtube.com/embed/-xg2PlVvUPk',
    video_channel: 'MotoClinica Scooter Lube Channel',
    photo_steps: [
      { step: 1, title: 'Level Park & 3-Minute Settle', caption: 'Place the scooter on its center stand on flat horizontal ground. Turn engine off and wait 3 minutes for oil to settle into the oil pan.' },
      { step: 2, title: 'Remove & Wipe Dipstick', caption: 'Unscrew the plastic oil filler cap/dipstick on the right crankcase. Wipe all oil residue clean with a lint-free cloth.' },
      { step: 3, title: 'Insert Without Screwing In', caption: 'Reinsert the dipstick until its seating threads touch the crankcase opening, but DO NOT screw it in.' },
      { step: 4, title: 'Inspect Upper & Lower Crosshatch', caption: 'Extract dipstick horizontally: oil level must sit between the upper and lower crosshatch marks. Check oil clarity (amber is good; pitch black with gritty soot indicates service due).' }
    ]
  },
  {
    id: 3,
    title: 'Change engine oil',
    description: 'Complete crankcase oil drain, strainer screen inspection, and fresh JASO MB lubricant replenishment every 1,500km to 2,000km for Philippine stop-and-go commuting.',
    system_tag: 'engine',
    skill_level: 'beginner',
    tools_needed: '12mm socket wrench or T-handle, Oil drain pan, Clean funnel, Lint-free rags',
    parts_needed: '0.8L 10W-40 4-Stroke Scooter Engine Oil (JASO MB certified), New aluminum crush washer',
    video_url: 'https://www.youtube.com/embed/-xg2PlVvUPk',
    video_channel: 'MotoClinica Scooter Lube Channel',
    photo_steps: [
      { step: 1, title: 'Engine Warm-Up & Center Stand', caption: 'Idle scooter on center stand for 2-3 minutes to warm lubricant and suspend sludge, then shut off ignition.' },
      { step: 2, title: 'Extract 12mm Drain Bolt', caption: 'Position catch pan beneath the crankcase. Loosen the 12mm drain bolt counter-clockwise. Watch for the internal tension spring and oil strainer mesh.' },
      { step: 3, title: 'Clean Strainer & Install New Washer', caption: 'Spray strainer screen with solvent to wash out metal shavings. Reinstall drain plug with a fresh aluminum crush washer and torque to 24 N·m.' },
      { step: 4, title: 'Pour 0.8L JASO MB Oil & Verify', caption: 'Insert a clean funnel into the oil fill port, pour in exactly 0.8 liters of fresh JASO MB oil, screw in dipstick, and idle for 1 minute before checking level.' }
    ]
  },
  {
    id: 4,
    title: 'Replace the air filter',
    description: 'Exchange the viscous paper air filter cartridge to safeguard fuel injectors, throttle valves, and cylinder walls from fine silica dust common along congested roads.',
    system_tag: 'engine',
    skill_level: 'beginner',
    tools_needed: 'Phillips #2 screwdriver, Clean microfiber towel',
    parts_needed: 'OEM viscous paper air filter element (Honda Click / Vario specification)',
    video_url: 'https://www.youtube.com/embed/c5QHteMINFA',
    video_channel: 'Scooter Garage & Teardown Lab PH',
    photo_steps: [
      { step: 1, title: 'Extract Air Box Housing Screws', caption: 'Remove the perimeter Phillips screws securing the black plastic air cleaner case above the left CVT transmission.' },
      { step: 2, title: 'Remove Outer Cover & Old Element', caption: 'Pull the outer housing cover away to expose the air filter element. Extract the filter cartridge without shaking loose trapped debris.' },
      { step: 3, title: 'Wipe Air Box Interior Clean', caption: 'Use a damp rag to thoroughly clean the inside of the air box and the drain tube. Never blow compressed air into the engine intake throat.' },
      { step: 4, title: 'Seat New Element & Fasten Housing', caption: 'Install the new viscous paper filter ensuring the rubber perimeter seal sits flush in its groove. Fasten all housing screws evenly in a criss-cross pattern.' }
    ]
  },
  {
    id: 5,
    title: 'Check/replace the spark plug',
    description: 'Inspect electrode tip color, remove carbon soot fouling, measure electrode gap, or replace worn plugs to resolve starting hesitation and mid-range misfires.',
    system_tag: 'electrical',
    skill_level: 'beginner',
    tools_needed: '16mm thin-wall spark plug socket with ratchet, Feeler gap gauge, Brass wire cleaning brush',
    parts_needed: 'New NGK CPR7EA-9 or Denso U22EPR9 spark plug',
    video_url: 'https://www.youtube.com/embed/-O0nJP8iG0A',
    video_channel: 'MotoClinica Quick Electrical Tech',
    photo_steps: [
      { step: 1, title: 'Access Plug & Disconnect Boot', caption: 'Open the center inspection hatch under the footboard/seat bucket. Grip the thick rubber boot firmly and pull straight off the plug terminal.' },
      { step: 2, title: 'Loosen & Extract Spark Plug', caption: 'Fit 16mm spark plug socket squarely over the hex. Turn counter-clockwise until loose, then back out carefully by hand.' },
      { step: 3, title: 'Inspect Tip & Measure Gap', caption: 'Light tan or grey tip indicates healthy mixture. Dark sooty black indicates carbon fouling. Measure gap with feeler gauge to 0.8mm - 0.9mm.' },
      { step: 4, title: 'Hand-Thread & Torque', caption: 'Hand-thread the plug clockwise into the cylinder head to prevent cross-threading. Tighten 1/2 turn with wrench to crush the new sealing washer (16 N·m).' }
    ]
  },
  {
    id: 6,
    title: 'Check brake operation',
    description: 'Perform visual and tactile checks on front hydraulic disc and rear mechanical drum brake systems. Verify lever free play, firm modulation, and progressive stopping bite.',
    system_tag: 'brakes',
    skill_level: 'beginner',
    tools_needed: 'Metric steel ruler / tape measure, 14mm open-end wrench (for rear brake adjuster nut)',
    parts_needed: 'None for basic check (brake shoe set if adjuster nut reaches wear limit pin)',
    video_url: 'https://www.youtube.com/embed/BKUnQxq3PTE',
    video_channel: 'SafeRider PH Workshop Masterclass',
    photo_steps: [
      { step: 1, title: 'Measure Front Lever Free Play & Firmness', caption: 'Squeeze the front brake lever. Firm hydraulic resistance should engage after 10-20mm of lever travel without spongy bottoming out.' },
      { step: 2, title: 'Measure Rear Brake Lever Free Play', caption: 'Squeeze the rear mechanical brake lever. Free play at the lever tip should measure between 10mm and 20mm before the brake engages.' },
      { step: 3, title: 'Adjust Rear Brake Cable Nut', caption: 'If rear lever has excessive slack, turn the 14mm wing nut on the rear brake cam arm clockwise by hand until free play is within specification.' },
      { step: 4, title: 'Wheel Spin & Drag Confirmation', caption: 'Spin front and rear wheels on the center stand. Ensure brakes release completely without continuous drag or rotational squealing.' }
    ]
  },
  {
    id: 7,
    title: 'Check brake fluid',
    description: 'Inspect front master cylinder sight glass for fluid clarity, level, and contamination. Degraded or moisture-saturated DOT 4 fluid causes lever fade and internal corrosion.',
    system_tag: 'brakes',
    skill_level: 'beginner',
    tools_needed: 'Clean shop rag, Phillips #2 screwdriver (if removing reservoir cover)',
    parts_needed: 'Sealed bottle of DOT 4 Brake Fluid (if replenishment is necessary)',
    video_url: 'https://www.youtube.com/embed/BKUnQxq3PTE',
    video_channel: 'SafeRider PH Workshop Masterclass',
    photo_steps: [
      { step: 1, title: 'Level Handlebars On Center Stand', caption: 'Park scooter on center stand and straighten handlebars so the master cylinder reservoir on the right handlebar sits horizontally level.' },
      { step: 2, title: 'Inspect Reservoir Sight Glass', caption: 'Look through the circular inspection glass. Brake fluid must be above the LOWER index mark.' },
      { step: 3, title: 'Evaluate Color & Clarity', caption: 'Fresh DOT 4 fluid is clear or pale amber. Dark brown or cloudy tea-colored fluid indicates moisture absorption requiring a complete hydraulic flush.' },
      { step: 4, title: 'Wipe Reservoir Body Clean', caption: 'Wipe the master cylinder clean. Note that as brake pads wear down, fluid level naturally drops; always inspect pad thickness before topping up.' }
    ]
  },
  {
    id: 8,
    title: 'Check battery terminals',
    description: 'Test battery terminal tightness, clean corrosive sulfate buildup, and verify 12V terminal integrity to prevent intermittent starter clicks and instrument cluster resets.',
    system_tag: 'electrical',
    skill_level: 'beginner',
    tools_needed: 'Phillips #2 screwdriver, 10mm box wrench, Small brass wire brush, Clean shop towel',
    parts_needed: 'Baking soda dissolved in warm water, Dielectric grease or petroleum jelly',
    video_url: 'https://www.youtube.com/embed/aj1n5T2w2PQ',
    video_channel: 'Scooter Electrical & Diagnostics PH',
    photo_steps: [
      { step: 1, title: 'Access Battery Compartment', caption: 'Open the footboard access panel or under-seat utility box depending on your scooter model.' },
      { step: 2, title: 'Disconnect Negative (-) Terminal First', caption: 'Always unscrew and isolate the NEGATIVE (black/-) cable first to eliminate accidental short circuits to the frame chassis.' },
      { step: 3, title: 'Disconnect Positive (+) & Neutralize Scale', caption: 'Remove POSITIVE (red/+) cable. Scrub lead posts and cable eyelets with baking soda solution until bubbling stops. Dry thoroughly.' },
      { step: 4, title: 'Coat with Dielectric Grease & Reconnect', caption: 'Apply a thin film of dielectric grease to prevent future oxidation. Reconnect POSITIVE first, then NEGATIVE securely.' }
    ]
  },
  {
    id: 9,
    title: 'Replace a blown fuse',
    description: 'Locate the main and sub-fuse box, test for broken fuse filaments using a fuse puller, and install correct-amperage automotive blade fuses to restore dead circuits.',
    system_tag: 'electrical',
    skill_level: 'beginner',
    tools_needed: 'Plastic fuse puller tool or needle-nose pliers, Digital multimeter (continuity mode)',
    parts_needed: 'Spare mini blade fuses (10A red, 15A blue, 25A clear - matched to factory OEM rating)',
    video_url: 'https://www.youtube.com/embed/aj1n5T2w2PQ',
    video_channel: 'Scooter Electrical & Diagnostics PH',
    photo_steps: [
      { step: 1, title: 'Turn Off Ignition Completely', caption: 'Ensure the main ignition key switch is turned OFF before servicing any electrical fuses.' },
      { step: 2, title: 'Open Main & Sub Fuse Box', caption: 'Unhinge the weather-sealed plastic fuse box cover adjacent to the battery compartment. Consult lid schematic for circuit assignments.' },
      { step: 3, title: 'Extract & Inspect Fuse Filament', caption: 'Use the plastic fuse puller to extract the suspect fuse. Hold up to light; a severed or blackened U-shaped center filament confirms a blown fuse.' },
      { step: 4, title: 'Insert Identical Amperage Replacement', caption: 'NEVER substitute a higher amperage fuse or bypass with wire. Insert an identical rating fuse firmly into the terminal clips.' }
    ]
  },
  {
    id: 10,
    title: 'Clean the CVT area',
    description: 'Remove external transmission casing and blow out accumulated clutch friction dust, road grit, and carbon deposits that cause transmission slipping and take-off shuddering.',
    system_tag: 'CVT',
    skill_level: 'intermediate',
    tools_needed: '8mm T-handle wrench, Soft nylon bristle brush, Brake/parts cleaner spray, Clean rags',
    parts_needed: 'CVT casing rubber gasket (if torn or compressed)',
    video_url: 'https://www.youtube.com/embed/c5QHteMINFA',
    video_channel: 'Scooter Garage & Teardown Lab PH',
    photo_steps: [
      { step: 1, title: 'Remove Air Filter Housing Bolts', caption: 'Loosen the 8mm bolts mounting the air filter case to the CVT housing and lift the air box slightly.' },
      { step: 2, title: 'Extract Perimeter 8mm Casing Bolts', caption: 'Unscrew all perimeter 8mm bolts holding the aluminum crankcase cover. Keep bolts organized by their varying lengths.' },
      { step: 3, title: 'Tap & Remove Outer Cover', caption: 'Gently tap casing tabs with a rubber mallet to break gasket seal. Pull cover straight off alignment dowel pins.' },
      { step: 4, title: 'Clean Interior Cavity & Filter Duct', caption: 'Spray brake cleaner and brush away black belt dust from interior walls. Clean the small foam CVT cooling duct filter.' }
    ]
  },
  {
    id: 11,
    title: 'Inspect the CVT belt',
    description: 'Examine drive belt width using vernier calipers, check for sidewall fraying, bottom-cog rubber cracking, and cord separation to prevent sudden high-speed breakage.',
    system_tag: 'CVT',
    skill_level: 'intermediate',
    tools_needed: 'Vernier caliper or metric steel ruler, 17mm and 19mm socket with holder tool, Good lighting',
    parts_needed: 'New OEM double-cogged drive V-Belt (if width is below service limit)',
    video_url: 'https://www.youtube.com/embed/c5QHteMINFA',
    video_channel: 'Scooter Garage & Teardown Lab PH',
    photo_steps: [
      { step: 1, title: 'Expose Drive Belt', caption: 'With CVT cover removed, inspect the upper and lower spans of the cogged V-belt seated between pulleys.' },
      { step: 2, title: 'Measure Belt Width with Caliper', caption: 'Measure belt top width across multiple points. Replace if width has worn below OEM service limit (typically <18.5mm on 125cc scooters).' },
      { step: 3, title: 'Bend Belt Inwards to Check Teeth', caption: 'Flex the belt backwards along its radius. Check the root of the rubber teeth for micro-cracks, hardening, or missing cog segments.' },
      { step: 4, title: 'Inspect Edge Cord & Direction Arrow', caption: 'Check sidewalls for exposed aramid cords or glazed shiny friction surfaces. When reinstalling, ensure directional rotation arrows face forward.' }
    ]
  },
  {
    id: 12,
    title: 'Inspect the roller weights',
    description: 'Disassemble variator moveable drive face to measure roller weight diameters and detect flat spots (kanto) that lock transmission gear ratios and degrade acceleration.',
    system_tag: 'CVT',
    skill_level: 'intermediate',
    tools_needed: '17mm socket wrench, Universal flywheel/variator holder tool, Vernier calipers, Lint-free cloth',
    parts_needed: 'Set of 6 OEM spec roller weights (flyball set), 3 Variator ramp slider pieces',
    video_url: 'https://www.youtube.com/embed/c5QHteMINFA',
    video_channel: 'Scooter Garage & Teardown Lab PH',
    photo_steps: [
      { step: 1, title: 'Lock Variator & Remove 17mm Nut', caption: 'Engage variator holder tool on drive face teeth. Loosen 17mm crankshaft nut counter-clockwise and slide off fixed drive face.' },
      { step: 2, title: 'Slide Off Moveable Variator Pulley', caption: 'Carefully slide the rear moveable pulley assembly forward, holding the backing ramp plate to prevent weights from spilling.' },
      { step: 3, title: 'Inspect Roller Outer Diameter for Flat Spots', caption: 'Examine each of the 6 nylon roller weights. Roll them along a flat surface; any flat facets (kanto) prevent smooth centrifugal expansion.' },
      { step: 4, title: 'Check Ramp Sliders & Clean Grooves', caption: 'Inspect the 3 plastic ramp plate sliders for loose play. Wipe roller channels free of gummy grime before installing fresh rollers.' }
    ]
  },
  {
    id: 13,
    title: 'Check throttle operation',
    description: 'Verify smooth throttle grip rotation, spring-loaded snap-back return at all handlebar angles, and correct cable free play to prevent unintended engine acceleration.',
    system_tag: 'engine',
    skill_level: 'beginner',
    tools_needed: '10mm and 12mm open-end combination wrenches (for cable adjuster barrel nuts)',
    parts_needed: 'Cable lubricant spray with needle applicator (if cable exhibits stickiness)',
    video_url: 'https://www.youtube.com/embed/-xg2PlVvUPk',
    video_channel: 'MotoClinica Scooter Safety Guide',
    photo_steps: [
      { step: 1, title: 'Test Grip Snap-Back Return', caption: 'Twist throttle grip to full-open position and release. It must snap shut instantly without dragging or hanging up.' },
      { step: 2, title: 'Test at Full Left & Right Lock', caption: 'Turn handlebars to full left steering lock and snap throttle shut; repeat at full right lock to ensure routing does not bind.' },
      { step: 3, title: 'Measure Grip Flange Free Play', caption: 'Measure rotational slack at the grip flange before cable pulls throttle butterfly. Correct specification is 2mm to 6mm.' },
      { step: 4, title: 'Adjust Cable Adjuster Nut', caption: 'Loosen 10mm locknut on throttle cable barrel adjuster near switch housing. Turn adjuster barrel until free play is dialed, then retighten locknut.' }
    ]
  },
  {
    id: 14,
    title: 'Check lights and turn signals',
    description: 'Comprehensive electrical circuit check covering high/low beam headlights, brake light switches, amber turn flashers, license lamp, and digital cluster warning indicators.',
    system_tag: 'electrical',
    skill_level: 'beginner',
    tools_needed: 'Clean microfiber towel, Helper or wall surface for headlight beam reflection',
    parts_needed: 'Replacement 12V 10W/21W or LED bulbs (if filament burn-out is detected)',
    video_url: 'https://www.youtube.com/embed/aj1n5T2w2PQ',
    video_channel: 'Scooter Electrical & Diagnostics PH',
    photo_steps: [
      { step: 1, title: 'Turn On Ignition Key', caption: 'Switch ignition key to ON position. Verify digital instrument cluster sweep and illuminated position lamps.' },
      { step: 2, title: 'Check High & Low Beam Headlight', caption: 'Toggle between low beam and high beam. Observe beam elevation against a wall 5 meters ahead.' },
      { step: 3, title: 'Test Front & Rear Brake Light Switches', caption: 'Squeeze front brake lever: rear brake light must illuminate brightly. Release and squeeze rear brake lever: verify secondary switch activation.' },
      { step: 4, title: 'Check Left & Right Turn Signal Flash Rate', caption: 'Engage left flasher, then right flasher. Normal flash rate is 60-120 flashes per minute; hyper-flashing indicates a burnt bulb or loose socket.' }
    ]
  },
  {
    id: 15,
    title: 'Check for oil/coolant/fuel leaks',
    description: 'Systematic bottom-up fluid inspection across crankcase mating lines, final gear box, radiator hoses, water pump weep hole, and fuel quick-connect couplings.',
    system_tag: 'engine',
    skill_level: 'beginner',
    tools_needed: 'High-power LED flashlight, Clean white paper towel, 8mm & 10mm socket wrenches',
    parts_needed: 'Replacement drain crush washers, radiator hose clamps, or O-rings as needed',
    video_url: 'https://www.youtube.com/embed/-xg2PlVvUPk',
    video_channel: 'MotoClinica Scooter Safety Guide',
    photo_steps: [
      { step: 1, title: 'Inspect Engine Bottom & Oil Drain Plug', caption: 'Shine flashlight beneath the lower crankcase. Check around the 12mm oil drain bolt and crankcase seam for fresh oil seepage.' },
      { step: 2, title: 'Inspect Water Pump Weep Hole', caption: 'Examine the small weep hole below the water pump housing. A steady drip of blue/green coolant indicates a failed mechanical water seal.' },
      { step: 3, title: 'Check Final Drive Gear Case & Axle', caption: 'Look around the rear left wheel hub and final gear case drain and fill plugs for gear lubricant mist.' },
      { step: 4, title: 'Inspect Fuel Injector Line & Tank Hoses', caption: 'Open under-seat bucket to inspect high-pressure fuel line quick-connect fittings and vapor return lines for dampness or fuel odor.' }
    ]
  }
];
